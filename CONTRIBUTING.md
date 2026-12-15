# Contributing

Thanks for helping make ADVISOR better. Issues and pull requests are welcome.

## Bug reports

Please include:

- DSH version and OS; plugin commit or release version.
- What you expected vs. what happened.
- Relevant Settings → Advisor values (`mode`, `reviewEverySteps`, default model or follow-main), and the model-menu Advisor row.
- Logs with tokens, API keys, private prompts and personal paths removed.
- Whether a full DSH restart was done after installing/rebuilding the plugin.

Never paste API keys, cookies, or sensitive conversation transcripts.

## Pull requests

- Keep changes focused; run `npm run typecheck`, `npm run build` and `npm test` before submitting.
- Do not add runtime network/file/process access outside DSH services. Advisor inference must go through DSH `ctx.llm`.
- UI copy lives in `src/client/locales.ts` (both `zh` and `en` must be updated together). Styles remain namespaced under `.dsh-ma-*`.
- If you change `src/`, rebuild `lib/`; the release loads prebuilt bundles.
- Promo assets live in `promo/`. The promo uses preset demo scenarios and deterministic model names; do not describe it as real model output or a benchmark.

## Translations

See [docs/translations.md](docs/translations.md) for current status, glossary and style rules. Partial quickstarts are welcome; update the status table in the same PR.

## Security

Please report potential security issues privately to the repository owner rather than opening a public issue with exploit details. Advisor sends transcripts only through DSH’s selected provider; do not add telemetry or hidden endpoints.

## License

By contributing you agree your contributions are licensed under Apache-2.0 (the repository [LICENSE](LICENSE)).
