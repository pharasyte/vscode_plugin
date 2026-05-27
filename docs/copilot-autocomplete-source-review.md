# GitHub Copilot Autocomplete Source Review

Date: May 27, 2026

This review summarizes how the current Microsoft/GitHub Copilot VS Code codebase implements inline autocomplete, Next Edit Suggestions (NES), and the correction-style suggestions that appear as possible fixes. It is intended to guide a standalone VS Code extension that reimplements the feature set without depending on the installed production bundle.

## Scope And Source Availability

The readable source reviewed here is the reference checkout at [../.dev/reference/vscode-copilot-chat](../.dev/reference/vscode-copilot-chat). That repository is the public `microsoft/vscode-copilot-chat` codebase and includes the consolidated Copilot Chat, inline completions, and inline edits implementation.

The installed VS Code bundle was also checked at `c:/Users/antix/AppData/Local/Programs/Microsoft VS Code/f6cfa2ea24/resources/app/extensions/copilot`. That bundle is production-built, minified JavaScript with no `.js.map` files in `dist/`. It confirms the extension/package shape and versioning, but it is not a practical source for copying implementation. For a standalone extension, use the readable repository source as the implementation reference and preserve the MIT license obligations from [../.dev/reference/vscode-copilot-chat/LICENSE.txt](../.dev/reference/vscode-copilot-chat/LICENSE.txt) if code is copied.

A second boundary matters: the source calls GitHub Copilot services, uses Copilot authentication, and depends on some VS Code proposed APIs. A standalone plugin should not assume it can use GitHub's Copilot endpoints unless the project has explicit authorization and a compatible authentication path. The implementation should abstract the backend so it can use a local model, an OpenAI-compatible endpoint, or another provider.

## High-Level Architecture

The codebase contains three related inline suggestion systems:

- Classic ghost-text completions: predicts code continuation at the cursor.
- Next Edit Suggestions (NES): predicts the next edit the developer is likely to make after recent changes.
- Diagnostic corrections: converts diagnostics and code-action-like fixes into NES-style inline edit suggestions.

All three are ultimately surfaced through VS Code's inline completion provider API. The central unification layer is [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/jointInlineCompletionProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/jointInlineCompletionProvider.ts). That file creates a `JointCompletionsProvider` which can delegate to:

- `CopilotInlineCompletionItemProvider` for classic completions.
- `InlineCompletionProviderImpl` for NES and diagnostic suggestions.

The joint provider decides which result should be returned to VS Code for a given inline completion request. In current Copilot, classic completions and NES are not separate UI systems bolted onto the editor. They are competing sources of `InlineCompletionItem` data, with source-specific lifecycle callbacks for shown, accepted, rejected, ignored, and list disposal.

## VS Code API Surface

The key API shape is documented in [../.dev/reference/vscode-copilot-chat/src/extension/vscode.proposed.inlineCompletionsAdditions.d.ts](../.dev/reference/vscode-copilot-chat/src/extension/vscode.proposed.inlineCompletionsAdditions.d.ts). Copilot uses additions beyond the stable inline completion basics:

- `languages.registerInlineCompletionItemProvider(selector, provider, metadata)` with metadata such as `groupId`, `excludes`, `yieldTo`, `debounceDelayMs`, and `displayName`.
- `InlineCompletionItem.isInlineEdit` to tell VS Code the item is an edit suggestion rather than simple ghost text.
- `InlineCompletionItem.showRange` to define where the cursor can be for an inline edit to show.
- `InlineCompletionItem.showInlineEditMenu` to control the inline edit menu.
- `InlineCompletionItem.uri` for suggestions targeting a different document.
- `InlineCompletionItem.displayLocation` with `InlineCompletionDisplayLocationKind.Code` or `Label`.
- `InlineCompletionItem.action` for menu/gutter actions such as learn more.
- `InlineCompletionItem.warning`, `supportsRename`, and `jumpToPosition` for richer inline edit behavior.
- Provider lifecycle callbacks: `handleDidShowCompletionItem`, `handleDidPartiallyAcceptCompletionItem`, `handleEndOfLifetime`, and `handleListEndOfLifetime`.
- Provider-level model and option surfaces: `modelInfo`, `setCurrentModelId`, `providerOptions`, and `setProviderOptionValue`.

