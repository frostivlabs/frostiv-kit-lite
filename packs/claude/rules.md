## Claude Code notes

- Shared project rules live in `AGENTS.md` (imported above). Keep rules there so every agent sees the same thing; put only Claude-specific behaviour in this file.
- For anything non-trivial, plan first: state the approach and the files you will touch, then implement.
- Use the project skills when they fit (installed under `.claude/skills/`): `/frostiv-code-review`, `/frostiv-commit`.
- Prefer small, targeted reads (search, then open the relevant lines) over loading whole directories into context.
