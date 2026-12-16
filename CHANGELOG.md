# Changelog

## 1.1.2 — Reasoning effort loading/error states

- The default reasoning effort row in Settings now shows the model catalog's loading state while it is `idle`/`loading`, and the load-failure message on `error`, instead of briefly claiming the model has no effort levels. The “no selectable effort” note appears only for a ready catalog where the model was found without effort options.

## 1.1.1 — Default reasoning effort in Settings

### Added

- **Default advisor reasoning effort in plugin settings.** Settings → Advisor now shows a “Default reasoning effort” row next to the default advisor model, with one selectable option per effort declared by the chosen model's catalog entry (for example low / medium / high). Clicking an option saves `defaultAdvisor.reasoningEffort`; new sessions and sessions without their own advisor override use it. When the default follows the main model, the row shows “Follows the main model” and inherits its effort; models without selectable effort levels show a clear note.

### Verification

- Typecheck and build pass; 46 deterministic tests pass. The settings control is built into `lib/client.js`; live browser confirmation requires restarting DSH.

## 1.1.0 — Prompt presets & Timeline-aware reviews

### Added

- **Prompt presets.** Edit reviewer-facing prompts (on-demand, regular, pre-delivery system prompts; review notes) and main-model-facing prompts (advisor tool description and guidance, advice preambles, no-concerns message). Save multiple named versions; create, rename, save, save-as, update, reset and delete; choose a default preset; switch presets per session from the model-menu Advisor popup. Deleting a preset clears stale default/session references. Settings / Advisor popup are localized in English and Simplified Chinese; README quickstarts in Traditional Chinese and Japanese.
- **DSH Timeline adaptation.** When Timeline is active, the advisor receives a bounded, read-only snapshot of the active task tree (status counts, tasks, priority, done ratio, blocked notes). Task text is escaped and treated as untrusted data; the reviewer is asked to flag tasks marked done without evidence and stalled, blocked or P0 tasks. Missing Timeline silently falls back. Tool-mode guidance reminds the main model to keep its task tree current when Timeline is available.
- Public docs: [docs/prompt-presets.md](docs/prompt-presets.md), [docs/timeline-integration.md](docs/timeline-integration.md).

### Changed

- Default advisor for new sessions: explicit fixed model or follow-main; settings switch enables it for all new sessions. Model-menu dropdowns use readable option colors in dark theme; per-session overrides remain respected.
- Test suite expanded from 42 to **46** passing tests.

### Fixed

- Dark-theme native `<select>` options were unreadable; explicit option colors added.
- Legacy `defaultAdvisor` with global switch on now resolves as enabled + follow-main.

## 1.0.0 — First public release

- Independent advisor plugin for DeepSeek Harness `0.3.0-rc.2`: on-demand `advisor` tool, periodic reviews, pre-delivery reviews, vision-capable advisors, provider retry handling, deterministic token budgeting, native light/dark UI.
- Promo film, interactive demo, key art (16:9 and 4:3 covers), docs in four languages.
- Workflow design borrows from MiniMax Code's Expert Mode (Advisor) design; independent implementation.
