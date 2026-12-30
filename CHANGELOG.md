# Changelog

## 1.5.0 — Advisor quick menu with optional cache-hit and context statistics

### Added

- **Composer quick menu.** The borderless 顾问 / Advisor trigger on `conversation.input.right` now opens a compact popover instead of toggling the session directly. The model selector stays separate; the popover gathers the advisor shortcuts: per-session on/off (preserving the chosen model, reasoning effort and context-window cap), global review mode (on demand / regular reviews), global review interval (5/10/20/50 steps plus any saved custom value), and the usage-display switch. It closes on outside click, Escape, resize or page scroll, ignores scrolling inside itself, clamps its left edge to the viewport, and is portaled to document.body so transformed composer ancestors cannot offset it.
- **Optional cache-hit and context-usage statistics.** The host folds each consultation's provider usage into a process-local per-session aggregate (calls, uncached input, cache read/write and output) and records the last request's effective context window and prompt tokens. The menu shows the average cache-hit rate (`cacheRead / (input + cacheRead + cacheWrite)`) and context occupancy (`contextUsedTokens / contextWindow`), or `—` when no report exists. Totals reset when the advisor provider/model changes. A new `showUsage` setting (default `true`) controls the menu block and a matching Settings → Advisor switch. Values appear only in the popover, not permanently in the composer bar.

### Notes

- Statistics are process-local and travel through the existing same-origin SSE activity feed; no new endpoint or persistence. Tool consultations update them too. A cancelled or timed-out settlement without usage keeps the previous aggregate.
- This does not measure or claim a cache-hit improvement from the 1.4.0 extractive brief; it makes provider-reported cache reads and context occupancy visible for the first time.

### Verification

- Typecheck and build pass; 70/70 tests pass, including the `showUsage` default/opt-out, per-session aggregation and model-change reset, context stats on a consultation result, and bundle checks for the popover, statistics test IDs and Settings switch.
- The live DSH Web GUI was not visually captured here because the local Web endpoint requires a login token; the popover is verified by build output and unit tests, not by a real screenshot.

## 1.4.0 — Extractive brief for omitted advisor context (zero extra model calls)

### Added

- **Omitted-context brief.** When a long conversation is sliced to fit the advisor's window, the plugin now appends a bounded, deterministic brief of the omitted span at the end of the advisor request: later user messages, earlier advisor advice, files touched, commands run, tool errors and a tool-call count summary. It is extracted only from fields already present in the transcript (no summarization model is called, no extra session state is kept), escaped so extracted text cannot open wrapper tags, and capped at 1,200 tokens or 2% of the transcript budget (enabled once that share reaches 64 tokens). The brief sits after the kept tail, so the cacheable system + task-head + newest-tail prefix remains byte-stable. Whole-message trimming is unchanged; the brief only records facts from messages that were dropped.
- **Cost lever stays explicit.** Advisor input cost remains controlled by the existing per-session/default advisor context-window cap. Lowering it (for example to 64K) now loses less continuity because the brief preserves a compact record of omitted activity; `gpt-6.3-astra` on its 272K window still follows the model window unless capped.

### Notes

- Prompt caching in this plugin still relies on a byte-stable system prompt, a stable 20% stride for the tail boundary, and the `${sessionId}:advisor` cache identity passed to DSH. DSH's `GenerateOptions` exposes no per-call cache field; providers that support longer retention can set `cacheRetention: long` on their `llm-pi-ai` provider profile (adapter-dependent).

### Verification

- Typecheck and build pass; 68/68 tests pass, including a new transcript test that forces trimming across tool calls, a failed command, a later user message and earlier advisor advice, then checks the brief contents, inert escaping, tail placement, token budget and byte-identical determinism.

## 1.3.0 — Per-advisor context window & smoother small-window budgets

### Added

