# ADVISOR — promo assets

**One mind writes. A second one catches.** A 60-second kinetic product film for the ADVISOR plugin, plus a dedicated key-art system and an offline clickable demo.

## Files

| File | What it is |
|---|---|
| [`dsh-advisor-promo-1080p30.mp4`](dsh-advisor-promo-1080p30.mp4) | The film. 60.0 s · 1920×1080 · 30 fps · H.264 + AAC 48 kHz stereo · original 120 BPM score. Web/share encode. |
| [`dsh-advisor-promo-zh-1080p30.mp4`](dsh-advisor-promo-zh-1080p30.mp4) | **中文版成片**：同一支 60 s / 1080p30 影片，主标题、章节卡、冲击字幕与结尾全部本地化为中文（`你只管写。/ 漏掉的，我来。`、`先停。/ 看第 2 行。`、`第 2 页，从没跑过。`、`差不多 ≠ 做完了。` 等）；代码、模型名与开源标识保持原文。 |
| [`poster.png`](poster.png) | 1920×1080 Hero frame taken from the film at 2.6 s (`ONE MIND WRITES. / A SECOND ONE catches.` + brass medallion). |
| [`cover.png`](cover.png) | 1920×1080 dark-and-brass key art designed separately from the film: ivory/brass headline, brass star rising behind the final product window, the floating `acme ≠ acme-prod` verdict, chapter strip `01 EVIDENCE. ✦ 02 DIRECTION. ✦ 03 TASTE.` |
| [`cover.jpg`](cover.jpg) | Lighter JPEG of the 16:9 cover for upload limits. |
| [`cover@2x.png`](cover@2x.png) | 2560×1440 high-resolution 16:9 cover. |
| [`cover-4x3.png`](cover-4x3.png) | 1440×1080 4:3 edition — re-laid out, not stretched. |
| [`cover-4x3.jpg`](cover-4x3.jpg) | Lighter JPEG of the 4:3 cover. |
| [`cover-4x3@2x.png`](cover-4x3@2x.png) | 1920×1440 high-resolution 4:3 cover. |
| [`storyboard.png`](storyboard.png) | 30-frame storyboard contact sheet from the master. |
| [`demo/index.html`](demo/index.html) | Offline single-file interactive demo. Open in Chrome or Edge. Not a video. |

## What happens in 60 seconds

| Time | Beat | On screen |
|---|---|---|
| 0–4.9 s | **Hero** | Kinetic `ONE MIND` / `WRITES.` / `A SECOND ONE catches.`, Chinese line “你只管写。漏掉的，我来。” and a slow-turning brass medallion. Ticker rail: `EVIDENCE ✦ DIRECTION ✦ TASTE ✦ ON DEMAND ✦ EVERY N STEPS ✦ BEFORE DELIVERY ✦ VISION-AWARE ✦ OPEN SOURCE`. |
| 4.9–9.0 s | **Setup** | **SWITCH ON.** — real product window, the Advisor switch highlighted. **PICK A SECOND MIND.** — model pane, Reviewer Pro · High. |
| 9.0–10.6 s | **ACT 01 · DEBUG** | Ink-black chapter card: `EVIDENCE.` |
| 10.6–14.6 s | **STOP.** | `STOP.` + `READ LINE 02.` Left copy, right live log card: `boot config org=acme-prod` next to `key="acme:order:8821"`, highlighted with a pulsing gold frame. |
| 14.6–16.4 s | Verdict | `acme` struck through `≠ acme-prod`; “根因，一直在这份日志里。” |
| 16.4–19.3 s | **ONE FIX.** | `tenantId → orgId`; revised answer: revert two `retry.ts` patches, fix one call site, `回放 09:00 首批请求：200`. |
| 19.3–22.4 s | **200 OK.** | Oversized green `200` + brass `OK.`; result chips confirmed. |
| 22.4–23.8 s | **ACT 02 · STRATEGY** | `DIRECTION.` |
| 23.8–28.0 s | **WRONG FILE.** | `500/501`, “4 PATCHES LATER · STILL SHORT”; tool trail shows all six steps in `rows.ts`, gold/terracotta frame around `6 步 · 全在 rows.ts`. |
| 28.0–29.9 s | Verdict | `PAGE 2 NEVER RAN.` with struck `page < total / limit` → `page <= Math.ceil(total / limit)`. |
| 29.9–32.3 s | **PIVOT.** | `−4 PATCHES  +1 LINE`; revised diff highlights the single paginator line. |
| 32.3–36.1 s | **501/501** | Number counts up `000/501 → 501/501`; `EVERY ROW. TESTED.` |
| 36.1–37.4 s | **ACT 03 · CRAFT** | `TASTE.` |
| 37.4–43.3 s | **FAINT. / 9 PX. / CUT OFF.** | The camera pushes into three real DOM flaws of the coffee launch page: nearly invisible CTA, 9px date, clipped `No.04`. |
| 43.3–50.7 s | **SHIP IT. ✓** | Camera pulls back to the fixed page: solid ink CTA, readable date pill, complete `No.04`. `3 FIXES · LAYOUT UNTOUCHED`. |
| 50.6–54.0 s | **THREE SAVES** | `EVIDENCE.` → `DIRECTION.` → `TASTE.`; `ONE ADVISOR · BUILT INTO DSH`. |
| 54.0–60.0 s | **Closing** | `A second mind.` / `Built into DSH.` “多一双眼睛，少一次返工。” Open Source · Apache-2.0 · `dsh-advisor`. |

## Offline clickable demo

[`demo/index.html`](demo/index.html) is a single self-contained page (~97 KB). Open it in Chrome/Edge:

- Three tabs: **Debug · 被忽略的证据**, **Direction · 换一个切入点**, **Craft · 看见“还差一点”**.
- Press send, watch the advisor tool row run, expand the advice, press **让主模型按建议继续**, see the revised result.
- Open ⚙ settings to toggle Advisor, switch on-demand/regular review, change the interval; open the model menu → Advisor to pick Reviewer Pro / Vision Reviewer, Low / High. Gating works: with Advisor off, sending shows a notice instead of calling the advisor.
- Deep link examples: `demo/index.html?scenario=craft&state=final` (`state`: `home`, `advice`, `final`, `settings`, `pane`).

## Honest notes

- **Not a screen recording.** Product windows are a native-JS demo state machine built on the plugin’s real client CSS and zh locale strings inside a warm demo shell. It does not run the plugin’s React client bundle. The shell is made for the demo, not an actual DSH process capture.
- **Deterministic demo models / preset scenarios.** Logs, CSV, diffs, coffee artwork and advice are synthetic. Model names in the promo are demo labels. This is communication, not a benchmark.
- **Score:** original, synthesized with NumPy (120 BPM, 30 bars, 60.0 s, 48 kHz stereo). Peak/RMS measured; not human-auditioned.
- **License:** promo assets and demo are part of this project under Apache-2.0. The workflow design borrows from MiniMax Code's Expert Mode (Advisor) design; this is an independent project, not affiliated with, sponsored or endorsed by MiniMax or DeepSeek.
