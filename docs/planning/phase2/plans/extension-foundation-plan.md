# Extension Foundation Implementation Script

Plan Date: May 27, 2026

Roadmap item: `2. Set Up Extension Foundation`

Primary roadmap source: [docs/standalone-plugin-top-level-tasks.md](../../../standalone-plugin-top-level-tasks.md)

Related source landmark: [docs/source-manifest.md](../../../source-manifest.md)

## Reference Constraints

This section is reference material for the implementation script. It defines the boundaries and landmarks for this roadmap item, but it is not itself a step. The numbered steps begin at `Step 1` below and must describe active work.

This roadmap item is the shell and lifecycle milestone for the extension. The work must create the VS Code extension project, manifest contributions, activation path, contribution system, configuration layer, logging/debug channel, placeholder inline completion provider registration boundary, local build tooling, and tests for the scaffold.

This implementation stays deliberately below the backend and prompt-construction layers. Later roadmap items handle the backend abstraction and classic inline autocomplete, so this script should prove that VS Code can activate the extension and register/dispose the inline completion provider without making model requests or producing real suggestions.

The implementation should satisfy these deliverables from the top-level task list:

```text
Extension activates in VS Code.
Settings appear in the Settings UI.
A minimal inline completion provider can be registered and disposed.
Local build and test commands are documented.
```

The implementation boundary should be:

```pseudo
ExtensionFoundation = {
  extensionManifest: true,
  activationLifecycle: true,
  contributionRegistration: true,
  configurationService: true,
  outputChannelLogging: true,
  placeholderInlineProvider: true,
  testsAndBuildScripts: true,

  backendRequests: false,
  promptBuilder: false,
  realGhostTextSuggestions: false,
  diagnosticFixes: false,
  nextEditSuggestions: false
}
```

The source and configuration map is:

```text
Root manifest and docs:
  package.json
  README.md
  .gitignore
  .vscodeignore

Build, lint, test, and editor tasks:
  tsconfig.json
  .esbuild.mjs
  eslint.config.mjs
  vitest.config.ts
  .vscode/launch.json
  .vscode/tasks.json
  .vscode/settings.json

Extension lifecycle and contributions:
  src/extension/extension/vscode-node/extension.ts
  src/extension/extension/vscode/extension.ts
  src/extension/extension/vscode-node/services.ts
  src/extension/extension/vscode-node/contributions.ts
  src/extension/common/contributions.ts

Commands and context:
  src/extension/commands/vscode-node/foundationCommands.ts
  src/extension/log/vscode-node/loggingCommands.ts
  src/extension/context/vscode-node/contextKeys.ts

Inline completion foundation:
  src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts
  src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts
  src/platform/vscode/proposedInlineCompletions.ts

Platform services:
  src/platform/services/common/serviceCollection.ts
  src/platform/configuration/common/configurationKeys.ts
  src/platform/configuration/common/configurationService.ts
  src/platform/configuration/vscode/configurationServiceImpl.ts
  src/platform/log/common/logService.ts
  src/platform/log/vscode/outputChannelLogTarget.ts

Unit tests and VS Code mock:
  src/test/mocks/vscode.ts
  src/test/unit/testServices.ts
  src/test/unit/configurationKeys.test.ts
  src/test/unit/contributionCollection.test.ts
  src/test/unit/inlineCompletionProviderFeature.test.ts

Generated or installed artifacts:
  package-lock.json
  dist/extension.js
  node_modules/
```

Mirror only the architectural shape from the Copilot reference: shared activation, platform services, contribution loading, configuration wrappers, logging target, and inline completion provider registration. Do not copy production bundle code or build real Copilot feature behavior in this implementation. Use these architectural landmarks when naming and placing files:

```text
Copilot-style landmark                 Local implementation file
------------------------------------   ------------------------------------------------------
shared base activation                  src/extension/extension/vscode/extension.ts
node extension host entrypoint          src/extension/extension/vscode-node/extension.ts
node service registration               src/extension/extension/vscode-node/services.ts
contribution list                       src/extension/extension/vscode-node/contributions.ts
contribution lifecycle                  src/extension/common/contributions.ts
configuration abstraction               src/platform/configuration/common/configurationService.ts
VS Code configuration implementation    src/platform/configuration/vscode/configurationServiceImpl.ts
log service abstraction                 src/platform/log/common/logService.ts
output channel target                   src/platform/log/vscode/outputChannelLogTarget.ts
inline provider registration feature    src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts
proposed inline-completion adapter      src/platform/vscode/proposedInlineCompletions.ts
```

## Step 1: Prepare The Workspace Skeleton

### Substep 1.1: Create The Foundation Directories

**Action Directive:** Create the directory structure required by the source and configuration map before writing implementation files. Include the root documentation, VS Code workspace configuration, extension source, platform source, and test directories.

**Rationale:** Creating the directory skeleton first makes the remaining steps executable in order. It also establishes the same extension/platform/test separation used by the Copilot-inspired architecture without turning the file map into a pseudo-step.

**Technical Implementation:** Create these directories from the workspace root:

```bash
mkdir -p docs/planning/phase2/plans
mkdir -p .vscode
mkdir -p src/extension/commands/vscode-node
mkdir -p src/extension/common
mkdir -p src/extension/completions/vscode-node
mkdir -p src/extension/context/vscode-node
mkdir -p src/extension/extension/vscode
mkdir -p src/extension/extension/vscode-node
mkdir -p src/extension/log/vscode-node
mkdir -p src/platform/configuration/common
mkdir -p src/platform/configuration/vscode
mkdir -p src/platform/log/common
mkdir -p src/platform/log/vscode
mkdir -p src/platform/services/common
mkdir -p src/platform/vscode
mkdir -p src/test/mocks
mkdir -p src/test/unit
```

### Substep 1.2: Create The Root Project Files

**Action Directive:** Create the root files that VS Code, npm, TypeScript, esbuild, ESLint, Vitest, packaging, and project documentation will use. Leave generated artifacts such as `dist/extension.js`, `node_modules/`, and `package-lock.json` to the build and install commands that produce them.

**Rationale:** These files form the execution surface for the rest of the implementation script. Creating them before source files allows later steps to fill in manifest contributions, compiler settings, build settings, lint settings, test settings, launch tasks, and README instructions in a predictable order.

**Technical Implementation:** Create these files from the workspace root, then populate them in the steps below:

