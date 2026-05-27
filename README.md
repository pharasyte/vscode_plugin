# LI Autocomplete

LI Autocomplete is a standalone VS Code extension project for rebuilding Copilot-style inline autocomplete behavior with an OpenAI-compatible backend. Stage 2 creates the extension foundation only: activation, settings, commands, logging, contribution wiring, and a placeholder inline completion provider.

## Stage 2 Status

- The extension activates after VS Code startup.
- Settings are registered under `li.autocomplete.*`.
- Commands are registered under `LI Autocomplete: ...`.
- A placeholder inline completion provider registers when enabled and returns no suggestions yet.
- Backend calls, prompt construction, diagnostic corrections, and Next Edit Suggestions are intentionally deferred to later stages.

## Development

Install dependencies:

```bash
npm install
```

Run checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

VS Code workspace tasks are configured to run the project-local npm shim at `node_modules/.bin/npm` or `node_modules/.bin/npm.cmd` on Windows. This avoids the editor task runner resolving a global npm from PATH. From a terminal where `node` is on PATH, the equivalent explicit form is:

```bash
./node_modules/.bin/npm run typecheck
```

In the current WSL shell, Windows Node is available as `node.exe` but not `node`, so direct WSL verification can use `"/mnt/c/Program Files/nodejs/node.exe" ./node_modules/npm/bin/npm-cli.js run typecheck`.

Launch the Extension Development Host with the `Run LI Autocomplete Extension` configuration in VS Code.

## Important Settings

- `li.autocomplete.enabled`: master enablement flag.
- `li.autocomplete.languages`: language IDs for provider registration, with `*` meaning all languages.
- `li.autocomplete.inlineCompletions.enabled`: enables the Stage 2 inline completion provider boundary.
- `li.autocomplete.backend.endpoint`: future OpenAI-compatible API base URL.
- `li.autocomplete.backend.model`: future backend model name.
- `li.autocomplete.logLevel`: output-channel verbosity.
- `li.autocomplete.experimental.useProposedInlineCompletionMetadata`: future/proposed metadata path for Copilot-like provider registration.

## Copilot Reference

The implementation follows the foundation shape documented in [docs/copilot-autocomplete-source-review.md](docs/copilot-autocomplete-source-review.md), especially Copilot's activation, contribution, configuration, logging, and inline provider registration layers.