A standalone extension must decide whether to target only stable VS Code APIs or require proposed API access. The closest Copilot-like UX for off-cursor edits, inline edit menus, labels, model picker, and eagerness controls relies on the proposed additions.

## Registration And Activation

The primary registration path is `JointCompletionsProviderContribution` in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/jointInlineCompletionProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/jointInlineCompletionProvider.ts). It observes configuration and authentication state, creates whichever providers are enabled, and registers a single inline completion provider against `'*'`.

When the joint provider is enabled, the registration metadata uses:

- `groupId: 'nes'`
- `debounceDelayMs: 0`
- `displayName` from the NES provider when available
- `excludes` from internal settings, with special handling for model unification and `github.copilot`

When the joint provider is not enabled, classic completions and NES are registered separately:

- [../.dev/reference/vscode-copilot-chat/src/extension/completions/vscode-node/completionsCoreContribution.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions/vscode-node/completionsCoreContribution.ts) registers the classic `CopilotInlineCompletionItemProvider` with `groupId: 'completions'` and `excludes: ['github.copilot']`.
- [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineEditProviderFeature.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineEditProviderFeature.ts) registers the NES provider independently.

Provider creation is lazy. [../.dev/reference/vscode-copilot-chat/src/extension/completions/vscode-node/copilotInlineCompletionItemProviderService.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions/vscode-node/copilotInlineCompletionItemProviderService.ts) creates a completions-core instantiation context, runs `setup`, and then creates `CopilotInlineCompletionItemProvider` only when the provider is needed.

The extension manifest in [../.dev/reference/vscode-copilot-chat/package.json](../.dev/reference/vscode-copilot-chat/package.json) declares the proposed API `inlineCompletionsAdditions`. It also exposes key settings:

- `github.copilot.enable`
- `github.copilot.nextEditSuggestions.enabled`
- `github.copilot.nextEditSuggestions.fixes`
- `github.copilot.nextEditSuggestions.extendedRange`
- `github.copilot.nextEditSuggestions.allowWhitespaceOnlyChanges`
- `github.copilot.nextEditSuggestions.preferredModel`
- `github.copilot.nextEditSuggestions.eagerness`
- `github.copilot.chat.completionsFetcher`
- `github.copilot.chat.nesFetcher`

The TypeScript setting constants live in [../.dev/reference/vscode-copilot-chat/src/platform/configuration/common/configurationService.ts](../.dev/reference/vscode-copilot-chat/src/platform/configuration/common/configurationService.ts).

## Classic Ghost-Text Autocomplete

Classic autocomplete starts at [../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/extension/src/vscodeInlineCompletionItemProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/extension/src/vscodeInlineCompletionItemProvider.ts). `CopilotInlineCompletionItemProvider` implements VS Code's `InlineCompletionItemProvider`.

The high-level flow is:

1. VS Code calls `provideInlineCompletionItems(document, position, context, token)`.
2. The provider checks whether automatic completions are enabled for the document and whether the extension status allows suggestions.
3. It creates a `GhostTextLogContext` and a shared `NextEditProviderTelemetryBuilder` used as the telemetry wrapper for both completion and unified-provider scenarios.
4. It normalizes `selectedCompletionInfo`. If configured not to respect selected completion info, it clears it so Copilot is not forced to match a poor suggestion from the suggest widget.
5. It calls `GhostTextProvider.provideInlineCompletionItems`.

`GhostTextProvider` in [../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/extension/src/ghostText/ghostTextProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/extension/src/ghostText/ghostTextProvider.ts) is a thin adapter between VS Code and completions-core:

1. It wraps the VS Code `TextDocument` in the completions-core text document abstraction.
2. It calls `GhostText.getInlineCompletions`.
3. It maps each `CopilotCompletion` into a VS Code `InlineCompletionItem` with `insertText`, `range`, `copilotCompletion`, `opportunityId`, `correlationId`, and `telemetryBuilder`.
4. It forwards lifecycle events to completions-core handlers: shown, partially accepted, accepted, rejected, and ignored.

The main completion orchestration is `GhostText` in [../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/inlineCompletion.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/inlineCompletion.ts). It creates a completion state from the document and cursor, optionally folds selected completion info into the state, invokes `getGhostText`, and then converts successful ghost-text results into `CopilotCompletion` objects. After producing a result, it also prepares a speculative request based on the document state that would exist if the user accepted the first completion.