```text
package.json
README.md
.gitignore
.vscodeignore
tsconfig.json
.esbuild.mjs
eslint.config.mjs
vitest.config.ts
.vscode/launch.json
.vscode/tasks.json
.vscode/settings.json
```

The root files should mean the following in the context of related files:

```text
package.json
  Declares the VS Code extension manifest and npm scripts. It points VS Code at
  dist/extension.js, which is produced from src/extension/extension/vscode-node/extension.ts.

.esbuild.mjs
  Bundles the Node extension entrypoint into the file named by package.json.

tsconfig.json, eslint.config.mjs, vitest.config.ts
  Define the local quality gates used before backend-abstraction work begins.

.vscode/launch.json, .vscode/tasks.json, .vscode/settings.json
  Define the editor-side development loop and force VS Code tasks to use local npm.

README.md
  Documents the foundation state and developer commands.
```

### Substep 1.3: Create The Source And Test File Stubs

**Action Directive:** Create the source and test files that later steps will populate. Do not add generated outputs to the source tree by hand.

**Rationale:** This turns the file map into an active setup action while keeping implementation details in the sections that own them. It also gives each later step a concrete file target instead of asking the reader to infer where code belongs.

**Technical Implementation:** Create these empty files, then fill them in their owning sections:

```text
src/extension/extension/vscode-node/extension.ts
src/extension/extension/vscode/extension.ts
src/extension/extension/vscode-node/services.ts
src/extension/extension/vscode-node/contributions.ts
src/extension/common/contributions.ts
src/extension/commands/vscode-node/foundationCommands.ts
src/extension/log/vscode-node/loggingCommands.ts
src/extension/context/vscode-node/contextKeys.ts
src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts
src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts
src/platform/vscode/proposedInlineCompletions.ts
src/platform/services/common/serviceCollection.ts
src/platform/configuration/common/configurationKeys.ts
src/platform/configuration/common/configurationService.ts
src/platform/configuration/vscode/configurationServiceImpl.ts
src/platform/log/common/logService.ts
src/platform/log/vscode/outputChannelLogTarget.ts
src/test/mocks/vscode.ts
src/test/unit/testServices.ts
src/test/unit/configurationKeys.test.ts
src/test/unit/contributionCollection.test.ts
src/test/unit/inlineCompletionProviderFeature.test.ts
```

After the stubs exist, use the implementation steps below to add content in dependency order:

```text
1. Root manifest and tooling files.
2. Activation, services, and contribution lifecycle.
3. Configuration and logging platform services.
4. Commands and context keys.
5. Inline provider registration boundary.
6. Test mock, test services, and unit tests.
7. README and verification landmarks.
```

## Step 2: Create Extension Manifest And Local Tooling

### Substep 2.1: Create The VS Code Extension Manifest

**Action Directive:** Create `package.json` as both the npm package definition and the VS Code extension manifest. It must define the extension identity, activation event, compiled entrypoint, user commands, configuration schema, scripts, and development dependencies.

**Rationale:** VS Code discovers extension behavior through the package manifest before it loads the compiled extension. Keeping the manifest complete in this implementation proves settings and commands are visible even before real completions exist.

**Technical Implementation:** `package.json` should provide these landmarks:

```jsonc
{
  "name": "li-autocomplete",
  "displayName": "LI Autocomplete",
  "main": "./dist/extension.js",
  "activationEvents": ["onStartupFinished"],
  "contributes": {
    "commands": [
      { "command": "liAutocomplete.toggle", "title": "LI Autocomplete: Toggle" },
      { "command": "liAutocomplete.showOutput", "title": "LI Autocomplete: Show Output" },
      { "command": "liAutocomplete.clearCaches", "title": "LI Autocomplete: Clear Caches" },
      { "command": "liAutocomplete.showLastRequest", "title": "LI Autocomplete: Show Last Request" }
    ],
    "configuration": {
      "title": "LI Autocomplete",
      "properties": {
        "li.autocomplete.enabled": { "type": "boolean", "default": true },
        "li.autocomplete.languages": { "type": "array", "default": ["*"] },
        "li.autocomplete.inlineCompletions.enabled": { "type": "boolean", "default": true },
        "li.autocomplete.nextEditSuggestions.enabled": { "type": "boolean", "default": true },
        "li.autocomplete.nextEditSuggestions.fixes": { "type": "boolean", "default": true },
        "li.autocomplete.backend.endpoint": { "type": "string" },
        "li.autocomplete.backend.model": { "type": "string" },
        "li.autocomplete.backend.apiKeyEnvironmentVariable": { "type": "string" },
        "li.autocomplete.debounceMs": { "type": "number", "minimum": 0 },
        "li.autocomplete.logLevel": { "type": "string" },
        "li.autocomplete.experimental.useProposedInlineCompletionMetadata": { "type": "boolean" }
      }
    }
  }
}
```

### Substep 2.2: Add TypeScript, Bundling, Lint, And Test Configuration

**Action Directive:** Add `tsconfig.json`, `.esbuild.mjs`, `eslint.config.mjs`, and `vitest.config.ts` so the extension can be typechecked, bundled, linted, and unit tested from local scripts.

**Rationale:** This foundation should be dependable before later implementation work builds on it. Strict TypeScript, linting, and deterministic tests catch contract drift early, especially around the configuration and provider registration boundaries.

**Technical Implementation:** The planned responsibilities are:

```text
tsconfig.json
  - Target ES2022.
  - Use moduleResolution: Bundler.
  - Include src/**/*.ts and vitest.config.ts.
  - Exclude dist, node_modules, and .dev.
  - Enable strict, noUnusedLocals, and noUnusedParameters.

.esbuild.mjs
  - Entry: src/extension/extension/vscode-node/extension.ts.
  - Platform: node.
  - Format: cjs.
  - External: vscode.
  - Output: dist/extension.js.
  - Watch mode for local development.

eslint.config.mjs
  - Ignore dist, node_modules, .dev, and coverage.
  - Use ESLint recommended rules.
  - Use typescript-eslint recommended rules.

vitest.config.ts
  - Enable global test APIs.
  - Include src/test/**/*.test.ts.
  - Alias vscode to src/test/mocks/vscode.ts.
```

Pseudo code for bundling behavior:

