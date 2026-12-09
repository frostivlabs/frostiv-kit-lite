# Contributing

Thanks for helping. This project stays small on purpose: zero runtime dependencies, Node 20+, no network access.

- **Bugs:** open an issue with the command you ran, your `package.json` scripts (trimmed is fine) and the output.
- **Pull requests:** keep them focused, add or update a test in `test/kit.test.js`, and make sure `npm test` passes.
- **Rule or skill wording:** edit `packs/*/rules.md` and `skills/*.md`. Placeholders look like `{{test_cmd}}`; a line whose placeholder has no value is dropped.
- **Scope:** new stacks, hooks and a config linter live in the paid [Frostiv Agent Kit](https://frostiv-labs.pages.dev), so those are out of scope here. Improvements to detection, rendering, safety of writes and the two included skills are very welcome.

By contributing you agree your work is released under the MIT license.
