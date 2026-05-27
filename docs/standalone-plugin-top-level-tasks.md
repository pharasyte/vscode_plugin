# Standalone Autocomplete Plugin Top-Level Tasks

Date: May 27, 2026

This document outlines the major workstreams for creating a standalone VS Code extension inspired by the autocomplete, correction, and next-edit behavior reviewed in the Microsoft/GitHub Copilot source. The long-term target is the full Copilot-style autocomplete feature set, delivered in phases. It intentionally stays at the task and milestone level.

## 1. Define Product Boundary

The product boundary is set around full Copilot-style autocomplete parity where practical, with implementation broken into milestones so the extension becomes usable before every advanced feature is complete.

Chosen direction:

- Target the full feature set: classic inline ghost text, diagnostic correction suggestions, Next Edit Suggestions, arbitration between suggestion sources, user controls, and later Copilot-like polish.
- Target stable VS Code APIs by default, but when the Copilot extension relies on proposed API behavior for a core experience, prefer following that direction and isolate proposed API usage behind adapters and fallbacks.
- Match Copilot's broad language coverage model rather than limiting the extension to a short language list. Keep language enablement configurable.
- Use an OpenAI-compatible API as the primary backend contract so local model servers such as llama.cpp can be supported.
- Build personal-first, but keep packaging, licensing, settings, and documentation clean enough that future distribution is not blocked.

Deliverables:

- Phased full-feature scope statement.
- Stable/proposed VS Code API policy.
- Broad language coverage policy with per-language enablement controls.
- OpenAI-compatible backend policy, including local-model support.
- Initial privacy, packaging, and distribution-readiness statement.

## 2. Set Up Extension Foundation

Create the VS Code extension shell and project structure.

Major tasks:

- Create a TypeScript VS Code extension project.
- Add extension manifest contributions for settings, commands, and activation.
- Add a provider registration layer for inline completion providers.
- Add a configuration service for enablement, backend choice, model options, debounce, and logging.
- Add a small logging/debug output channel.
- Add build, lint, and test scripts.

Deliverables:

- Extension activates in VS Code.
- Settings appear in the Settings UI.
- A minimal inline completion provider can be registered and disposed.
- Local build and test commands are documented.

## 3. Build The Backend Abstraction

Keep model access separate from editor logic so the plugin can support multiple providers.

Major tasks:

- Define a backend interface for autocomplete requests.
- Define request and response objects that are not tied to one vendor.
- Add cancellation and timeout support.
- Support at least one backend for development.
- Add clear error reporting for authentication, rate limits, malformed responses, and network failures.
- Add privacy controls for what source text is sent.

Backend options:

- OpenAI-compatible endpoint as the primary supported contract.
- Local model server through an OpenAI-compatible API, including llama.cpp.
- Custom internal service through an adapter if needed later.
- Mock deterministic backend for tests.

Deliverables:

- Backend interface centered on OpenAI-compatible request and response shapes.
- One working OpenAI-compatible backend implementation.
- Mock backend for tests and demos.
- User-facing settings for endpoint URL, model, API key source, request timeout, and local-model mode.

## 4. Implement Classic Inline Autocomplete

Build the first visible feature: ghost-text code continuation at the cursor.

Major tasks:

- Register a VS Code `InlineCompletionItemProvider`.
- Collect document, cursor, language, prefix, suffix, and workspace metadata.
- Create a prompt/request for code continuation.
- Convert backend responses into `InlineCompletionItem` values.
- Handle cancellation, stale responses, and document changes.
- Add acceptance, rejection, partial acceptance, and end-of-life tracking where the API allows it.
- Add basic cache or debounce behavior so typing does not create excessive requests.

Deliverables:

- Ghost-text completions appear while typing.
- Completions can be accepted with normal VS Code inline completion commands.
- Suggestions are cancelled when the document state changes incompatibly.
- Local logs show request lifecycle and latency.

## 5. Add Prompt And Context Policy

Make prompt construction explicit and configurable.

Major tasks:

- Define how much prefix and suffix to include.
- Add token or character budgets.
- Decide whether to include nearby files, open editors, diagnostics, or recent edits.
- Add ignore rules for files and workspaces.
- Add redaction or exclusion rules for secrets and sensitive paths.
- Add language-specific prompt shaping only where it is clearly needed.

Deliverables:

- Prompt builder module.
- Context budget policy.
- Ignore/exclusion settings.
- Tests for prompt size and selected context.

## 6. Implement Diagnostic Correction Suggestions

Add the correction behavior as a separate milestone after basic ghost text works.

Major tasks:

