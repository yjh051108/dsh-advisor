# Architecture

ADVISOR is a single DSH plugin with a host half and a browser half. It adds no server, port, daemon or storage of its own.

```text
src/
  host/
    index.ts        plugin entry: tool registration, agent hooks, model-menu-safe lifecycle
    config.ts       config normalization; default / per-session / follow-main resolution
    advisor.ts      one-shot consultation: transcript, LLM call, retry, fit, normalization
    budget.ts       token estimator + advice fitting to context
 brief.ts deterministic extractive brief of transcript messages trimmed away
    transcript.ts   safe serialization of DSH messages (text, thinking, tools, images)
    prompts.ts      tool + review system prompts and NO_CONCERNS handling
    activity.ts     same-origin SSE hub for live review status
    goal.ts         accepted-Goal boundary detection
  client/
    index.tsx       DSH slot registration (5 slots)
    SettingsSection.tsx  settings UI: enable, mode, interval, default advisor model
    AdvisorMenu.tsx model-menu row + picker pane (follow main / none / provider models / effort)
    AdvisorToolRow.tsx  inline advisor tool row
    AdvisorStatus.tsx   composer dock live status
    model.ts / locales.ts / styles.ts / icons.tsx
lib/                prebuilt host and browser bundles (loaded by DSH)
tests/              deterministic unit + lifecycle tests
vendor/             vendored MIT gpt-tokenizer (o200k)
```

## Request flow

1. **Config** — `readLiveConfig()` normalizes the profile’s `dsh-advisor` entry. Turning the global switch on enables the default selection for new sessions. A default with no concrete model resolves as `followMain: true`.
2. **Session lookup** — `selectionForSession(config, sessionId)` prefers `sessions[sessionId]` when present; otherwise the default. A stored per-session “None” is respected.
3. **Binding** — `activeBinding(config, sessionId, mainSelection)` returns `{ mode, reviewEverySteps, selection }` only when the feature is on and the selection resolves to a concrete provider/model. Follow-main borrows the current main model reported by DSH on the turn.
4. **Consultation** — tool mode calls the zero-argument `advisor` tool from the main model; proactive mode runs inside `agent/pre-step` after N steps/compaction boundaries; final review runs from `agent/turn-stopping` for work turns. All three call `runConsultation()` with a fresh single-turn transcript.
5. **Feedback** — the advisor never edits files. Its advice is returned to the main model as the tool result or as an injected/steered context message. Failures fall back with a short note so the main turn continues.
6. **Status** — the host emits live activity/settlement metadata on a same-origin SSE endpoint. The browser dock shows it; no transcript content is sent on that feed.

## Default vs. per-session

| Config field | Meaning |
|---|---|
| `enabled` | Global switch. Off means no advisor calls anywhere. |
| `mode` | `tool` = on demand; `proactive` = periodic + pre-delivery. |
| `reviewEverySteps` | 1–1000, assistant steps between regular reviews. |
| `defaultAdvisor` | Used by sessions with no stored override. Has `enabled`, optional `followMain`, optional `contextWindow` (advisor-only token cap), and either `{provider, model, reasoningEffort}` or an empty model for follow-main. |
| `sessions[id]` | Explicit per-session override: fixed model, follow-main, disabled, and an optional advisor-only `contextWindow`. |

When the global switch is on, a legacy default that was never configured is treated as enabled + follow-main. Selecting a fixed model in settings stores `followMain:false` with the model’s default effort; an explicit per-session effort wins.

`contextWindow` is `0` or absent by default, which caps advisor reviews at 128K (the selected model’s reported window is still respected as an upper bound). A positive integer in 4,096–4,000,000 overrides that default and is clamped to the model window; 4,000,000 therefore requests the full model window. The effective window drives the advisor transcript budget, output reserve and final request validation only; main-model headroom continues to use the main model’s own window and request.

 When a long transcript is trimmed, a small extractive **omitted-context brief** is appended at the very end of the advisor request. It records later user messages, earlier advisor advice, files touched, commands run, tool errors and a tool-call count summary taken only from fields already in the dropped messages; no model is called and no state is kept. The brief is capped at `min(1,200 tokens, 2% of the transcript budget)` and is enabled once that share is at least 64 tokens. Because it sits after the kept tail it does not change the cacheable prefix, and its text is escaped so extracted content cannot close wrapper tags. Lowering the advisor context-window cap (for example to 64K) is the direct cost lever; the brief keeps a compact record of what the smaller budget no longer carries.

## Privacy boundaries

- Only DSH’s `ctx.llm` is used for advisor inference. No telemetry, analytics, remote logging or key storage is added.
- Transcript text is sent only to the selected advisor model provider through DSH.
- The SSE feed carries session id, kind, model/provider, timing, step count and a short settlement status/summary only.
- Runtime source is checked by a unit test to avoid direct fs/process/network clients beyond DSH services.

## Testing

`npm test` runs 68 deterministic tests covering config normalization, per-selection advisor context-window override/clamping, monotonic advisor input budgets with an independent main-model budget, default/follow-main resolution, prompt-preset normalization/fallback/resolution, Timeline snapshot escaping and injection guards, advisor/main context-budget hardening, failed-review backoff and bounded retries, image offload recovery, SSE status clearance, tool/proactive/final gating, timeouts/cancellation/retries, stale-advice guards, transcript escaping/budgeting, tokenizer parity and fuzzing. UI E2E scripts require an isolated DSH test profile and deterministic mock provider; they are not part of `npm test`.

See also: [default-advisor.md](default-advisor.md) (Chinese) · [translations.md](translations.md).