```pseudo
isWatch = process.argv includes "--watch"
isDev = process.argv includes "--dev"

context = esbuild.context({
  entryPoints: ["src/extension/extension/vscode-node/extension.ts"],
  bundle: true,
  platform: "node",
  format: "cjs",
  external: ["vscode"],
  outfile: "dist/extension.js",
  sourcemap: isDev,
  minify: !isDev
})

if isWatch:
  await context.watch()
else:
  await context.rebuild()
  await context.dispose()
```

### Substep 2.3: Configure VS Code Development Tasks

**Action Directive:** Add `.vscode/launch.json`, `.vscode/tasks.json`, and `.vscode/settings.json`. The launch file should start an Extension Development Host. The tasks file should run build, watch, typecheck, and test through the project-local npm shim. Settings should disable npm task auto-detection.

**Rationale:** The project should not depend on whichever npm binary VS Code finds globally. Local task execution keeps development behavior tied to the checked-in lockfile and dev dependency graph.

**Technical Implementation:** The task behavior should be:

```pseudo
for task in ["build", "watch", "typecheck", "test"]:
  task.type = "shell"
  task.command = "${workspaceFolder}/node_modules/.bin/npm"
  task.windows.command = ".\\node_modules\\.bin\\npm.cmd"
  task.windows.options.shell.executable = "C:\\Windows\\System32\\cmd.exe"
  task.args = ["run", taskScriptName]
  task.options.cwd = "${workspaceFolder}"
```

Required file purposes:

```text
.vscode/launch.json
  Runs the extension in a VS Code Extension Development Host.

.vscode/tasks.json
  Defines local npm shell tasks for build, watch, typecheck, and test.

.vscode/settings.json
  Sets npm.autoDetect to off so VS Code does not generate competing global-npm tasks.
```

### Substep 2.4: Add Packaging And Project Hygiene Files

**Action Directive:** Add `.gitignore`, `.vscodeignore`, `README.md`, and allow `package-lock.json` to be generated by dependency installation.

**Rationale:** The foundation should be launchable and understandable from a clean checkout. Ignoring generated artifacts and documenting the foundation prevents accidental package bloat and gives later implementation work a stable development entry point.

**Technical Implementation:** The planned file purposes are:

```text
.gitignore
  Ignore node_modules, dist, coverage, logs, and editor/runtime noise.

.vscodeignore
  Exclude source maps, tests, reference material, node_modules, local config noise,
  and other development-only files from VSIX packaging.

README.md
  Describe foundation status, setup, local npm commands, launch steps, settings,
  and the Copilot reference relationship.

package-lock.json
  Lock exact dependency resolution for reproducible local tooling.
```

## Step 3: Implement Activation, Services, And Contributions

### Substep 3.1: Implement The Node Extension Entrypoint

**Action Directive:** Create `src/extension/extension/vscode-node/extension.ts` with exported `activate(context)` and `deactivate()` functions. The file should delegate to shared activation and provide the Node-specific services and contribution list.

**Rationale:** VS Code loads one compiled entrypoint from `package.json`. Keeping the entrypoint tiny mirrors the Copilot reference pattern and makes it easy to add web or alternative hosts later without changing shared activation logic.

**Technical Implementation:** Function and file purpose:

```text
src/extension/extension/vscode-node/extension.ts
  Meaning in context:
    This is the extension host boundary. package.json points at the bundled version
    of this file through dist/extension.js.

  activate(context):
    Receives VS Code ExtensionContext and calls baseActivate with services and contributions.

  deactivate():
    Calls baseDeactivate so the active contribution collection can be disposed.
```

Pseudo code:

```ts
export function activate(context: ExtensionContext) {
  return baseActivate({
    context,
    registerServices,
    contributions: vscodeNodeContributions
  });
}

export function deactivate(): void {
  baseDeactivate();
}
```

### Substep 3.2: Implement Shared Activation And Deactivation

**Action Directive:** Create `src/extension/extension/vscode/extension.ts` with `baseActivate`, `baseDeactivate`, and an `ExtensionActivationConfiguration` interface.

**Rationale:** Shared activation keeps the extension lifecycle independent of the concrete host implementation. This matches the Copilot-inspired split between generic lifecycle code and VS Code Node-specific service wiring.

**Technical Implementation:** Function and file purpose:

```text
src/extension/extension/vscode/extension.ts
  Meaning in context:
    Owns the high-level activation sequence. It does not know which concrete
    contributions exist; it only loads the list supplied by the host-specific entrypoint.

  ExtensionActivationConfiguration:
    Defines context, registerServices, and contributions inputs.

  baseActivate(configuration):
    Creates services, logs activation, creates ContributionCollection, registers disposal,
    waits for activation blockers, logs completion, and returns a small API.

  baseDeactivate():
    Disposes the active contribution collection and clears the active reference.
```

Pseudo code:

```pseudo
function baseActivate(config): ExtensionApi
  services = config.registerServices(config.context)
  services.log.info("Activating LI Autocomplete")

  activeContributionCollection = new ContributionCollection(config.contributions, services)
  config.context.subscriptions.push(activeContributionCollection)

  await activeContributionCollection.waitForActivationBlockers()
  services.log.info("LI Autocomplete activated")

  return { showOutput: () => services.log.show() }

function baseDeactivate(): void
  activeContributionCollection?.dispose()
  activeContributionCollection = undefined
```

### Substep 3.3: Implement Service Registration

**Action Directive:** Create `src/extension/extension/vscode-node/services.ts` to instantiate concrete configuration, logging, output target, and command-state services.

**Rationale:** Service construction belongs near the host-specific entrypoint because it chooses concrete VS Code implementations. Contributions should receive already-created services and avoid directly constructing shared infrastructure.

**Technical Implementation:** Function and file purpose:

```text
src/extension/extension/vscode-node/services.ts
  Meaning in context:
    Converts the abstract service contracts used by contributions into concrete
    VS Code-backed services for the Node extension host.

  registerServices(context):
    Creates ConfigurationServiceImpl, OutputChannelLogTarget, LogService, and
    ExtensionCommandState. Subscribes configuration/logging disposables to context.
```

Pseudo code:

```pseudo
function registerServices(context): ExtensionServices
  configuration = new ConfigurationServiceImpl()
  outputTarget = new OutputChannelLogTarget(context)
  log = new LogService([outputTarget], configuration.get(logLevel))
  commandState = new ExtensionCommandState()

  context.subscriptions.push(configuration, outputTarget, log)
  context.subscriptions.push(configuration.onDidChangeConfiguration(event =>
    if configuration.affects(event, configurationKeys.logLevel):
      log.setLevel(configuration.get(configurationKeys.logLevel))
      log.info("Log level changed")
  ))

  return { context, configuration, log, commandState }
```

### Substep 3.4: Implement Contribution Registration

**Action Directive:** Create `src/extension/extension/vscode-node/contributions.ts` and `src/extension/common/contributions.ts`. The Node contribution list should register logging commands, foundation commands, and the inline completion provider feature. The common contribution module should own lifecycle mechanics.

**Rationale:** Contribution loading keeps activation modular. Later roadmap work can add backend, prompt, diagnostics, and next-edit features by adding contributions without rewriting the entrypoint.

**Technical Implementation:** Function and file purpose:

```text
src/extension/extension/vscode-node/contributions.ts
  Meaning in context:
    The ordered feature list for this extension host.

  vscodeNodeContributions:
    Array of ContributionFactory values created from contribution classes.

src/extension/common/contributions.ts
  Meaning in context:
    The lifecycle engine for contribution-style features.

  ExtensionContribution:
    Optional id, dispose method, and activationBlocker promise.

  ContributionFactory:
    Function that receives ExtensionServices and returns a contribution, disposable, or void.

  asContributionFactory(ctor):
    Converts a contribution class constructor to a factory.

  ContributionCollection:
    Loads factories, tracks disposables, records activation blockers, logs errors, and disposes in reverse collection order.
```

Pseudo code:

```pseudo
vscodeNodeContributions = [
  asContributionFactory(LoggingCommandsContribution),
  asContributionFactory(FoundationCommandsContribution),
  asContributionFactory(InlineCompletionProviderFeature)
]

class ContributionCollection:
  constructor(factories, services):
    for factory in factories:
      try:
        contribution = factory(services)
        if hasDispose(contribution): disposables.push(contribution)
        if hasActivationBlocker(contribution): activationBlockers.push(contribution.activationBlocker)
      catch error:
        services.log.error(error, "Error while loading contribution")

  async waitForActivationBlockers():
    await Promise.allSettled(activationBlockers)

  dispose():
    while disposable = disposables.pop():
      try disposable.dispose()
      catch error: services.log.error(error, "Error while disposing contribution")
```

## Step 4: Implement Platform Configuration And Logging

### Substep 4.1: Create Typed Configuration Keys

**Action Directive:** Create `src/platform/configuration/common/configurationKeys.ts` to define `ConfigPrefix`, `ConfigurationKey<T>`, `LogLevelSetting`, `configurationKeys`, and `allConfigurationKeys`.

**Rationale:** Settings are declared in `package.json`, but source code should not use raw strings everywhere. Typed keys make default values and fully qualified IDs explicit and testable.

**Technical Implementation:** File purpose and relationships:

```text
src/platform/configuration/common/configurationKeys.ts
  Meaning in context:
    This is the single source of truth for configuration IDs used in code.
    package.json remains the VS Code Settings UI source of truth, and tests keep
    the two in sync.

Referenced by:
  configuration service interface and implementation
  command contribution
  inline provider registration feature
  log service type definitions
  tests
```

Pseudo code:

```ts
export const ConfigPrefix = 'li.autocomplete';

interface ConfigurationKey<T> {
  id: string;
  fullyQualifiedId: string;
  defaultValue: T;
}

function defineConfigurationKey<T>(id: string, defaultValue: T): ConfigurationKey<T> {
  return { id, fullyQualifiedId: `${ConfigPrefix}.${id}`, defaultValue };
}

export const configurationKeys = {
  enabled: defineConfigurationKey('enabled', true),
  languages: defineConfigurationKey<string[]>('languages', ['*']),
  inlineCompletionsEnabled: defineConfigurationKey('inlineCompletions.enabled', true),
  backendEndpoint: defineConfigurationKey('backend.endpoint', 'http://127.0.0.1:8080/v1'),
  logLevel: defineConfigurationKey<LogLevelSetting>('logLevel', 'info')
};
```

### Substep 4.2: Create And Implement The Configuration Service

**Action Directive:** Create `src/platform/configuration/common/configurationService.ts` for the interface and `src/platform/configuration/vscode/configurationServiceImpl.ts` for the VS Code-backed implementation.

**Rationale:** Extension code should depend on an interface so tests can provide a fake configuration service and future hosts can use different implementations. The VS Code implementation stays isolated behind the platform layer.

**Technical Implementation:** Function and file purpose:

```text
src/platform/configuration/common/configurationService.ts
  IConfigurationService.get(key, scope): read typed setting with default fallback.
  IConfigurationService.inspect(key, scope): inspect VS Code configuration metadata.
  IConfigurationService.set(key, value, target): write setting value.
  IConfigurationService.affects(event, key): determine whether a change event affects a typed key.
  onDidChangeConfiguration: event surfaced to contributions.
  dispose(): release listeners.

src/platform/configuration/vscode/configurationServiceImpl.ts
  ConfigurationServiceImpl constructor:
    Subscribes to workspace.onDidChangeConfiguration and re-emits only events
    that affect li.autocomplete.

  get(key, scope):
    Reads workspace.getConfiguration(ConfigPrefix, scope).get(key.id), falling
    back to key.defaultValue when unset.

  set(key, value, target):
    Calls workspace.getConfiguration(ConfigPrefix).update(key.id, value, target).

  affects(event, key):
    Checks key.fullyQualifiedId and the root ConfigPrefix.
```

Pseudo code:

```pseudo
class ConfigurationServiceImpl implements IConfigurationService:
  constructor():
    workspace.onDidChangeConfiguration(event =>
      if event.affectsConfiguration(ConfigPrefix):
        emitter.fire(event)
    )

  get(key, scope):
    configured = workspace.getConfiguration(ConfigPrefix, scope).get(key.id)
    return configured === undefined ? key.defaultValue : configured

  set(key, value, target = Global):
    return workspace.getConfiguration(ConfigPrefix).update(key.id, value, target)
```

### Substep 4.3: Create The Logging Abstraction

**Action Directive:** Create `src/platform/log/common/logService.ts` to define log targets, logger interfaces, the shared `LogService`, log-level filtering, and sub-logger creation.