- Observe active editor diagnostics.
- Filter diagnostics by language, severity, proximity, and recency.
- Retrieve or generate correction candidates.
- Convert correction candidates into inline edit suggestions.
- Avoid suggestions that would undo recent user edits.
- Track accepted and rejected correction suggestions.
- Provide settings to enable or disable correction suggestions independently.

Candidate sources:

- VS Code code actions through `vscode.executeCodeActionProvider`.
- Language-specific fix providers.
- Backend-generated repair suggestions.

Deliverables:

- Inline correction suggestions appear near relevant diagnostics.
- Suggestions do not repeatedly reappear after rejection.
- Correction settings are separate from autocomplete settings.
- Tests cover stale diagnostics and invalidated fixes.

## 7. Add Next Edit Suggestions

Add NES only after autocomplete and correction suggestions are stable.

Major tasks:

- Track recent document edits and selections.
- Define a next-edit request format.
- Prompt the backend with current file state and recent edit history.
- Convert model output into edit ranges and replacement text.
- Filter low-value or risky edits.
- Avoid suggestions that undo recent user changes.
- Add simple cache and rejection suppression.
- Add a trigger strategy for document changes, cursor movement, and editor switches.

Deliverables:

- Next-edit suggestions appear after recent edits.
- Suggestions can target an edit range rather than only cursor continuation.
- Rejected suggestions are not immediately repeated.
- Logs distinguish autocomplete, correction, and next-edit requests.

## 8. Decide Arbitration Rules

Once multiple suggestion sources exist, decide which source wins when they overlap.

Major tasks:

- Define source priorities for normal typing, diagnostic fixes, and recent-edit situations.
- Prefer classic autocomplete at end-of-line unless a correction or next edit is clearly better.
- Prefer corrections near active diagnostics.
- Prefer NES after recent edits or selection-triggered requests.
- Add timeouts so slow sources do not block fast suggestions.
- Track why a source won or lost in debug logs.

Deliverables:

- One provider path returns at most one coherent suggestion list to VS Code.
- User sees predictable behavior when multiple sources could respond.
- Logs explain source selection decisions.

## 9. Add User Controls And Commands

Expose the feature in a way users can understand and tune.

Major tasks:

- Add enable/disable settings for autocomplete, corrections, and NES.
- Add settings for backend, model, debounce, context size, and eagerness.
- Add commands to toggle the extension and clear caches.
- Add a diagnostic/debug command to show the last request summary.
- Add status-bar or output-channel feedback only if needed.

Deliverables:

- Settings are documented and discoverable.
- Commands are registered and named consistently.
- Users can diagnose why suggestions are not appearing.

## 10. Add Testing And Quality Gates

Keep the implementation verifiable as provider behavior becomes more complex.

Major tasks:

- Unit test prompt construction.
- Unit test response parsing.
- Unit test diagnostic filtering.
- Unit test cache and rejection behavior.
- Add provider-level tests with mocked VS Code documents.
- Add extension-host tests for basic inline completion registration.
- Add manual test scenarios for supported languages.

Deliverables:

- Automated tests run locally.
- Mock backend makes tests deterministic.
- Manual verification checklist exists for release builds.

## 11. Handle Packaging, Licensing, And Attribution

Prepare the extension for distribution or long-term local use.

Major tasks:

- Review copied source for license obligations.
- Preserve MIT attribution when using source from the reference repo.
- Avoid copying minified production bundle code.
- Document third-party dependencies.
- Define extension name, publisher, icon, and README.
- Package the extension as a `.vsix`.

Deliverables:

- License and notices are present.
- README describes setup, settings, and backend configuration.
- `.vsix` package can be installed in a clean VS Code profile.

## 12. Iterate Toward Copilot-Like Polish

After the core features work, add higher-fidelity behavior selectively.

Possible later tasks:

- Speculative next request after acceptance.
- Better cache rebasing after small edits.
- Multi-choice cycling.
- Cross-file edit suggestions.
- Cursor-jump predictions.
- Notebook support.
- Rich inline edit menus through proposed APIs.
- Per-language prompt tuning.
- Model picker and provider option UI.
- Privacy-preserving telemetry or local analytics.

Deliverables:

- Prioritized backlog.
- Performance and latency targets.
- Explicit decisions about proposed API adoption.

## Suggested Milestone Order

1. Extension skeleton and settings.
2. Backend abstraction and mock backend.
3. Classic inline autocomplete MVP.
4. Prompt/context policy and privacy controls.
5. Diagnostic correction suggestions.
6. Basic arbitration across autocomplete and corrections.
7. Next Edit Suggestions.
8. Packaging and release hardening.
9. Higher-fidelity Copilot-like behavior.

This order keeps the first visible feature small while preserving a path to the full Copilot-style behavior documented in the source review.