The deepest classic completion flow is in [../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/ghostText/ghostText.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/ghostText/ghostText.ts):

1. `GhostTextComputer.getGhostText` creates a request id, refreshes experiment assignments, initializes tokenizers, schedules context providers, notifies completion listeners, and enters `getGhostTextWithoutAbortHandling`.
2. The request is abandoned early if another request superseded it, if the cursor is not a valid inline suggestion position, if content exclusion applies, if the context is too short, or if prompt construction fails.
3. Prompt extraction builds a prompt with prefix, suffix, context providers, similar files, recent edits, diagnostics, and language-specific behavior.
4. `getGhostTextStrategy` chooses block mode, whether to request multiline output, stop sequences, and max tokens.
5. The provider first tries local sources: typing-as-suggested state and the completions cache.
6. If no local result is usable, it waits briefly for compatible async completions already in flight.
7. If still unresolved, it sends a network request through `CompletionsFromNetwork`.
8. Returned choices are post-processed in document context, deduplicated, optionally delayed for UX timing, adjusted for leading whitespace, and recorded as current ghost text.

Network fetching is handled by [../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/ghostText/completionsFromNetwork.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/ghostText/completionsFromNetwork.ts). For automatic completions, it normally requests one choice. For cycling/manual requests, it requests multiple choices. It sets model and request metadata, stop behavior, max tokens, temperature, language, indentation, prompt token counts, suffix token counts, and Copilot UI kind. It streams choices, post-processes them, and appends successful choices to the completions cache.

The low-level fetch abstraction is [../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/networking.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/networking.ts). In the reference code, this is tied into Copilot's network services and headers. A standalone implementation should replace this with an endpoint abstraction owned by the new extension.

## Next Edit Suggestions

NES starts at [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineCompletionProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineCompletionProvider.ts). `InlineCompletionProviderImpl` is the VS Code provider for inline edits.

The provider flow is:

1. VS Code calls `provideInlineCompletionItems`.
2. The provider wraps the request in request logging.
3. It ignores requests while expected-edit capture mode is active.
4. It checks `github.copilot.enable`, `github.copilot.nextEditSuggestions.enabled`, unification settings, and suggest-widget suppression settings.
5. It resolves the `TextDocument` to the observable workspace model.
6. It creates `InlineEditRequestLogContext` and `NextEditProviderTelemetryBuilder`.
7. It races LLM NES against diagnostics NES using `raceAndAll`.
8. It selects the first viable suggestion, with extra waiting for diagnostics when the LLM returns no edit.
9. It converts the chosen result into a `NesCompletionItem` and `NesCompletionList`.

`InlineEditModel` in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineEditModel.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineEditModel.ts) wires the NES model together. It creates:

- The stateless next edit predictor, normally `XtabProvider`.
- `NextEditProvider`, the stateful orchestrator.
- `NesXtabHistoryTracker` for edit history.
- `InlineEditTriggerer` for selection and document-change triggers.
- Optional diagnostics provider support.
- A debug recorder used by telemetry and expected-edit capture.

`InlineEditTriggerer` in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineEditTriggerer.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/inlineEditTriggerer.ts) listens to text document changes and selection changes. It avoids undo/redo changes, ignores output documents, tracks recently changed documents, applies cooldowns, and fires `onDidChange` with a `NesChangeHint`. It can trigger on cursor moves after recent edits and, when configured, on active editor changes after recent NES activity.

## Stateful NES Orchestration

`NextEditProvider` in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/node/nextEditProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/node/nextEditProvider.ts) is the stateful core. It wraps the stateless LLM provider and adds cache, request reuse, rebase, rejection handling, streaming, and speculative requests.

For each request, `NextEditProvider.getNextEdit`:

1. Records trigger time and request metadata.
2. Looks up the active observable document and selection.
3. Reads NES configuration such as async completions, eager backup requests, and edit-window reuse checks.
4. Checks `NextEditCache` for a matching edit or a no-suggestions entry.
5. Suppresses edits previously rejected by the user.
6. Reuses pending requests when the document state and cursor are compatible.
7. Reuses speculative requests if they were created for the post-acceptance document state now visible.
8. Rebases cached or pending edits when the document changed but the suggestion may still apply.
9. Creates a new `StatelessNextEditRequest` if no reusable request exists.