**Rationale:** The foundation needs enough logging to diagnose activation, command registration, provider registration, and placeholder request flow. A target-based abstraction keeps the core logger independent from VS Code output channels.

**Technical Implementation:** Function and file purpose:

```text
src/platform/log/common/logService.ts
  ILogTarget:
    Target sink with logIt, optional show, and optional dispose.

  ILogger:
    trace/debug/info/warn/error/show/createSubLogger API used by features.

  ILogService:
    ILogger plus setLevel and Disposable.

  LogService:
    Owns targets and current minimum log level, supports topic sub-loggers,
    and disposes targets.
```

Pseudo code:

```pseudo
logLevelRank = { trace: 0, debug: 1, info: 2, warn: 3, error: 4, off: 5 }

class Logger:
  log(level, message):
    if logLevelRank[level] < logLevelRank[minLevelRef.current]: return
    formatted = timestamp + topicPrefix + message
    for target in targets: target.logIt(level, formatted)

  createSubLogger(topic):
    return new Logger(targets, minLevelRef, topics + topic)

class LogService extends Logger:
  setLevel(level): minLevelRef.current = normalize(level)
  dispose(): for target in targets: target.dispose?.()
```

### Substep 4.4: Implement The VS Code Output Channel Target

**Action Directive:** Create `src/platform/log/vscode/outputChannelLogTarget.ts` to adapt `ILogTarget` to a VS Code `LogOutputChannel` named `LI Autocomplete`.

**Rationale:** Output channels are the simplest user-visible debug surface for the foundation. They avoid building extra UI while giving immediate visibility into activation, command, configuration, and provider-registration behavior.

**Technical Implementation:** File purpose and pseudo code:

```text
src/platform/log/vscode/outputChannelLogTarget.ts
  OutputChannelName:
    Constant set to LI Autocomplete.

  OutputChannelLogTarget:
    Creates the VS Code log output channel, adds it to extension subscriptions,
    forwards log levels, exposes show, and disposes the channel.
```

```pseudo
class OutputChannelLogTarget implements ILogTarget:
  constructor(context):
    outputChannel = window.createOutputChannel("LI Autocomplete", { log: true })
    context.subscriptions.push(outputChannel)

  logIt(level, message):
    try outputChannel[level](message)
    catch: ignore shutdown-time failures

  show(preserveFocus): outputChannel.show(preserveFocus)
  dispose(): outputChannel.dispose()
```

### Substep 4.5: Create The Service Bundle And Command State

**Action Directive:** Create `src/platform/services/common/serviceCollection.ts` with the `ExtensionServices` interface and `ExtensionCommandState` class.

**Rationale:** The service bundle is the small dependency-injection boundary for the foundation. It avoids introducing the full Copilot service container while still giving contributions a consistent way to access configuration, logging, extension context, and command-visible state.

**Technical Implementation:** Function and file purpose:

```text
src/platform/services/common/serviceCollection.ts
  ExtensionServices:
    context, configuration, log, and commandState.

  ExtensionCommandState:
    Stores lastRequestSummary and cacheClearCount for debug commands.
```

Pseudo code:

```pseudo
class ExtensionCommandState:
  lastRequestSummary = "No inline completion requests have been observed yet."
  cacheClearCount = 0

  setLastRequestSummary(summary):
    lastRequestSummary = summary

  markCachesCleared():
    cacheClearCount += 1
    return cacheClearCount
```

## Step 5: Implement Commands, Context Keys, And Debug Surface

### Substep 5.1: Create Context Keys

**Action Directive:** Create `src/extension/context/vscode-node/contextKeys.ts` with the context key constants and a helper for calling VS Code `setContext`.

**Rationale:** Context keys are the bridge between extension state and VS Code menus/keybindings. The foundation only needs enablement and inline-provider registration state, but isolating them now prevents string drift later.

**Technical Implementation:** File purpose and pseudo code:

```text
src/extension/context/vscode-node/contextKeys.ts
  ContextKeys.enabled:
    liAutocomplete.enabled

  ContextKeys.inlineProviderRegistered:
    liAutocomplete.inlineProviderRegistered

  setContextKey(key, value):
    Calls commands.executeCommand('setContext', key, value).
```

```pseudo
export const ContextKeys = {
  enabled: "liAutocomplete.enabled",
  inlineProviderRegistered: "liAutocomplete.inlineProviderRegistered"
}

function setContextKey(key, value): Thenable<unknown>
  return commands.executeCommand("setContext", key, value)
```

### Substep 5.2: Implement Foundation Commands

**Action Directive:** Create `src/extension/commands/vscode-node/foundationCommands.ts` to register `liAutocomplete.toggle` and `liAutocomplete.clearCaches`, and to synchronize the enabled context key when configuration changes.

**Rationale:** Even before real completions exist, users need a way to toggle the extension and exercise command registration. The clear-caches command is a forward-compatible placeholder for later cache layers.

**Technical Implementation:** Function and file purpose:

```text
src/extension/commands/vscode-node/foundationCommands.ts
  Meaning in context:
    User-command contribution for core extension control.

  FoundationCommandsContribution constructor:
    Registers commands, subscribes to configuration changes, initializes the enabled
    context key, and logs registration.

  dispose():
    Disposes command and configuration-change registrations.
```

Pseudo code:

```pseudo
class FoundationCommandsContribution:
  constructor(services):
    disposables = [
      commands.registerCommand("liAutocomplete.toggle", async () =>
        nextValue = !services.configuration.get(configurationKeys.enabled)
        await services.configuration.set(configurationKeys.enabled, nextValue, Global)
        await setContextKey(ContextKeys.enabled, nextValue)
        services.log.info("enabled/disabled by command")
        window.showInformationMessage("LI Autocomplete enabled/disabled")
      ),

      commands.registerCommand("liAutocomplete.clearCaches", () =>
        count = services.commandState.markCachesCleared()
        services.log.info(`Clear caches requested (${count})`)
      ),

      services.configuration.onDidChangeConfiguration(event =>
        if services.configuration.affects(event, configurationKeys.enabled):
          setContextKey(ContextKeys.enabled, services.configuration.get(configurationKeys.enabled))
      )
    ]

    setContextKey(ContextKeys.enabled, services.configuration.get(configurationKeys.enabled))
```

### Substep 5.3: Implement Logging Commands