- **Advisor-only context window choice.** Each advisor selection (`defaultAdvisor` and every `sessions[id]`) accepts an optional `contextWindow` in tokens (4,096–4,000,000). Absent or `0` follows the selected model's reported context window (128K when metadata is unavailable). A positive override only shrinks the window: it is clamped to the model's real window, so it can reduce cost and keep reviews focused but cannot promise more context than the provider supports. The setting is available in **Settings → Advisor → Default advisor context length** and per session in the model-menu Advisor pane (presets plus custom tokens). Changing the base model resets it to automatic; changing reasoning effort or disabling/re-enabling the same model keeps it.
- **Quick advisor on/off switch on the composer toolbar.** When Advisor is enabled globally, a borderless text toggle (顾问 / Advisor) sits next to the model selector, styled with DSH's own trigger geometry: 28px tall, native small radius, native label colors, 13px regular text, transparent background and only the native hover wash — no icon, no badge, no accent fill. The on state uses the native secondary label color; the off state dims to the tertiary label color. One click turns the advisor off for the current session only and one click turns it back on, preserving that session's selected model, reasoning effort and context-window cap; new sessions still follow the default. Legacy “none” entries without a stored model fall back to the configured default advisor, else follow-main. Turning off mid-review prevents that review's stale advice from being injected.
- The override participates in every advisor-side budget: transcript slicing, output-token reserve, final materialized-request validation and clear preflight error messages. Main-model working limits and admission headroom remain independent.

### Fixed

- **Discontinuous small-window input budget.** `resolveAdvisorInputLimit()` used to return 8,192 tokens at a 16,384-token window but only 256 tokens at 16,640, so raising a user-selected advisor window slightly could make every review fail. The fixed 16K reserve is now capped at half the window, keeping at least half the window available for input whenever the output reserve fits in the other half; the input allowance is monotonic as the window grows. The main-model tiny-window fallback keeps its original full 2K safety margin and is no longer coupled to the advisor formula.

### Verification

- Typecheck and build pass; 67/67 tests pass, including budget monotonicity across 21 window sizes × 5 output sizes, main-budget independence, override clamping/normalization, a consultation that trims and caps output under a 16K advisor window, and the client bundle registering the quick toggle on `conversation.input.right`.
- Real-DSH isolated UI smoke (1440× 1000, real GPU D 3D 11): quick toggle rendered beside the model selector (71× 28 px), switched on→off→persisted after reload→on; menu context selector saved a custom 20000, survived close/reopen; settings context selector saved a custom 100000 and reset to automatic. Custom controls fit inside both the 232px-wide Advisor pane and the settings row. Screenshots were captured locally only (not committed).

## 1.2.0 — Scoped npm distribution and DSH Plugin Manager updates

### Fixed — failed or oversized automatic advisor reviews

- **Automatic review circuit breaker.** After a failed proactive/final consultation (transport, 550, auth, unavailable, timeout), further automatic reviews for that session+selection pause with exponential backoff: 5 min, 10 min, 20 min, capped at 30 min; auth failures pause 30 min; model-unavailable pauses 5 min. A successful review resets the failure streak. Manual `advisor` tool calls remain available, and any settings/config update clears the pause immediately.
- **Bounded automatic retries.** Proactive/final consultations now allow at most 2 transient retries and at most 30 s of cumulative retry sleep, even when the provider policy is `always`. Auth failures are never retried. Tool consultations keep the provider retry policy. The outer consultation deadline remains 5 min; a stream that ignores AbortSignal still settles at that deadline.
- **Chunked-image route budget recovery.** DSH's direct one-shot LLM calls bypass the agent-loop image offload hook. When an advisor request fails with `IMAGE_OFFLOAD_REQUIRED` (finish reason or thrown `LlmError`), the advisor retries locally with the oldest N inline image occurrences replaced by `[image omitted]`, or parses the drop count from provider wording. At most 2 image retries; once exhausted, the image-budget failure ends immediately and is never handed to an `always` provider retry policy. Never mutates session attachments.
- **Occurrence-based image limiting.** `maxInlineImages` counts every occurrence in wire order, including repeated references to the same attachment object; the newest N are kept.
- **SSE disconnect cleanup.** If the live activity stream errors and does not reconnect within 2 s, running status rows are cleared so a lost connection cannot leave a spinner counting forever; a reconnect snapshot restores a genuinely running review.
- Regression coverage grew to 63 tests, including thrown image-budget errors, repeated attachment references, persistent transport retries, never-returning streams (timeout, live snapshot empty, host decision continues), failure backoff and settings-change reset.

