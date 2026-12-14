# LogViewer

Standalone HTML log viewer for [LlamaLab Automate](https://llamalab.com/automate/) flows.

## Structure

- **`src/index.html`** — Viewer markup and UI controls
- **`src/app.ts`** — Application logic, filtering, and UI interactions
- **`src/parser.ts`** — Log line parsing
- **`src/styles.scss`** — Stylesheet compiled with Sass
- **`build.mjs`** — Compiles SCSS, bundles TypeScript with esbuild, and inlines both into a single self-contained `dist/log-viewer.html`

## Development

From the `LogViewer/` directory:

```sh
npm install
npm run build
```

### Available Scripts

- `npm run build` — Formats code, runs TypeScript type-checking, and builds `dist/log-viewer.html`
- `npm run watch` — Rebuilds automatically on changes to `build.mjs`
- `npm run typecheck` — Runs `tsc --noEmit`
- `npm run format` — Formats files with Prettier
- `npm run format:check` — Checks formatting with Prettier

## AI Usage

Portions of the code and documentation in this repository were generated or assisted by AI to speed up the initial release. All generated code has been reviewed and vetted before use, and I plan to revisit and rewrite it manually in the future.
