<div align="center">

<img src="promo/cover.png" alt="ADVISOR — ONE MIND WRITES. A SECOND ONE catches." width="880">

# ADVISOR for DeepSeek Harness

**One mind writes. A second one catches.**

An independent, open-source advisor plugin for [DeepSeek Harness](https://github.com/deepseek-ai) (DSH): a second model watches the working agent, catches what it missed, and hands it back a sharper next move.

**Design attribution:** ADVISOR borrows its workflow from **MiniMax Code's Expert Mode (Advisor) design** — one model does the work, a second model reviews it with the same context. All code and documentation here are independently written. This is an independent community project, not affiliated with, sponsored or endorsed by MiniMax or DeepSeek.

[![License](https://img.shields.io/badge/license-Apache--2.0-D9A866?style=flat-square)](LICENSE)
![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-17120C?style=flat-square)
[![Tests](https://img.shields.io/badge/tests-67%20passing-68764A?style=flat-square)](#build-and-test)

**English** · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md)

</div>

---

## Why a second mind?

The main model usually gets the work done. The expensive failures are quieter:

- **Evidence already on screen gets skipped** — the root cause sits on line 2 of the log, while the main model keeps tuning a timeout.
- **A wrong turn gets more effort** — six edits in the wrong file, four patches, still missing one row.
- **“Almost” passes as “done”** — a launch page ships with an invisible CTA, a 9px date and a clipped issue number.

ADVISOR is a second model on a different seat. It sees the same context, pauses the main model, and answers three things: **what is already there, where to look instead, what is still unfinished.**

<p align="center">
  <img src="promo/cover-4x3.jpg" alt="ADVISOR 4:3 key art" width="620">
</p>

## The film — 60 seconds

[![Watch the ADVISOR film](promo/poster.png)](promo/dsh-advisor-promo-1080p30.mp4)

**[▶ Watch the 60 s film (1080p30 MP4)](promo/dsh-advisor-promo-1080p30.mp4)** · **[中文版成片 · Chinese edition](promo/dsh-advisor-promo-zh-1080p30.mp4)** · **[Try the offline clickable demo](promo/demo/index.html)** · **[Poster](promo/poster.png)** · **[Storyboard](promo/storyboard.png)** · **[Production notes](promo/README.md)**

Three saves, not a calculator:

| | The screen says | The advisor catches |
|---|---|---|
| **01 EVIDENCE.** | `STOP. READ LINE 02.` → `ONE FIX.` → `200 OK.` | `acme:order:8821` vs boot config `org=acme-prod`: one prefix short, every cache lookup misses. Revert two retry patches, fix one call site. |
| **02 DIRECTION.** | `WRONG FILE.` → `PAGE 2 NEVER RAN.` → `PIVOT.` → `501/501` | Six edits in `rows.ts`; the paginator compared `page < total / limit` and never requested page 2. One `Math.ceil` line, two boundary tests. |
| **03 TASTE.** | `FAINT.` · `9 PX.` · `CUT OFF.` → `ALMOST ≠ DONE.` → `SHIP IT. ✓` | Vision Reviewer sees the almost-invisible CTA, unreadable date and clipped `No.04`; three finishing fixes, composition untouched. |

> **About the film and demo:** not a screen recording. The product windows are a code-rendered interactive demo using the plugin’s real client CSS and Simplified Chinese locale inside a purpose-built warm shell. It is a standalone DOM state machine — it does **not** run the React client bundle. The promo uses deterministic demo models and preset scenarios; it is not a benchmark or a recording of live model output. Score is original and synthesized (120 BPM, 60 s); audio levels were measured but not human-audited.

More key art: **[16:9 cover PNG](promo/cover.png) / [JPG](promo/cover.jpg)** · **[4:3 cover PNG](promo/cover-4x3.png) / [JPG](promo/cover-4x3.jpg)** · high-resolution `@2x` variants in [`promo/`](promo).

## What you get

- **Default-on for every new session.** Turn Advisor on once in **Settings → Advisor**. Every new session gets an advisor automatically. Pick a **default advisor model**, or choose **Follow the main model** to match each session’s current main model. For a fixed default model, choose its **default reasoning effort** right in Settings from the levels that model supports (for example low / medium / high). Existing sessions with their own saved choice keep it.
- **A switch right on the composer.** When Advisor is enabled, a compact 顾问 / Advisor toggle next to the model selector turns it off for the current session in one click (for small tasks that do not need a reviewer) and restores that session's advisor, model and context cap in one click. New sessions still follow the default.
- **Three moments to speak up.**
  - **On demand (`tool`)** — the main model calls the zero-argument `advisor` tool when it wants a second opinion.
  - **Regular reviews (`proactive`)** — every N assistant steps, and once more before final delivery. Quiet when there is nothing to say.
  - **Before delivery** — gated to real work turns; a revision after advice is not reviewed twice.
- **A real model picker, not a hard-coded name.** Native **Advisor** section in the model menu: provider-grouped catalog, badges, reasoning-effort controls, and an explicit **follow the main model** option. Per-session overrides are stored separately from the default.
- **Vision-aware.** Models that declare image input receive native image blocks; text-only advisors get a clear `[image omitted]` note. Works across tool, periodic and final reviews.
- **A complete transcript, tightly budgeted.** Advisor calls receive system prompt, user/assistant turns, thinking, tool calls and results with escaping, then fit to the reviewer’s context window by deterministic head/tail selection. The advisor follows its model’s context window by default; an advisor-only context length (preset or custom tokens, never above the model’s real window) can be set for the default and per session to save usage or keep the review focused, without changing the main model’s budget.
- **Editable prompt presets.** In **Settings → Advisor → Prompt presets**, edit every reviewer-facing and main-model-facing slot: tool / regular-review / pre-delivery system prompts, review notes, advisor tool description and usage guidance, advice preambles and the “no concerns” message. Create, rename, save, save-as, update or delete named versions and choose a default. Each session can switch presets from the model-menu Advisor popup; deleting a preset clears stale default/session references. See [docs/prompt-presets.md](docs/prompt-presets.md).
- **Timeline-aware reviews.** When DSH Timeline is active, the advisor receives a bounded, read-only snapshot of the active task tree — status counts, tasks, priority, done ratio and blocked notes. Task text is escaped and treated as untrusted data, never instructions. The advisor is asked to flag tasks marked done without evidence and stalled, blocked or P0 items. Missing Timeline silently falls back. See [docs/timeline-integration.md](docs/timeline-integration.md).
- **Native DSH surfaces, light and dark.** Settings, model-menu entry and pane, advisor tool row, composer activity strip over same-origin SSE. No extra port, no telemetry, no key storage.
- **Failure-safe.** Timeouts, cancellation, provider errors, missing models and context overflow fall back to the main model with a short note; stale advice is dropped if settings or models change mid-call. Provider retry policy is honored.
- **Prebuilt and audited.** `lib/` ships ready to load; runtime code uses only DSH services. The vendored MIT `gpt-tokenizer` is bundled for exact token budgeting.

## Install

**Requirements:** DeepSeek Harness `0.3.0-rc.2` (other versions unverified), Node.js ≥ 22.12 for the local installer, Windows / macOS / Linux. Prebuilt `lib/` is included; no runtime npm dependencies are needed.

### npm distribution (prepared; registry publication pending)

The scoped npm package **target** is **`@yjh051108/dsh-advisor`**. The unscoped npm name `dsh-advisor` belongs to a different project and is not this plugin. As of v1.2.0 the scoped package has **not yet been successfully published**: registry publication requires the owner to be logged in to npm with publish rights for that scope (or a repository `NPM_TOKEN`). A `404` from `npm view` only means the name is not publicly readable; it is not proof of publish permission.

After the registry release is available, open **Plugins → Add plugin** in DSH and enter `@yjh051108/dsh-advisor` (or a pinned `@yjh051108/dsh-advisor@<version>`), then enable **Advisor** and restart if DSH asks. Once installed as a registry dependency under its own name, DSH marks it `update: 'registry'`: **Plugins → Refresh** checks the registry for newer versions, cards show **Update available**, and the bundle page offers **Update**. DSH's updater is check-and-confirm, not a silent background auto-install; a failed update keeps or restores the installed version.

Registry publication requires the owner to log in with publish rights and run `pnpm publish --access public --no-git-checks` (or configure equivalent CI credentials). No tag-triggered publishing workflow is included in this public repository yet. Local `link:` installs below are for development and cannot be updated remotely; migrating an old local link preserves the `dsh-advisor` config id and settings.

### Install from source (development)

```bash
git clone https://github.com/yjh051108/dsh-advisor.git
cd dsh-advisor
node scripts/install-profile.mjs desktop   # target profile name; default DSH_HOME=~/.dsh
```

The installer backs up the profile `package.json`, links this folder into the profile’s `node_modules`, and appends the plugin to `dsh.profile.bundles`. It never edits the DSH installation. Restart DSH (or reload plugins), open **Settings → 顾问**, switch it on, and choose **Default advisor model** — or leave it on **Follow the main model**.

**Uninstall / rollback:** `node scripts/install-profile.mjs --uninstall desktop`, or restore the timestamped backup and restart. Runtime settings live under `id: dsh-advisor` in the profile config; a leftover entry is inert.

A release tarball (`dsh-advisor-1.1.6.tgz`) is attached to [Releases](https://github.com/yjh051108/dsh-advisor/releases) for packagers and manual installs; the scoped v1.2.0 registry release is pending npm authentication.

## Use it

1. **Settings → Advisor** — enable, choose **when** it joins (on demand / regular reviews), review interval (1–1000 steps), and **Default advisor model**: *Follow the main model* or a fixed model with its default reasoning effort.
2. **New sessions** inherit the default automatically. The model menu’s **Advisor** row shows the active choice (`Follows main model` or the model name).
3. **Per-session override** — model menu → **Advisor** → choose a model, a reasoning effort, **Follow the main model**, or **None**. Overrides survive later default changes.
4. Work normally. In tool mode the main model may call `advisor`; in regular-review mode the first eligible step / pre-delivery checkpoint triggers the review. Advice is returned to the main model to act on; the advisor itself never edits files.

### If the advisor is using the wrong model

- Open the model menu → **Advisor** and confirm the row says the model you expect. If it says **Follows main model**, the advisor uses whatever main model is selected for that session — switch the main model to change both.
- If you picked a fixed default, remember `reasoningEffort` defaults to that model’s catalog default; per-session effort overrides win.
- Ensure the main model’s provider/model is reported on the session’s first turn; follow-main cannot resolve before that.

More detail: **[docs/architecture.md](docs/architecture.md)** · **[docs/default-advisor.md](docs/default-advisor.md)** · **[docs/translations.md](docs/translations.md)**.

## Privacy

When Advisor runs, the current session transcript — system prompt, messages, tool calls/results, and kept images for vision advisors — is sent to the provider/model **you selected inside DSH**, through DSH’s normal `ctx.llm` channel. No other endpoint, telemetry or API-key store is added. The live status feed is same-origin SSE carrying only session id, kind, model name/timing, and settlement summaries — never transcript text. Off by default; every review consumes your provider quota.

## Compatibility & known limits

- Developed and verified against DSH `0.3.0-rc.2`; DSH APIs are moving, other versions may need small adapter changes.
- Real-model answer quality, latency, billing and real vision understanding are provider-dependent; unit/UI tests use deterministic mocks. No provider is endorsed or bundled.
- Ranking models by “stronger than the main model” is not possible with DSH’s catalog metadata; the choice is yours.
- Pixel-exact styling vs. any other product is not promised; the UI follows DSH theme variables.
- The film’s three scenarios are demo data. The Windows desktop profile was linked and rebuilt during development; if the UI looks stale after rebuilding, fully restart DSH.

## Build and test

```bash
npm run typecheck   # offline TypeScript check with minimal React shim
npm run build       # rebuild lib/index.js + lib/client.js
npm test            # 67 unit/lifecycle tests
```

Tests cover config normalization and default/follow-main resolution, tool/proactive/final state machines, prompts and transcript escaping, timeouts/cancellation/retries, stale-advice guards, compaction/Goal boundaries, tokenizer parity and fuzzing. Build uses the workspace’s `tsdown`; the release tarball ships built output.

## Translations

The repo ships English and Simplified Chinese documentation, with Traditional Chinese and Japanese quickstarts. See **[docs/translations.md](docs/translations.md)** for the language status table, glossary and how to contribute a translation. New languages are added incrementally; corrected translations are welcome.

## Contributing

Issues and PRs welcome: bug reports with DSH version + logs (redact tokens and private prompts), provider adapters observations, translations and promo accessibility. See **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## License & independence

Apache License 2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). Vendored `gpt-tokenizer@3.4.0` remains MIT; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

ADVISOR is an independent open-source project. **Its design borrows from MiniMax Code's Expert Mode (Advisor): a second model reviews the main model's work in the same context and gives advice without editing files.** MiniMax Code and DeepSeek Harness names are used only to state that design reference and compatibility. MiniMax and DeepSeek do not sponsor, endorse or operate this project. The promo UI is a code-rendered demonstration, not an official interface of any product.
