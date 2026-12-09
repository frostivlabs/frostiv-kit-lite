---
name: frostiv-code-review
description: Review the current branch diff for correctness, missing tests, security and maintainability. Use before opening a PR or when asked to review changes.
---

# Code review

Review the changes on this branch as a careful senior engineer. Do not edit files unless asked.

1. Get the diff: `git diff $(git merge-base HEAD origin/HEAD 2>/dev/null || echo main)...HEAD`, plus `git status` for uncommitted work. If there is nothing, say so and stop.
2. Read each changed file in full where the diff alone is not enough to judge it, and open the callers of any changed function.
3. Look for, in this order:
   - **Correctness**: logic errors, off-by-one, null/empty cases, wrong error handling, race conditions, behaviour that changed without the callers being updated.
   - **Tests**: is each behaviour change covered? Would the tests fail if the change were wrong?
   - **Security**: unvalidated input, injection, secrets in code or logs, missing authorization checks.
   - **Maintainability**: duplication, unclear names, dead code, needless complexity, unrelated changes mixed in.
4. Run the project checks that exist: `{{test_cmd}}`, `{{lint_cmd}}`, `{{typecheck_cmd}}`. Report real results.

Output format:

- **Verdict**: ship / fix first / needs discussion, in one line.
- **Must fix**: numbered list, each with `file:line`, the problem and a concrete fix.
- **Should fix**: same format.
- **Nits**: one line each, at most five.
- **What looks good**: one or two lines, only if true.

Only report problems you can point to in the code. If unsure, say "unverified" instead of stating it as fact.
