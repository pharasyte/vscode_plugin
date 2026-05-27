# Source Manifest

This manifest covers the project-owned TypeScript files under `src/`. It excludes the Copilot reference checkout under `.dev/reference`.

Each entry describes the file, the internal source files it uses, and the internal source files that reference it. External modules and root metadata files are noted where they materially affect how the file is used.

## Extension Files

### [src/extension/commands/vscode-node/foundationCommands.ts](../src/extension/commands/vscode-node/foundationCommands.ts)

Description: Registers the foundation user commands for toggling LI Autocomplete and clearing placeholder caches. It also keeps the extension enablement context key synchronized with configuration changes.

Uses:
- [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)
- [src/extension/context/vscode-node/contextKeys.ts](../src/extension/context/vscode-node/contextKeys.ts)
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- External API: `vscode` commands, configuration targets, windows, and disposables

Referenced by:
- [src/extension/extension/vscode-node/contributions.ts](../src/extension/extension/vscode-node/contributions.ts)

### [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)

Description: Defines the lightweight contribution lifecycle used by the extension. It turns contribution classes into factories, loads contributions, tracks disposables, waits for activation blockers, and logs load/dispose failures.

Uses:
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- External API: `vscode` disposable type

Referenced by:
- [src/extension/commands/vscode-node/foundationCommands.ts](../src/extension/commands/vscode-node/foundationCommands.ts)
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)
- [src/extension/extension/vscode/extension.ts](../src/extension/extension/vscode/extension.ts)
- [src/extension/extension/vscode-node/contributions.ts](../src/extension/extension/vscode-node/contributions.ts)
- [src/extension/log/vscode-node/loggingCommands.ts](../src/extension/log/vscode-node/loggingCommands.ts)
- [src/test/unit/contributionCollection.test.ts](../src/test/unit/contributionCollection.test.ts)

### [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)

Description: Owns inline completion provider registration. It watches relevant settings, registers or disposes the provider when enablement/language/debounce/proposed-metadata settings change, and updates the provider-registration context key.

Uses:
- [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)
- [src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts](../src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts)
- [src/extension/context/vscode-node/contextKeys.ts](../src/extension/context/vscode-node/contextKeys.ts)
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- [src/platform/vscode/proposedInlineCompletions.ts](../src/platform/vscode/proposedInlineCompletions.ts)
- External API: `vscode` configuration events, disposables, and document selectors

Referenced by:
- [src/extension/extension/vscode-node/contributions.ts](../src/extension/extension/vscode-node/contributions.ts)
- [src/test/unit/inlineCompletionProviderFeature.test.ts](../src/test/unit/inlineCompletionProviderFeature.test.ts)

### [src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts](../src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts)

Description: Implements the current placeholder inline completion provider. It records request metadata in command state, logs the request, and returns no completion items while the runtime completion pipeline is still unimplemented.

Uses:
- [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- External API: `vscode` inline completion provider types and trigger kind

Referenced by:
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)

### [src/extension/context/vscode-node/contextKeys.ts](../src/extension/context/vscode-node/contextKeys.ts)

Description: Defines the VS Code context keys used by the extension and exposes a helper for setting those keys through `setContext`.

Uses:
- No internal source file imports
- External API: `vscode` commands

Referenced by:
- [src/extension/commands/vscode-node/foundationCommands.ts](../src/extension/commands/vscode-node/foundationCommands.ts)
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)
- [src/test/unit/inlineCompletionProviderFeature.test.ts](../src/test/unit/inlineCompletionProviderFeature.test.ts)

### [src/extension/extension/vscode/extension.ts](../src/extension/extension/vscode/extension.ts)

Description: Provides shared activation and deactivation logic. It creates services, initializes the contribution collection, registers it for disposal, waits for activation blockers, and returns the small public extension API.