**Action Directive:** Create `src/extension/log/vscode-node/loggingCommands.ts` to register `liAutocomplete.showOutput` and `liAutocomplete.showLastRequest`.

**Rationale:** A dedicated debug surface is needed before real backend requests exist. The last-request command lets this implementation prove that inline provider calls reach command-observable state.

**Technical Implementation:** Function and file purpose:

```text
src/extension/log/vscode-node/loggingCommands.ts
  Meaning in context:
    Command contribution for the output/debug surface.

  LoggingCommandsContribution constructor:
    Registers show-output and show-last-request commands, then logs VS Code version
    and app name for diagnostics.

  dispose():
    Disposes registered commands.
```

Pseudo code:

```pseudo
class LoggingCommandsContribution:
  disposables = [
    commands.registerCommand("liAutocomplete.showOutput", () =>
      services.log.show()
      services.log.info("Output channel opened by command")
    ),

    commands.registerCommand("liAutocomplete.showLastRequest", () =>
      services.log.info(`Last request: ${services.commandState.lastRequestSummary}`)
      services.log.show()
    )
  ]
```

## Step 6: Implement The Inline Completion Provider Boundary

### Substep 6.1: Add The Proposed Metadata Adapter

**Action Directive:** Create `src/platform/vscode/proposedInlineCompletions.ts` to wrap stable and optional proposed inline completion provider registration.

**Rationale:** The product direction says stable APIs are the default, but Copilot-like behavior may require proposed metadata. The foundation should isolate that risk behind an adapter so the provider feature can ask for metadata without spreading proposed API assumptions through the extension.

**Technical Implementation:** File purpose and pseudo code:

```text
src/platform/vscode/proposedInlineCompletions.ts
  InlineCompletionProviderMetadata:
    Local shape for optional displayName, debounceDelayMs, groupId, excludes, and yieldTo.

  registerInlineCompletionProvider(selector, provider, metadata, useProposedMetadata, fallback):
    Uses stable languages.registerInlineCompletionItemProvider unless the setting requests
    proposed metadata. If proposed registration throws, calls fallback and retries stable.
```

```pseudo
function registerInlineCompletionProvider(selector, provider, metadata, useProposedMetadata, onFallback): Disposable
  if !useProposedMetadata:
    return languages.registerInlineCompletionItemProvider(selector, provider)

  try:
    return languages.registerInlineCompletionItemProvider(selector, provider, metadata)
  catch error:
    onFallback?.(error)
    return languages.registerInlineCompletionItemProvider(selector, provider)
```

### Substep 6.2: Implement The Placeholder Inline Completion Provider

**Action Directive:** Create `src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts` as a minimal `InlineCompletionItemProvider` implementation.

**Rationale:** This implementation must prove provider registration and invocation without making model calls. Returning an empty suggestion list is the correct boundary until later backend and ghost-text work replaces the placeholder.

**Technical Implementation:** Function and file purpose:

```text
src/extension/completions/vscode-node/placeholderInlineCompletionProvider.ts
  Meaning in context:
    Confirms VS Code can call the inline completion provider and gives debug commands
    a request summary. It intentionally does not produce completions.

  PlaceholderInlineCompletionProvider constructor:
    Creates an Inline/PlaceholderProvider sub-logger.

  provideInlineCompletionItems(document, position, context, token):
    Builds a compact request summary, stores it in commandState, logs it, and returns [].
```

Pseudo code:

```pseudo
class PlaceholderInlineCompletionProvider implements InlineCompletionItemProvider:
  constructor(services):
    logger = services.log.createSubLogger(["Inline", "PlaceholderProvider"])

  provideInlineCompletionItems(document, position, context, token):
    triggerName = context.triggerKind == Automatic ? "automatic" : "explicit"
    summary = join([
      `${triggerName} inline completion request`,
      `language=${document.languageId}`,
      `scheme=${document.uri.scheme}`,
      `version=${document.version}`,
      `line=${position.line + 1}`,
      `character=${position.character + 1}`,
      `cancelled=${token.isCancellationRequested}`
    ])

    services.commandState.setLastRequestSummary(summary)
    logger.debug(summary)
    return []
```

### Substep 6.3: Implement The Provider Registration Feature

**Action Directive:** Create `src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts` to own provider registration, disposal, document selector construction, and configuration-change refresh behavior.

**Rationale:** Provider lifecycle is the central editor integration for this foundation. Keeping it as a contribution makes it easy to replace the placeholder provider with a real inline-completion pipeline later while preserving the registration and settings behavior.

**Technical Implementation:** Function and file purpose:

```text
src/extension/completions/vscode-node/inlineCompletionProviderFeature.ts
  Meaning in context:
    The editor-facing boundary for inline completions. It decides whether a provider
    should be registered and which document selector it should use.

  InlineCompletionProviderFeature.id:
    Identifies the contribution in activation-blocker/debug logs.

  constructor(services):
    Creates a sub-logger, subscribes to configuration changes, and calls refreshRegistration.

  dispose():
    Disposes the provider registration and any configuration listeners.

  refreshRegistration():
    Disposes the old provider, checks enablement, creates selector and placeholder provider,
    registers with stable/proposed adapter, updates context key, and logs the decision.

  disposeProviderRegistration():
    Disposes current provider registration and clears the provider context key.

  shouldRefreshForConfigurationEvent(event):
    Returns true for enabled, inlineCompletionsEnabled, languages, debounceMs, or proposed metadata setting changes.

  createDocumentSelector(languageIds):
    Returns '*' for empty or wildcard language lists, otherwise file-scheme selectors per language.
```

Pseudo code:

```pseudo
class InlineCompletionProviderFeature:
  constructor(services):
    logger = services.log.createSubLogger(["Inline", "Registration"])
    disposables.push(services.configuration.onDidChangeConfiguration(event =>
      if shouldRefreshForConfigurationEvent(event): refreshRegistration()
    ))
    refreshRegistration()

  refreshRegistration():
    disposeProviderRegistration()

    if !configuration.enabled or !configuration.inlineCompletionsEnabled:
      setContextKey(inlineProviderRegistered, false)
      logger.info("Inline completion provider is disabled")
      return

    selector = createDocumentSelector(configuration.languages)
    provider = new PlaceholderInlineCompletionProvider(services)
    providerRegistration = registerInlineCompletionProvider(
      selector,
      provider,
      { displayName: "LI Autocomplete", debounceDelayMs, groupId: "li-autocomplete", excludes: [] },
      configuration.useProposedInlineCompletionMetadata,
      error => logger.warn("Proposed metadata unavailable; stable API used")
    )

    setContextKey(inlineProviderRegistered, true)
```