When it creates a new request, it builds a list of `StatelessNextEditDocument` values from the history context. Each document includes pre-edit lines, recent edits, document-before-edits, document-after-edits, language id, workspace root, and last selection. It then calls the stateless provider's `provideNextEdit` async generator.

The stateless provider can stream multiple line replacements. `NextEditProvider` processes the first edit synchronously so the UI can show it quickly, then keeps processing subsequent streamed edits in the background to populate the cache. It stores the kth next edit in `NextEditCache`, records no-suggestions windows when no edit is returned, and handles completion of the stream.

Lifecycle behavior is important:

- On shown, it can schedule a speculative request for the post-acceptance document state.
- On acceptance, it runs Snippy post-insertion handling, records the outcome, and may expand the edit window for the next request.
- On rejection, it cancels speculative requests and records the rejected edit if it was visible long enough to be a deliberate rejection.
- On ignored, it cancels speculative work when the shown suggestion was dismissed without being superseded.

A standalone plugin can start with a much simpler stateful provider: one active request per document, a small result cache, explicit cancellation, and rejection suppression. Full rebase and speculative streaming can come later.

## Stateless LLM NES Provider

The default stateless provider is `XtabProvider` in [../.dev/reference/vscode-copilot-chat/src/extension/xtab/node/xtabProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/xtab/node/xtabProvider.ts). It is responsible for converting workspace/editor state into an LLM request and converting model output into streamed line replacements.

The key steps are:

1. Abort if there is no edit history. NES is intended to continue a recent editing trajectory.
2. Create a `DelaySession` from recent user interaction state.
3. Determine model and prompt configuration from the model service and settings.
4. Resolve the endpoint, usually through `createProxyXtabEndpoint`, or through an overridden URL/API key for internal development.
5. Determine the current document, cursor, edit window, and area around the edit window.
6. Enforce token limits for the current file and edit window.
7. Build language context through `ILanguageContextProviderService` when enabled.
8. Gather lint errors, recent edit history, similar files, and terminal output for telemetry/context.
9. Build the prompt using `PromptPieces` and `getUserPrompt`.
10. Debounce based on cursor position, user eagerness/aggressiveness, and interaction history.
11. Call the model endpoint with streaming enabled.
12. Parse the model response according to the configured response format.
13. Diff the streamed response against the edit window and emit `LineReplacement` values.
14. Filter edits that are probably low value or harmful.
15. If no edit appears, optionally predict a next cursor position or cross-file jump and retry from there.

Prompt construction is centralized in [../.dev/reference/vscode-copilot-chat/src/extension/xtab/common/promptCrafting.ts](../.dev/reference/vscode-copilot-chat/src/extension/xtab/common/promptCrafting.ts). The prompt can contain:

- `recent_files`: related snippets and recently viewed code.
- `current_file`: current file content, optionally line-numbered and cursor-tagged.
- `area_around_code_to_edit`: a tagged area around the edit window.
- `edit_history`: recent diffs from workspace edit history.
- `lint_errors`: formatted diagnostics when prompt options request them.
- Related language-context traits.
- A postscript that tells the model which response format to use.

Response formats include full edit-window replacement, edit intent plus edit window, custom diff patch, XML-style unified responses, and code blocks. The provider uses `ResponseProcessor.diff` and sometimes the diff service to convert replacement windows into one or more single-line replacements. It then filters with behaviors such as import-change suppression, empty/whitespace edit suppression, undo-insertion filtering, and substring filtering.

## Joint Provider Arbitration

When both classic completions and NES are available, `JointCompletionsProvider` arbitrates in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/jointInlineCompletionProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/jointInlineCompletionProvider.ts).

There are two strategies:

- `CursorEndOfLine`: use classic completions when the cursor is at the end of the line; use NES elsewhere.
- `Regular`: request completions and NES with a more nuanced race.

The regular strategy defaults toward classic completions unless there was a prior NES suggestion that was actually shown. In the ordinary case, it asks both providers and returns classic completions if they produce a meaningful edit. If completions are empty or no-op, it returns NES. If a prior NES suggestion was shown, it gives NES a short cache window to return a suggestion that agrees with the document state created by applying the last shown NES. If the fast NES result agrees, NES wins. If NES is slow or disagrees, classic completions can win.

Selection-change-triggered NES requests skip classic completions. This matters because NES can be triggered by `InlineEditTriggerer.onDidChange`, and those requests are intended to refresh next-edit suggestions rather than produce regular ghost text.

