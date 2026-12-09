---
name: frostiv-commit
description: Create clean, focused git commits from the working tree with good messages. Use when asked to commit, or when work is finished and ready to be committed.
---

# Commit

1. `git status` and `git diff` (staged and unstaged). Understand every change before staging.
2. If the changes mix unrelated concerns, split them into separate commits using `git add -p` or explicit paths. Never `git add -A` blindly.
3. Check nothing that should not be committed is included: secrets, `.env`, build output, large binaries, debug code, stray files.
4. Run the fast checks that exist (`{{lint_cmd}}`, `{{test_cmd}}`). Do not commit a failing tree unless the user explicitly wants a WIP commit.
5. Write the message:
   - Subject: imperative mood, at most 72 characters, no trailing period (`Fix race in session refresh`).
   - Blank line, then a body explaining *why* the change was needed and anything non-obvious. Wrap at about 72 columns.
   - Reference the issue if there is one.
6. Commit. Never use `--no-verify`, `--amend` on pushed commits, or force-push. Do not push unless asked.
7. Show `git log --oneline -n <count>` for the commits you made.

Follow the repo's existing message convention if `git log` shows one (for example Conventional Commits).