### Changed

- Package renamed from the unscoped `dsh-advisor` (already occupied on npm by an unrelated project) to **`@yjh051108/dsh-advisor`**; `publishConfig` targets the public npm registry with `access: public`, and `engines.dsh` declares DSH `>=0.3.0-rc.2`.
- `cordis.patch.yml` now mounts `@yjh051108/dsh-advisor` while keeping the plugin/config id `dsh-advisor` and all existing settings. The client module-loader factory id in `tsdown.config.ts` now follows `package.json#name`; the rebuilt `lib/client.js` registers `@yjh051108/dsh-advisor`, fixing duplicate/wrong registration after the rename.
- `scripts/install-profile.mjs` derives the package name from `package.json`, creates the scoped `node_modules/@yjh051108/dsh-advisor` link, and migrates only an old local `link:`/junction for this project plus the override's `name:` line, preserving config. Unrelated npm packages with the old name are never touched.
- A tag-triggered npm publish workflow is prepared in the local workspace only; pushing it requires GitHub OAuth `workflow` scope, so it is not part of the public repository yet.
- README English/Chinese document registry installation and DSH's manual-confirm update flow (`Plugins → Refresh → Update available → Update`). Local `link:` installs remain development-only and are not remotely updatable.

### Verification

- Typecheck/build pass; 63/63 tests pass (client bundle id assertion now checks the scoped package name).
- Migration tested on an isolated DSH profile: old local dependency/junction/bundles entry replaced with scoped ones, existing `id: dsh-advisor` override preserved with its settings. An isolated real DSH Web instance loaded the scoped bundle without the previous duplicate-registration error, and the advisor status/UI still ran.
- Actual npm publication and DSH `listBundles → update: 'registry'` require npm authentication and a successful registry publish; those cannot be verified until the owner logs in and publishes.

## 1.1.6 — Dark-theme status pill readability

### Fixed

- Replaced four nonexistent DSH theme variables used by the client CSS with the real design-platform names: `--dsw-alias-bg-l1/l2` → `--dsw-alias-bg-layer-1/2`, `--dsw-alias-bg-elevated` → `--dsw-alias-bg-layer-3`, and `--dsw-alias-state-warning-primary` → `--dsw-alias-state-warn-primary`. In dark mode the missing background variables fell back to opaque/translucent light colors, which produced the washed-out white status pill with poor contrast and content showing through.
- The running/notice advisor status pill now uses the opaque elevated surface (`bg-layer-3`), primary label color for “顾问审阅”, secondary label color for the elapsed time, a stronger border and shadow. Verified in an isolated real DSH Web instance with `body[data-ds-dark-theme]` active: after the 160 ms fade-in, computed style was opaque `rgb(53, 54, 56)` background, `rgb(249, 250, 251)` primary text, border `rgba(255,255,255,0.16)`, opacity `1`; the 1440×1000 dark screenshot shows the pill clearly readable against dark content.

## 1.1.5 — Strict quarter-window output cap and multi-round cache-prefix probe

### Fixed

- `resolveAdvisorOutputBudget` now enforces a strict quarter of the window for **every** window size. The previous branch allowed 16,384 tokens for windows between 32K and 64K even when a quarter was smaller (for example a 49,152-token window with 32,768 desired output returned 16,384 instead of the correct 12,288). Added boundary tests for 49,152 and 65,536 windows.