The joint provider also propagates lifecycle calls by tagging returned items with `source: 'completions'` or `source: 'inlineEdits'`. It forwards shown, partial accept, item end-of-life, and list end-of-life events back to the correct provider. When one provider wins, the losing provider receives disposal/end-of-life information such as token cancellation, lost race, or not taken.

This arbitration is worth simplifying in a standalone plugin. A reasonable first version is one provider that returns either classic autocomplete or next edit suggestions based on request context. The Copilot race logic can be reintroduced after the two underlying engines are stable.

## Possible Corrections And Diagnostic Fixes

The correction-style feature is implemented as diagnostic-based NES, not as a separate spellchecker UI. The top-level adapter is [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/features/diagnosticsInlineEditProvider.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/features/diagnosticsInlineEditProvider.ts).

`DiagnosticsNextEditProvider` implements the same `INextEditProvider` shape as LLM NES, but it does not support direct `getNextEdit`. Instead, `InlineCompletionProviderImpl` calls `runUntilNextEdit`. That method waits briefly, checks whether a diagnostic edit is already available, then waits for the diagnostics processor to publish a usable state.

The actual diagnostic state machine is in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/features/diagnosticsCompletionProcessor.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/features/diagnosticsCompletionProcessor.ts). It:

1. Tracks active editor, active document, diagnostics changes, selection changes, and document edits.
2. Keeps a `DiagnosticsCollection` and updates diagnostic ranges across text edits.
3. Filters diagnostics by provider support.
4. Filters diagnostics that were recently accepted.
5. Requires a recent user edit near the diagnostic.
6. Sorts diagnostics by distance to the cursor.
7. Runs diagnostic completion providers through a throttled async worker.
8. Validates the current completion item before it is exposed.

The default providers include:

- `ImportDiagnosticCompletionProvider`, for missing import and related import-style fixes.
- `AsyncDiagnosticCompletionProvider`, for async-related fixes in supported languages.
- `AnyDiagnosticCompletionProvider`, optional/internal exploratory support for broader diagnostics.

`DiagnosticCompletionItem` in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/features/diagnosticsBasedCompletions/diagnosticsCompletions.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/features/diagnosticsBasedCompletions/diagnosticsCompletions.ts) is itself shaped like a VS Code inline completion item. It has `isInlineEdit = true`, `showInlineEditMenu = true`, a range, insert text, optional display location, and conversion helpers to offset/text/line edits.

Diagnostic corrections are guarded heavily. A diagnostic suggestion is dropped if:

- The diagnostic is no longer valid.
- The same edit was recently rejected.
- The edit would undo a recent user edit.
- The diagnostic was recently accepted.
- The user recently fixed the relevant range without NES.
- The provider says the completion is no longer valid.
- The item targets the wrong document.

For a standalone plugin, diagnostic corrections are a good second milestone after regular ghost text. They can initially be built from VS Code diagnostics plus `vscode.executeCodeActionProvider`, then refined with provider-specific correction generators.

## UI Behavior

Classic completions return ordinary inline completion items. VS Code displays them as ghost text at the cursor. The item contains `insertText` and a `range`, with completion-specific metadata stored for lifecycle and telemetry.

NES can return richer items:

- Inline edit in the active document.
- Inline-style completion when the edit can be represented as simple continuation text near the cursor.
- Cross-file or other-document edit with `uri`.
- Jump-only item using `jumpToPosition`.
- Label display for notebook or off-editor suggestions.
- `displayLocation` to show the suggestion somewhere other than the inserted range.
- `action` for learn-more or menu behavior.
- `supportsRename` for TypeScript rename-style suggestions.

`InlineCompletionProviderImpl` sets `isInlineEdit` based on whether the result can be shown as a regular inline completion. It sets `showInlineEditMenu` unless unification and inline-completion display make that inappropriate. It also returns command lists from the debug component when internal/debug UI is available.

The user-facing `Eagerness` control is represented through provider options. `InlineCompletionProviderImpl` exposes a provider option with values `auto`, `low`, `medium`, and `high`, and writes changes to the corresponding configuration setting.

## Telemetry, Logging, And Feedback

The production implementation is telemetry-heavy. Important pieces include:

