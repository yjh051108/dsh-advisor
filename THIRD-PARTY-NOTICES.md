# Third-party notices

## gpt-tokenizer 3.4.0

The files under `vendor/gpt-tokenizer/` (index.mjs, index.cjs, o200k_base.js, package.json, LICENSE and the local TypeScript declaration) are the MIT-licensed gpt-tokenizer tokenizer. They are vendored here so the DSH advisor plugin can use the same o200k_base tokenization for transcript budgeting without a network install for deterministic transcript budgeting.

- Project: gpt-tokenizer
- Version: 3.4.0
- License: MIT
- Copyright: 2023-2024 Bazyli Brzoska
- Full license text: `vendor/gpt-tokenizer/LICENSE`

The vendored files are bundled into `lib/index.js` by the normal build. They remain under the MIT License. The rest of this repository is licensed under the Apache License, Version 2.0; see `LICENSE` and `NOTICE`.