## Step 7: Add Unit Test Infrastructure And Test Coverage

### Substep 7.1: Mock The VS Code API For Unit Tests

**Action Directive:** Create `src/test/mocks/vscode.ts` with minimal implementations of the VS Code APIs used by the foundation code.

**Rationale:** Unit tests should run in Node without launching an extension host. A mock `vscode` module allows contribution lifecycle, configuration, commands, and provider registration behavior to be tested deterministically.

**Technical Implementation:** File purpose and pseudo code:

```text
src/test/mocks/vscode.ts
  EventEmitter and Disposable test equivalents.
  ConfigurationTarget and InlineCompletionTriggerKind enums.
  Position, Range, and InlineCompletionList test helpers.
  workspace mock with getConfiguration, update, onDidChangeConfiguration, reset helpers.
  commands mock with registerCommand, executeCommand, context values, reset helpers.
  languages mock with registerInlineCompletionItemProvider and registration tracking.
  window mock with output channel and information message tracking.
  env and version constants for logging command tests.
```

```pseudo
commands.registerCommand(command, callback):
  registeredCommands.set(command, callback)
  return Disposable(delete registeredCommands[command])

commands.executeCommand("setContext", key, value):
  contextValues.set(key, value)

languages.registerInlineCompletionItemProvider(selector, provider, metadata):
  registrations.push({ selector, provider, metadata, disposed: false })
  return Disposable(mark registration disposed and remove it)
```

### Substep 7.2: Provide Test Services

**Action Directive:** Create `src/test/unit/testServices.ts` with `TestConfigurationService`, `TestLogService`, and `createTestServices()`.

**Rationale:** Tests should exercise contribution behavior without real VS Code settings or output channels. Dedicated test services keep assertions focused on internal behavior and avoid coupling tests to production service constructors.

**Technical Implementation:** Function and file purpose:

```text
src/test/unit/testServices.ts
  TestConfigurationService:
    Implements IConfigurationService with a local Map and event emitter.

  TestLogService:
    Implements ILogService by collecting messages in an array.

  createTestServices():
    Returns ExtensionServices plus direct access to configuration and log test doubles.
```

Pseudo code:

```pseudo
function createTestServices():
  configuration = new TestConfigurationService()
  log = new TestLogService()
  services = {
    context: { subscriptions: [] },
    configuration,
    log,
    commandState: new ExtensionCommandState()
  }
  return { services, configuration, log }
```

### Substep 7.3: Test Configuration Manifest Alignment

**Action Directive:** Create `src/test/unit/configurationKeys.test.ts` to ensure every typed configuration key exists in `package.json` and that the manifest does not enable proposed API declarations by default.

**Rationale:** The configuration layer has two sources that must agree: `package.json` for VS Code Settings UI and `configurationKeys.ts` for source code. This test catches missing settings as soon as a key is added.

**Technical Implementation:** Test pseudo code:

```pseudo
test "all configuration keys are declared in package.json":
  properties = packageJson.contributes.configuration.properties
  for key in allConfigurationKeys:
    expect(properties).toHaveProperty(key.fullyQualifiedId)

test "default manifest stays on stable APIs":
  expect(packageJson).not.toHaveProperty("enabledApiProposals")
```

### Substep 7.4: Test Contribution Lifecycle

**Action Directive:** Create `src/test/unit/contributionCollection.test.ts` to cover disposal, factory error handling, and activation blockers.

**Rationale:** The contribution collection is the extensibility backbone for later roadmap work. It must continue loading after one contribution fails and must dispose loaded contributions reliably.

**Technical Implementation:** Test pseudo code:

```pseudo
test "disposes disposable contributions":
  collection = new ContributionCollection([() => ({ dispose })], services)
  collection.dispose()
  expect(disposed).toBe(true)

test "logs factory errors and continues loading":
  factories = [() => throw Error("boom"), () => ({ dispose: markLoaded })]
  collection = new ContributionCollection(factories, services)
  collection.dispose()
  expect(loaded).toBe(true)
  expect(log.messages).toContain("Error while loading contribution")

test "waits for activation blockers":
  factory returns { activationBlocker: Promise.resolve().then(markFinished) }
  await collection.waitForActivationBlockers()
  expect(activationFinished).toBe(true)
```

### Substep 7.5: Test Inline Provider Registration

**Action Directive:** Create `src/test/unit/inlineCompletionProviderFeature.test.ts` to verify provider registration when enabled, disposal/re-registration on enablement changes, context-key updates, and selector creation.

**Rationale:** Provider registration is the most important visible editor behavior in this foundation. The test should prove that configuration changes affect registration without needing a real VS Code extension host.

**Technical Implementation:** Test pseudo code:

```pseudo
beforeEach:
  languages.__reset()
  commands.__reset()

test "registers provider when enabled":
  feature = new InlineCompletionProviderFeature(services)
  expect(languages.__registrations).toHaveLength(1)
  expect(commands.__contextValues.get(inlineProviderRegistered)).toBe(true)
  feature.dispose()
  expect(languages.__registrations).toHaveLength(0)

test "disposes and re-registers when enablement changes":
  feature = new InlineCompletionProviderFeature(services)
  configuration.setValue(inlineCompletionsEnabled, false)
  expect(registrations).toHaveLength(0)
  configuration.setValue(inlineCompletionsEnabled, true)
  expect(registrations).toHaveLength(1)

test "creates broad selector by default":
  expect(createDocumentSelector(["*"])).toBe("*")
  expect(createDocumentSelector([])).toBe("*")
  expect(createDocumentSelector(["typescript"])).toEqual([{ scheme: "file", language: "typescript" }])
```

## Step 8: Document, Verify, And Record Completion Landmarks

### Substep 8.1: Document The Development Workflow

**Action Directive:** Update `README.md` so a fresh developer can install dependencies, run checks, build the extension, use project-local npm tasks, and launch the Extension Development Host.

**Rationale:** The foundation is only complete if the extension can be rebuilt and run outside the original author's machine state. The README is the first operational checkpoint for later implementation work.