Uses:
- [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- External API: `vscode` extension context type

Referenced by:
- [src/extension/extension/vscode-node/extension.ts](../src/extension/extension/vscode-node/extension.ts)

### [src/extension/extension/vscode-node/contributions.ts](../src/extension/extension/vscode-node/contributions.ts)

Description: Collects the VS Code Node extension-host contribution list in activation order. The entrypoint passes this list to shared activation.

Uses:
- [src/extension/commands/vscode-node/foundationCommands.ts](../src/extension/commands/vscode-node/foundationCommands.ts)
- [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)
- [src/extension/log/vscode-node/loggingCommands.ts](../src/extension/log/vscode-node/loggingCommands.ts)

Referenced by:
- [src/extension/extension/vscode-node/extension.ts](../src/extension/extension/vscode-node/extension.ts)

### [src/extension/extension/vscode-node/extension.ts](../src/extension/extension/vscode-node/extension.ts)

Description: The Node extension-host entrypoint. It wires shared activation to the Node-specific service registration function and contribution list, then exposes `activate` and `deactivate` for VS Code.

Uses:
- [src/extension/extension/vscode/extension.ts](../src/extension/extension/vscode/extension.ts)
- [src/extension/extension/vscode-node/contributions.ts](../src/extension/extension/vscode-node/contributions.ts)
- [src/extension/extension/vscode-node/services.ts](../src/extension/extension/vscode-node/services.ts)
- External API: `vscode` extension context type

Referenced by:
- No internal source file references
- Root metadata/build references: [package.json](../package.json), [.esbuild.mjs](../.esbuild.mjs)

### [src/extension/extension/vscode-node/services.ts](../src/extension/extension/vscode-node/services.ts)

Description: Creates the concrete service bundle for the Node extension host. It wires configuration, output-channel logging, command state, and log-level synchronization into the extension context subscriptions.

Uses:
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- [src/platform/configuration/vscode/configurationServiceImpl.ts](../src/platform/configuration/vscode/configurationServiceImpl.ts)
- [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)
- [src/platform/log/vscode/outputChannelLogTarget.ts](../src/platform/log/vscode/outputChannelLogTarget.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- External API: `vscode` extension context type

Referenced by:
- [src/extension/extension/vscode-node/extension.ts](../src/extension/extension/vscode-node/extension.ts)

### [src/extension/log/vscode-node/loggingCommands.ts](../src/extension/log/vscode-node/loggingCommands.ts)

Description: Registers logging and diagnostics commands that show the output channel and report the most recent inline completion request summary.

Uses:
- [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- External API: `vscode` commands, environment, and version metadata

Referenced by:
- [src/extension/extension/vscode-node/contributions.ts](../src/extension/extension/vscode-node/contributions.ts)

## Platform Files

### [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)

Description: Defines the extension configuration prefix, typed configuration key shape, log-level union, concrete configuration keys, and the aggregate list used by tests and service code.

Uses:
- No internal source file imports

Referenced by:
- [src/extension/commands/vscode-node/foundationCommands.ts](../src/extension/commands/vscode-node/foundationCommands.ts)
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)
- [src/extension/extension/vscode-node/services.ts](../src/extension/extension/vscode-node/services.ts)
- [src/platform/configuration/common/configurationService.ts](../src/platform/configuration/common/configurationService.ts)
- [src/platform/configuration/vscode/configurationServiceImpl.ts](../src/platform/configuration/vscode/configurationServiceImpl.ts)
- [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)
- [src/test/unit/configurationKeys.test.ts](../src/test/unit/configurationKeys.test.ts)
- [src/test/unit/inlineCompletionProviderFeature.test.ts](../src/test/unit/inlineCompletionProviderFeature.test.ts)
- [src/test/unit/testServices.ts](../src/test/unit/testServices.ts)

### [src/platform/configuration/common/configurationService.ts](../src/platform/configuration/common/configurationService.ts)

Description: Declares the configuration-service interface used by extension code and tests. It abstracts reading, inspecting, updating, change-event listening, and change-affects checks for typed configuration keys.

Uses:
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- External API: `vscode` configuration event/scope/target/workspace-configuration types

Referenced by:
- [src/platform/configuration/vscode/configurationServiceImpl.ts](../src/platform/configuration/vscode/configurationServiceImpl.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- [src/test/unit/testServices.ts](../src/test/unit/testServices.ts)

### [src/platform/configuration/vscode/configurationServiceImpl.ts](../src/platform/configuration/vscode/configurationServiceImpl.ts)

Description: Implements the configuration-service interface on top of VS Code workspace configuration. It filters change events to the extension prefix and provides default-value fallback for unset keys.

Uses:
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- [src/platform/configuration/common/configurationService.ts](../src/platform/configuration/common/configurationService.ts)
- External API: `vscode` workspace configuration, event emitter, configuration targets, and disposables

Referenced by:
- [src/extension/extension/vscode-node/services.ts](../src/extension/extension/vscode-node/services.ts)

### [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)

Description: Provides the core logging abstraction. It defines log targets and logger interfaces, implements log-level filtering, topic-prefixed sub-loggers, output fan-out, and disposable target cleanup.

Uses:
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- External API: `vscode` disposable type

Referenced by:
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)
- [src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts](../src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts)
- [src/extension/extension/vscode-node/services.ts](../src/extension/extension/vscode-node/services.ts)
- [src/platform/log/vscode/outputChannelLogTarget.ts](../src/platform/log/vscode/outputChannelLogTarget.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- [src/test/unit/testServices.ts](../src/test/unit/testServices.ts)

### [src/platform/log/vscode/outputChannelLogTarget.ts](../src/platform/log/vscode/outputChannelLogTarget.ts)

Description: Adapts the logging abstraction to a VS Code log output channel named `LI Autocomplete`. It forwards emitted log levels to channel methods and tolerates shutdown-time channel failures.

Uses:
- [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)
- External API: `vscode` window, extension context, and log output channel types

Referenced by:
- [src/extension/extension/vscode-node/services.ts](../src/extension/extension/vscode-node/services.ts)

### [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)

Description: Defines the service bundle passed into contributions and providers. It also stores small command-observable state such as the last inline completion request summary and cache-clear count.

Uses:
- [src/platform/configuration/common/configurationService.ts](../src/platform/configuration/common/configurationService.ts)
- [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)
- External API: `vscode` extension context type

Referenced by:
- [src/extension/commands/vscode-node/foundationCommands.ts](../src/extension/commands/vscode-node/foundationCommands.ts)
- [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)
- [src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts](../src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts)
- [src/extension/extension/vscode/extension.ts](../src/extension/extension/vscode/extension.ts)
- [src/extension/extension/vscode-node/services.ts](../src/extension/extension/vscode-node/services.ts)
- [src/extension/log/vscode-node/loggingCommands.ts](../src/extension/log/vscode-node/loggingCommands.ts)
- [src/test/unit/testServices.ts](../src/test/unit/testServices.ts)

### [src/platform/vscode/proposedInlineCompletions.ts](../src/platform/vscode/proposedInlineCompletions.ts)

Description: Isolates the optional proposed inline-completion metadata shape and registration call. It uses stable provider registration by default, attempts metadata registration only when requested, and falls back to the stable API if the proposed call fails.

Uses:
- No internal source file imports
- External API: `vscode` languages, disposables, document selectors, and inline completion provider types

Referenced by:
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)

## Test Files

### [src/test/mocks/vscode.ts](../src/test/mocks/vscode.ts)

Description: Provides the Vitest mock for the VS Code API. It implements minimal command, language, workspace, window, event, position/range, inline completion, environment, and version behavior needed by the unit tests.

Uses:
- No internal source file imports

Referenced by:
- No relative internal source imports
- Root test configuration: [vitest.config.ts](../vitest.config.ts) maps the `vscode` module specifier to this mock for tests

### [src/test/unit/configurationKeys.test.ts](../src/test/unit/configurationKeys.test.ts)

Description: Verifies that every typed configuration key is declared in the extension manifest and that the package manifest does not opt into proposed VS Code API declarations by default.

Uses:
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- Root metadata: [package.json](../package.json)

Referenced by:
- No internal source file references

### [src/test/unit/contributionCollection.test.ts](../src/test/unit/contributionCollection.test.ts)

Description: Exercises the contribution collection lifecycle, including disposing contributions, logging factory errors while continuing activation, and waiting for activation blockers.

Uses:
- [src/extension/common/contributions.ts](../src/extension/common/contributions.ts)
- [src/test/unit/testServices.ts](../src/test/unit/testServices.ts)

Referenced by:
- No internal source file references

### [src/test/unit/inlineCompletionProviderFeature.test.ts](../src/test/unit/inlineCompletionProviderFeature.test.ts)

Description: Tests inline provider registration, disposal and re-registration on enablement changes, context-key updates, and document selector creation.

Uses:
- [src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts](../src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts)
- [src/extension/context/vscode-node/contextKeys.ts](../src/extension/context/vscode-node/contextKeys.ts)
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- [src/test/unit/testServices.ts](../src/test/unit/testServices.ts)
- External API through test mock: `vscode` commands and languages

Referenced by:
- No internal source file references

### [src/test/unit/testServices.ts](../src/test/unit/testServices.ts)

Description: Supplies test-only service implementations and a `createTestServices` factory. The configuration service can emit configuration-change events, and the log service records messages for assertions.

Uses:
- [src/platform/configuration/common/configurationKeys.ts](../src/platform/configuration/common/configurationKeys.ts)
- [src/platform/configuration/common/configurationService.ts](../src/platform/configuration/common/configurationService.ts)
- [src/platform/log/common/logService.ts](../src/platform/log/common/logService.ts)
- [src/platform/services/common/serviceCollection.ts](../src/platform/services/common/serviceCollection.ts)
- External API through test mock: `vscode` event emitter, configuration-change event type, and extension context type

Referenced by:
- [src/test/unit/contributionCollection.test.ts](../src/test/unit/contributionCollection.test.ts)
- [src/test/unit/inlineCompletionProviderFeature.test.ts](../src/test/unit/inlineCompletionProviderFeature.test.ts)
