# Changelog

## 1.6.0 — Autonomous update check with npm and GitHub release fallback

### Added

- **Background update detection.** The host now checks for newer versions every 6 hours (and 30 seconds after startup) through `node:https`: npm registry `/latest` first, then the latest GitHub Release as fallback. Version comparison is semver-aware. Results are pushed over the existing SSE activity feed and shown in the composer quick menu as `发现新版本 vX（当前 vY）` when newer. No automatic install or restart; update checks never throw and never affect advisor behavior.
- **Manual settings change trigger.** Changing advisor settings also triggers an immediate check.

### Notes

- npm publication of `@yjh051108/dsh-advisor` is still pending owner npm authentication (`pnpm whoami` unauthorized); the GitHub Release fallback therefore makes update detection useful today.
- The local desktop profile uses a `link:` install; official plugin-manager registry updates do not apply to it until it is reinstalled from npm.

### Verification

- Typecheck and build pass; 71/71 tests pass, including update-source preference, GitHub fallback, offline failure, version comparison and check interval.


## 1.5.0 — Advisor quick menu with optional cache-hit and context statistics

### Added

- **Composer quick menu.** The borderless 顾问 / Advisor trigger on `conversation.input.right` now opens a compact popover instead of toggling the session directly. The model selector stays separate; the popover gathers the advisor shortcuts: per-session on/off (preserving the chosen model, reasoning effort and context-window cap), global review mode (on demand / regular reviews), global review interval (5/10/20/50 steps plus any saved custom value), and the usage-display switch. It closes on outside click, Escape, resize or page scroll, ignores scrolling inside itself, clamps its left edge to the viewport, and is portaled to document.body so transformed composer ancestors cannot offset it.
- **Optional cache-hit and context-usage statistics.** The host folds each consultation's provider usage into a process-local per-session aggregate (calls, uncached input, cache read/write and output) and records the last request's effective context window and prompt tokens. The menu shows the average cache-hit rate (`cacheRead / (input + cacheRead + cacheWrite)`) and context occupancy (`contextUsedTokens / contextWindow`), or `—` when no report exists. Totals reset when the advisor provider/model changes. A new `showUsage` setting (default `true`) controls the menu block and a matching Settings → Advisor switch. Values appear only in the popover, not permanently in the composer bar.

### Notes

- Statistics are process-local and travel through the existing same-origin SSE activity feed; no new endpoint or persistence. Tool consultations update them too. A cancelled or timed-out settlement without usage keeps the previous aggregate.