- `NextEditProviderTelemetryBuilder` in [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/node/nextEditProviderTelemetry.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/node/nextEditProviderTelemetry.ts).
- `LlmNESTelemetryBuilder` for LLM NES details.
- `DiagnosticsTelemetryBuilder` for diagnostics NES details.
- `GhostTextLogContext` for classic completion request logs.
- `InlineEditRequestLogContext` for NES request logs.
- `InlineEditLogger` for live and completed request logs.
- Request logging through `IRequestLogger` and `CapturingToken`.
- Edit survival tracking after accepted NES suggestions.
- Rejection collection and expected edit capture for NES feedback.

A standalone extension should not try to clone all telemetry first. It should keep local debug logs and minimal counters: request issued, returned, shown, accepted, rejected, ignored, cancelled, error, and latency. More detailed telemetry can be added only after privacy and product requirements are clear.

## Testing Surface

Relevant source tests and harnesses include:

- [../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/test/inlineCompletion.test.ts](../.dev/reference/vscode-copilot-chat/src/extension/completions-core/vscode-node/lib/src/test/inlineCompletion.test.ts)
- [../.dev/reference/vscode-copilot-chat/src/extension/xtab/test/node/xtabProvider.spec.ts](../.dev/reference/vscode-copilot-chat/src/extension/xtab/test/node/xtabProvider.spec.ts)
- [../.dev/reference/vscode-copilot-chat/src/extension/xtab/test/common/inlineSuggestion.spec.ts](../.dev/reference/vscode-copilot-chat/src/extension/xtab/test/common/inlineSuggestion.spec.ts)
- [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/test/vscode-node/inlineEditTriggerer.spec.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/test/vscode-node/inlineEditTriggerer.spec.ts)
- [../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/components/test/nesFeedbackSubmitter.spec.ts](../.dev/reference/vscode-copilot-chat/src/extension/inlineEdits/vscode-node/components/test/nesFeedbackSubmitter.spec.ts)
- [../.dev/reference/vscode-copilot-chat/src/lib/vscode-node/test/nesProvider.spec.ts](../.dev/reference/vscode-copilot-chat/src/lib/vscode-node/test/nesProvider.spec.ts)
- [../.dev/reference/vscode-copilot-chat/test/simulation/inlineEdit/inlineEditTester.ts](../.dev/reference/vscode-copilot-chat/test/simulation/inlineEdit/inlineEditTester.ts)

For a standalone extension, tests should focus on the provider contract and transformation logic before attempting full end-to-end model quality testing.

## Standalone Reimplementation Implications

The safest reimplementation path is not a one-for-one copy of the entire Copilot subsystem. The code is highly integrated with Copilot authentication, experiments, telemetry, debug recorders, proposed VS Code APIs, workspace observables, and service injection. A practical standalone plugin should extract the architectural shape and port only the parts needed for an MVP.

Recommended reusable concepts:

- A single VS Code inline completion provider boundary.
- A clean separation between editor adapter, provider orchestration, prompt building, backend client, response parsing, and lifecycle tracking.
- Document snapshots and explicit edit ranges.
- Cancellation-aware request handling.
- Small local cache for completions and next edits.
- Diagnostic correction provider that converts diagnostics/code actions into inline edit items.
- Settings for enablement, debounce, provider choice, and eagerness.

Parts to defer or replace:

- Copilot service authentication and request headers.
- GitHub-specific telemetry.
- Internal experiment framework.
- Full speculative request cache.
- Full edit rebasing system.
- Expected edit capture and internal feedback submitter.
- Notebook-specific alternate NES format.
- Cross-file cursor prediction, unless the chosen backend can support it reliably.
- Proposed API-only UI features, if targeting stable VS Code.

## Suggested MVP Shape

A standalone MVP can be much smaller:

1. Register one `InlineCompletionItemProvider` for configured languages.
2. On ordinary typing, build a prefix/suffix prompt and request a code continuation from a configurable backend.
3. Convert the backend result into `InlineCompletionItem` ghost text.
4. Track shown, accepted, rejected, ignored, and cancelled locally.
5. Add a diagnostic correction provider using VS Code diagnostics and code actions.
6. Add NES only after document edit history and edit parsing are solid.
7. Add a simple arbitration rule: if the cursor is at end of line, prefer classic autocomplete; after recent edits or selection changes, try correction/NES.
8. Add richer proposed-API display behavior only when the target VS Code channel supports it.

That path preserves the observed Copilot design without inheriting the full complexity of the production implementation.