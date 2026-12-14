# Automate-Lib-Log

An Automate flow library that provides an alternative way to write and view logs for [LlamaLab Automate](https://llamalab.com/automate/) flows compared to the default log block.

## Project Structure

- **`LibLog-API-Definition.json`** — JSON Schema defining the LibLog API commands (`log`, `config.*`, `ui.*`), payloads, and optional callback/context objects.
- **`LogViewer/`** — Standalone HTML log viewer built with TypeScript, SCSS, and esbuild, compiled into a single self-contained `LogViewer/dist/log-viewer.html` file.
- **`Flow.flow`** — Flow documentation used to develop the flow in Automate. Not to be confused with the exported `.flo` file from the app itself.
- **`flow-to-md.mjs`** — Script that generates [Flow.md](Flow.md) documentation from `Flow.flow`.
- **`Flow.md`** — Generated flow documentation (see [Flow.md](Flow.md)).


## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (with `npm`)

### Install Dependencies

From the repository root:

```sh
npm install
```

This also installs dependencies inside `LogViewer/` automatically via the `postinstall` script.

### Build

```sh
npm run build
```

Or watch for changes:

```sh
npm run watch
```

`LogViewer` outputs the standalone viewer to `LogViewer/dist/log-viewer.html`.

### Generate Docs

```sh
npm run docs
```

Converts `Flow.flow` into [Flow.md](Flow.md) using `flow-to-md.mjs`.

## AI Usage

Portions of the code and documentation in this repository were generated or assisted by AI to speed up the initial release. All generated code has been reviewed and vetted before use, and I plan to revisit and rewrite it manually in the future.

## License

Licensed under the [Apache-2.0](LICENSE) license.