**Technical Implementation:** The README should include:

```text
Foundation status:
  activation, settings, commands, logging, contribution wiring, placeholder provider

Install:
  npm install

Checks:
  npm run typecheck
  npm run lint
  npm test
  npm run build

Local npm note:
  VS Code tasks call node_modules/.bin/npm or node_modules/.bin/npm.cmd.

Launch:
  Use the Run LI Autocomplete Extension launch configuration.
```

### Substep 8.2: Validate The Foundation With Local Commands

**Action Directive:** Run the local quality gates after the foundation file set is in place.

**Rationale:** TypeScript, lint, unit tests, and bundling each validate a different contract. All four should pass before backend work starts because later backend work depends on these foundations.

**Technical Implementation:** Preferred commands:

```bash
./node_modules/.bin/npm run typecheck
./node_modules/.bin/npm run lint
./node_modules/.bin/npm test
./node_modules/.bin/npm run build
```

Windows task-runner equivalent:

```cmd
.\node_modules\.bin\npm.cmd run typecheck
.\node_modules\.bin\npm.cmd run lint
.\node_modules\.bin\npm.cmd test
.\node_modules\.bin\npm.cmd run build
```

Expected results:

```text
typecheck: no TypeScript diagnostics
lint: no ESLint warnings or errors
test: configuration, contribution, and inline provider feature tests pass
build: dist/extension.js is produced from src/extension/extension/vscode-node/extension.ts
```

### Substep 8.3: Validate Extension-Host Behavior Manually

**Action Directive:** Launch the Extension Development Host and verify activation, settings visibility, command behavior, provider registration, and logging.

**Rationale:** Unit tests prove the local contracts, but the foundation also needs real VS Code integration confidence. Manual extension-host checks catch manifest, activation, and Settings UI issues that pure unit tests cannot see.

**Technical Implementation:** Manual checklist:

```text
1. Start the Run LI Autocomplete Extension launch configuration.
2. Confirm the extension activates after startup.
3. Open Settings and search for LI Autocomplete.
4. Confirm li.autocomplete.* settings are visible.
5. Run LI Autocomplete: Show Output.
6. Run LI Autocomplete: Toggle and confirm enabled setting/context behavior.
7. Open a text/code file and trigger inline completions.
8. Run LI Autocomplete: Show Last Request.
9. Confirm the output channel shows the last placeholder provider request.
10. Disable li.autocomplete.inlineCompletions.enabled and confirm provider disposal in logs or tests.
```

### Substep 8.4: Record Completion Landmarks For Later Work

**Action Directive:** Treat the following artifacts and behaviors as the final foundation landmarks that later backend and inline-completion work can rely on.

**Rationale:** The backend abstraction and real inline autocomplete should build on stable boundaries rather than revisiting foundation decisions. These landmarks make the handoff explicit.

**Technical Implementation:** Completion landmarks:

```text
Activation landmark:
  package.json -> dist/extension.js -> src/extension/extension/vscode-node/extension.ts
  -> baseActivate -> ContributionCollection.

Service landmark:
  registerServices returns ExtensionServices with context, configuration, log, and commandState.

Configuration landmark:
  configurationKeys.ts and package.json settings are aligned by tests.

Logging landmark:
  LI Autocomplete output channel is available through services.log.show().

Command landmark:
  liAutocomplete.toggle, showOutput, clearCaches, and showLastRequest are registered.

Provider landmark:
  InlineCompletionProviderFeature registers PlaceholderInlineCompletionProvider when enabled.

Proposed API landmark:
  proposedInlineCompletions.ts is the only foundation file that knows about optional provider metadata.

Testing landmark:
  VS Code APIs used by the foundation are covered by src/test/mocks/vscode.ts and unit tests.
```

## Final Checklist

- [ ] Step 1: Prepare The Workspace Skeleton
- [ ] Substep 1.1: Create The Foundation Directories
- [ ] Substep 1.2: Create The Root Project Files
- [ ] Substep 1.3: Create The Source And Test File Stubs
- [ ] Step 2: Create Extension Manifest And Local Tooling
- [ ] Substep 2.1: Create The VS Code Extension Manifest
- [ ] Substep 2.2: Add TypeScript, Bundling, Lint, And Test Configuration
- [ ] Substep 2.3: Configure VS Code Development Tasks
- [ ] Substep 2.4: Add Packaging And Project Hygiene Files
- [ ] Step 3: Implement Activation, Services, And Contributions
- [ ] Substep 3.1: Implement The Node Extension Entrypoint
- [ ] Substep 3.2: Implement Shared Activation And Deactivation
- [ ] Substep 3.3: Implement Service Registration
- [ ] Substep 3.4: Implement Contribution Registration
- [ ] Step 4: Implement Platform Configuration And Logging
- [ ] Substep 4.1: Create Typed Configuration Keys
- [ ] Substep 4.2: Create And Implement The Configuration Service
- [ ] Substep 4.3: Create The Logging Abstraction
- [ ] Substep 4.4: Implement The VS Code Output Channel Target
- [ ] Substep 4.5: Create The Service Bundle And Command State
- [ ] Step 5: Implement Commands, Context Keys, And Debug Surface
- [ ] Substep 5.1: Create Context Keys
- [ ] Substep 5.2: Implement Foundation Commands
- [ ] Substep 5.3: Implement Logging Commands
- [ ] Step 6: Implement The Inline Completion Provider Boundary
- [ ] Substep 6.1: Add The Proposed Metadata Adapter
- [ ] Substep 6.2: Implement The Placeholder Inline Completion Provider
- [ ] Substep 6.3: Implement The Provider Registration Feature
- [ ] Step 7: Add Unit Test Infrastructure And Test Coverage
- [ ] Substep 7.1: Mock The VS Code API For Unit Tests
- [ ] Substep 7.2: Provide Test Services
- [ ] Substep 7.3: Test Configuration Manifest Alignment
- [ ] Substep 7.4: Test Contribution Lifecycle
- [ ] Substep 7.5: Test Inline Provider Registration
- [ ] Step 8: Document, Verify, And Record Completion Landmarks
- [ ] Substep 8.1: Document The Development Workflow
- [ ] Substep 8.2: Validate The Foundation With Local Commands
- [ ] Substep 8.3: Validate Extension-Host Behavior Manually
- [ ] Substep 8.4: Record Completion Landmarks For Later Work