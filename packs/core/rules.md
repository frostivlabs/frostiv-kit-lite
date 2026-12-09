## Project overview

- {{project_name}}: {{stack_summary}}{{#if frameworks}} ({{frameworks}}){{/if}}.
- When this file and the code disagree, trust the code and tell the human the file is stale.

## Working agreement

- Read before you write. Open the files you will change and the code that calls them. Do not guess an API; check the source or the docs in the repo.
- Make the smallest change that solves the task. No drive-by refactors, renames or formatting churn in files you were not asked to touch.
- Match the surrounding code: naming, error handling, test style, import order.
- If a requirement is ambiguous and a wrong guess is expensive, ask one specific question. Otherwise pick the most likely reading and say which one you chose.
- Never invent commands, flags, environment variables or file paths. If you cannot verify something, say so.
- Fix root causes. Do not special-case a test, silence a warning or delete a failing check to get green.

## Verify before you say "done"

- Run the relevant checks (listed in the stack sections below) and report their real output. Never claim tests pass without running them.
- Add or update a test for every behaviour change or bug fix. Reproduce a bug with a failing test first when practical.
- If a check cannot run (missing service, credentials, network), say exactly which check was skipped and why.
- Re-read your own diff before finishing. Remove debug output, dead code and stray files.

## Safety

- Never commit secrets, tokens or `.env` files. Do not print secret values into the chat or into logs.
- Do not hand-edit lockfiles, generated code, vendored code or build output. Change the source and regenerate.
- Destructive or hard-to-undo actions need explicit approval in this session: `rm -rf`, force-push, `git reset --hard`, dropping or truncating data, rewriting history, changing CI or deploy configuration.
- Do not add a dependency without saying why. Prefer the standard library and dependencies the repo already uses.
- Do not run long-lived processes (dev servers, watchers) and leave them running.

## Git and commits

- Work on a branch, never directly on the default branch. Do not push unless asked.
- Small, focused commits. Subject in the imperative, 72 characters or fewer; the body explains why, not what.
- Never use `--no-verify` or skip hooks. If a hook fails, fix the cause.
- Do not rewrite history that has been pushed.

## Reporting

- End with: what changed, how you verified it, and what is left or risky. Plain language, no filler, no victory laps.