### Cache-prefix measurement (mock, no real provider usage)

- Appended 16 unique messages one at a time to an already-trimmed ~118 KB transcript, calling `runConsultation` each round and comparing consecutive serialized transcripts.
- `pickKeptMessages` uses a deterministic stride anchored at the task head: the tail boundary stayed fixed for 14 of 16 rounds and advanced only twice (round 2: tail start `Report #234` → `Report #240`; round 12: `Report #240` → `Report #246`). On reused rounds the entire previous transcript body up to `</transcript>` was a prefix of the next request (common prefix 99.2K–131.9K chars).
- On the two boundary-advance rounds only the opening + task head + omission marker was shared (~289–290 chars), so that round pays a cache miss from the moving tail onward. The advisor system prompt stayed byte-identical in every round.
- This is a structural prefix check only. Actual provider cache-hit rate still requires the advisor's real `result.usage` (`cacheReadTokens`/`cacheWriteTokens`); mocks return no usage and cannot prove billed cache hits.

## 1.1.4 — Package allow-list and accurate budget diagnostics

- Release packaging now names the five public docs files explicitly instead of shipping the whole `docs/` directory. This prevents untracked local maintainer files (`docs/adr/`, `docs/agents/`, the local video playbook) from entering the published tarball.
- The final advisor budget error now reports the real numbers (materialized input tokens, allowed input budget, reserved output, model window) and says the request exceeded the **safe input budget**, not that it necessarily exceeded the whole window.

## 1.1.3 — Context budget hardening for advisor and main-model admission

### Fixed

- **Advisor request could exceed its own model window.** Transcript budgeting reserved a capped 16K output, while the prepared provider call could carry a much larger `maxTokens` (DSH's deepseek-flash envelope uses 256,000; cangwu uses 384,000). The budget now reads the prepared config, computes an explicit bounded output allowance (at most a quarter of the window, never above the provider value), sends that as `maxTokens`, and measures the advisor system prompt as sent.
- **Final-request guard.** `serializeTranscript` intentionally keeps the newest message even if it alone exceeds budget. Before streaming, the advisor now rechecks all materialized text and image blocks plus its system prompt and explicit output allowance against the input limit. Oversized newest messages, many images, huge closing notes or oversized custom system prompts fail cleanly without sending an overflowing request.
- **Main-model admission aligns with DSH automatic compaction pressure.** `mainHeadroom()` now uses the live request envelope's actual `maxTokens` when available and reserves DSH's default pressure headroom, instead of assuming a 16K output. It also counts messages returned by the downstream pre-step that are not yet persisted. Tiny windows fall back to the plain hard input limit instead of disabling advisor reviews forever.
- **Overflow notice is conditional.** When full advice does not fit, the short "advice does not fit" notice is appended only if that notice itself fits; it is never injected unconditionally into a full request. If admission is denied, the host's pending messages are returned unchanged.
- **Cache-stable system prefix.** The Timeline snapshot's review instructions moved out of the dynamic system prompt into the transcript-tail snapshot. The advisor system prompt is now byte-stable for a given preset/model across Timeline changes. A mock probe confirms normal append-only consultations keep the system prompt and transcript up to the closing frame identical; under heavy trimming the shared prefix is the opening + task head + omission marker, after which the moving tail is not cache-reusable. Actual provider cache-hit rate must be read from advisor `result.usage`; mock probes return no usage and do not prove a hit rate.

### Verification

- Typecheck/build pass; **53/53** tests pass. Added regressions for real-output budgets, final request totals with huge history/images/Timeline/huge custom prompts, pending-message admission, short-notice fit, and already-large maxTokens.
- Host auto-compaction failures were not reproduced in local session logs (six compactions completed with `error: null`). These changes harden the plugin's own budget math; they are not evidence of fixing an observed host compaction defect.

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