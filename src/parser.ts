export type LogType = 'D' | 'I' | 'W' | 'F' | 'U';

export interface LogEntry {
	id: number;
	timestamp: string;
	type: LogType;
	fiber: string;
	block: string;
	level: number;
	levelStr: string;
	lines: string[];
	message: string;
	jsonPretty: string | null;
	signature: string;
	searchBlob: string;
}

export const TYPE_LABELS: Record<LogType, string> = {
	D: 'DEBUG',
	I: 'INFO',
	W: 'WARN',
	F: 'FAIL',
	U: 'USER',
};

interface RawEntry {
	id: number;
	timestamp: string;
	type: LogType;
	fiber: string;
	block: string;
	level: number;
	levelStr: string;
	lines: string[];
}

export function parseLogText(rawText: string): LogEntry[] {
	if (!rawText || !rawText.trim()) return [];
	const lines = rawText.replace(/\r\n/g, '\n').split('\n');
	const entries: RawEntry[] = [];

	// Strip zero-width characters used for fixed-offset alignment in Automate's built-in viewer
	const stripZeroWidth = (str: string): string =>
		str.replace(/[\u200B-\u200D\uFEFF\u2060]/g, '');

	// Standard Automate:  MM-DD HH:mm:ss.SSS T fiber@block: message
	// Custom Lib Log:     MM-DD HH:mm:ss.SSS T fiber@block L03: message
	const fullHeaderRe =
		/^(\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d{3})\s+([DIWFU])\s+([^\s@:]+)(?:@(\d+))?(?:\s+L(\d+))?:\s?(.*)$/;

	// Handles hidden timestamp/fiber/block variants (e.g. "I L03: msg" or "I 42@10: msg")
	const flexHeaderRe =
		/^(?:(\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d{3})\s+)?([DIWFU])\s+(?:([^\s@:]+)(?:@(\d+))?\s*)?(?:L(\d+))?:\s?(.*)$/;

	// Indented multiline continuations from custom library (e.g. "  I L03: line 2" or "  I: line 2")
	const contLineRe = /^\s{2,}([DIWFU])(?:\s+L(\d+))?:\s?(.*)$/;

	let current: RawEntry | null = null;

	for (let i = 0; i < lines.length; i++) {
		const rawLine = lines[i];
		if (!rawLine.trim() && i === lines.length - 1) continue;

		const line = stripZeroWidth(rawLine);
		let m: RegExpMatchArray | null;

		if ((m = line.match(fullHeaderRe))) {
			const hasLevel = m[5] !== undefined;
			current = {
				id: entries.length,
				timestamp: m[1],
				type: m[2] as LogType,
				fiber: m[3],
				block: m[4] || '',
				level: hasLevel ? parseInt(m[5], 10) : 0,
				levelStr: hasLevel ? 'L' + m[5] : '',
				lines: [m[6]],
			};
			entries.push(current);
		} else if ((m = line.match(contLineRe)) && current) {
			current.lines.push(m[3]);
		} else if ((m = line.match(flexHeaderRe))) {
			const hasLevel = m[5] !== undefined;
			current = {
				id: entries.length,
				timestamp: m[1] || '',
				type: m[2] as LogType,
				fiber: m[3] || '',
				block: m[4] || '',
				level: hasLevel ? parseInt(m[5], 10) : 0,
				levelStr: hasLevel ? 'L' + m[5] : '',
				lines: [m[6]],
			};
			entries.push(current);
		} else if (current) {
			current.lines.push(line);
		} else {
			current = {
				id: entries.length,
				timestamp: '',
				type: 'I',
				fiber: '',
				block: '',
				level: 0,
				levelStr: '',
				lines: [line],
			};
			entries.push(current);
		}
	}

	return entries.map((entry): LogEntry => {
		const fullMessage = entry.lines.join('\n');
		let textPart = fullMessage;
		let jsonPretty: string | null = null;

		const jsonStart = fullMessage.indexOf('{');
		if (jsonStart !== -1 && fullMessage.trim().endsWith('}')) {
			const candidate = fullMessage.slice(jsonStart);
			try {
				const parsed: unknown = JSON.parse(candidate);
				jsonPretty = JSON.stringify(parsed, null, 2);
				textPart = fullMessage.slice(0, jsonStart).trim();
			} catch {
				// Leave non-JSON payloads as plain text
			}
		}

		return {
			...entry,
			message: textPart,
			jsonPretty,
			signature: `${entry.type}|${entry.levelStr}|${fullMessage}`,
			searchBlob:
				`${entry.timestamp} ${entry.type} ${TYPE_LABELS[entry.type]} ${entry.fiber} ${entry.block} ${entry.levelStr} ${fullMessage}`.toLowerCase(),
		};
	});
}
