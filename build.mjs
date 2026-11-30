import * as esbuild from 'esbuild';
import * as sass from 'sass';
import fs from 'node:fs';

fs.mkdirSync('dist', { recursive: true });

// 1. Compile SCSS (supports @use partials in src/)
const cssResult = sass.compile('src/styles.scss', {
	style: 'compressed',
	loadPaths: ['src'],
});

// 2. Bundle TypeScript modules into a single IIFE
const jsResult = await esbuild.build({
	entryPoints: ['src/app.ts'],
	bundle: true,
	format: 'iife',
	minify: true,
	write: false,
	target: ['es2020'],
});

const cssCode = cssResult.css;
const jsCode = jsResult.outputFiles[0].text;
let html = fs.readFileSync('src/index.html', 'utf8');

// 3. Inline compiled CSS & JS (using replacer functions so $& in JS isn't expanded)
html = html
	.replace(
		'<link rel="stylesheet" href="./styles.css" />',
		() => `<style>\n${cssCode}\n</style>`
	)
	.replace(
		'<script type="module" src="./app.js"></script>',
		() => `<script>\n${jsCode}\n</script>`
	);

fs.writeFileSync('dist/log-viewer.html', html, 'utf8');
console.log(
	`Built dist/log-viewer.html (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`
);
