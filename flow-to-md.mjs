import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

function splitCodeBlocks(body) {
	const lines = body.split('\n');
	const blocks = [];
	let current = [];
	let depth = 0;
	let inString = false;

	const flush = () => {
		const text = current.join('\n').trim();
		if (text) blocks.push(text);
		current = [];
	};

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const trimmed = line.trim();

		// Split on blank lines only when outside all brackets
		if (depth === 0 && trimmed === '') {
			flush();
			continue;
		}

		current.push(line);

		// Update string and bracket depth for this line
		let escaped = false;
		for (const ch of line) {
			if (inString) {
				if (escaped) escaped = false;
				else if (ch === '\\') escaped = true;
				else if (ch === '"') inString = false;
				continue;
			}

			if (ch === '"') inString = true;
			else if (ch === '(' || ch === '{' || ch === '[') depth++;
			else if (ch === ')' || ch === '}' || ch === ']')
				depth = Math.max(0, depth - 1);
		}

		// Split back-to-back top-level blocks like `)\n(` or `}\n{`
		if (depth === 0 && /[)\]}]$/.test(trimmed)) {
			const nextTrimmed = (lines[i + 1] || '').trim();
			if (/^[({[]/.test(nextTrimmed)) {
				flush();
			}
		}
	}

	flush();
	return blocks;
}

const inputPath = process.argv[2];
if (!inputPath) {
	console.error('Usage: node flow-to-md.mjs <path/to/file.flow> [output.md]');
	process.exit(1);
}

const outputPath =
	process.argv[3] ||
	join(dirname(inputPath), `${basename(inputPath, '.flow')}.md`);
const raw = readFileSync(inputPath, 'utf8').replace(/\r\n/g, '\n');

const headerRegex = /^(##\s+.+?@\s*\d+\s*)$/gm;
const parts = raw.split(headerRegex);
const out = [];

const preamble = parts[0].trim();
if (preamble) {
	out.push(preamble.replace(/^\/\/\s?/gm, ''));
	out.push('');
}

for (let i = 1; i < parts.length; i += 2) {
	const header = parts[i].trim();
	const body = (parts[i + 1] || '').trim();

	out.push(header);
	for (const block of splitCodeBlocks(body)) {
		out.push('');
		out.push('```js');
		out.push(block);
		out.push('```');
	}
	out.push('');
}

writeFileSync(outputPath, out.join('\n').trimEnd() + '\n', 'utf8');
console.log(`Generated ${outputPath}`);
