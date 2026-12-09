## Node.js{{#if ts}} / TypeScript{{/if}}

Commands (taken from this repo's `package.json`; do not invent others):

- Package manager: `{{pm}}`{{#if lockfile}}, lockfile `{{lockfile}}`{{/if}}. Never mix package managers or create a second lockfile.
- Install: `{{install_cmd}}`
- Test: `{{test_cmd}}`
- Lint: `{{lint_cmd}}`
- Type-check: `{{typecheck_cmd}}`
- Build: `{{build_cmd}}`
- Dev server: `{{dev_cmd}}`
- Format: `{{format_cmd}}`

Conventions:

- Before finishing, run the test, lint and type-check commands above that exist.
- Run a single test file while iterating rather than the whole suite, then run the full suite once at the end.
{{#if ts}}
- Keep `strict` TypeScript happy. No `any`, `@ts-ignore` or non-null `!` assertions without a one-line comment explaining why.
- Prefer `unknown` plus narrowing over casts. Validate external data (HTTP bodies, env vars, JSON files) at the boundary.
{{/if}}
- Use `async`/`await`; never leave a promise unawaited. Handle errors where you can act on them, otherwise let them propagate with context.
- Read configuration from environment variables through one module; do not scatter `process.env` across the code.
- Add dependencies with `{{pm}}`, not by editing `package.json` by hand.
