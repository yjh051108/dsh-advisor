# Architecture

ADVISOR is a single DSH plugin with a host half and a browser half. It adds no server, port, daemon or storage of its own.

```text
src/
  host/
    index.ts        plugin entry: tool registration, agent hooks, model-menu-safe lifecycle
    config.ts       config normalization; default / per-session / follow-main resolution
    advisor.ts      one-shot consultation: transcript, LLM call, retry, fit, normalization
    budget.ts       token estimator + advice fitting to context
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
| `defaultAdvisor` | Used by sessions with no stored override. Has `enabled`, optional `followMain`, and either `{provider, model, reasoningEffort}` or an empty model for follow-main. |
| `sessions[id]` | Explicit per-session override: fixed model, follow-main, or disabled. |

When the global switch is on, a legacy default that was never configured is treated as enabled + follow-main. Selecting a fixed model in settings stores `followMain:false` with the model’s default effort; an explicit per-session effort wins.

## Privacy boundaries

- Only DSH’s `ctx.llm` is used for advisor inference. No telemetry, analytics, remote logging or key storage is added.
- Transcript text is sent only to the selected advisor model provider through DSH.
- The SSE feed carries session id, kind, model/provider, timing, step count and a short settlement status/summary only.
- Runtime source is checked by a unit test to avoid direct fs/process/network clients beyond DSH services.

## Testing

`npm test` runs 62 deterministic tests covering config normalization, default/follow-main resolution, prompt-preset normalization/fallback/resolution, Timeline snapshot escaping and injection guards, advisor/main context-budget hardening, failed-review backoff and bounded retries, image offload recovery, SSE status clearance, tool/proactive/final gating, timeouts/cancellation/retries, stale-advice guards, transcript escaping/budgeting, tokenizer parity and fuzzing. UI E2E scripts require an isolated DSH test profile and deterministic mock provider; they are not part of `npm test`.

See also: [default-advisor.md](default-advisor.md) (Chinese) · [translations.md](translations.md).
