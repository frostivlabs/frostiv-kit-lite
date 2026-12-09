<p align="center"><img src="assets/logo.svg" alt="Frostiv Kit Lite" width="360"></p>

# Frostiv Kit Lite

**Free, MIT-licensed, zero-dependency setup for AI coding agents on Node.js / TypeScript repos.**

One command reads your `package.json`, shows you a diff, and writes the agent files that Claude Code, Cursor and Codex read: `AGENTS.md`, `CLAUDE.md`, Cursor rules and two skills. The commands in those files come from your repo's real scripts, so the agent stops guessing `npm test` in a pnpm project.

## Install in 30 seconds

Requires Node.js 20 or newer. There is no npm package yet, so run it from a clone:

```bash
git clone https://github.com/frostivlabs/frostiv-kit-lite.git
node frostiv-kit-lite/bin/frostiv-kit.js init --dir /path/to/your/repo
```

It prints what it would create plus a diff, and writes nothing until you confirm (or pass `--yes`). Use `--dry-run` to only look.

## What it does

- **Detects your setup** from `package.json`, the lockfile and `tsconfig.json`: package manager (pnpm, yarn, bun, npm), TypeScript, and your `test`, `lint`, `build`, `dev`, `format` and `typecheck` scripts.
- **Writes only commands that exist.** No `lint` script means no Lint line, never a made-up one.
- **Generates**
  - `AGENTS.md`: a core working agreement (read before writing, smallest change, verify before "done", safety, commit hygiene) plus a Node.js / TypeScript section with your real commands.
  - `CLAUDE.md`: imports `AGENTS.md` and adds a few Claude Code notes.
  - `.claude/skills/`: `/frostiv-code-review` and `/frostiv-commit`.
  - `.cursor/rules/`: the same two skills as agent-requestable Cursor rules.
- **Safe to re-run.** Generated text lives between `frostiv-kit:begin` / `frostiv-kit:end` markers. Re-running refreshes only that block; everything you wrote outside it is untouched. A skill file you wrote yourself is never overwritten unless you pass `--force`.
- **No dependencies, no network, no telemetry.** It only reads and writes files in the repo you point it at.

## Before and after

Run on a small Next.js + TypeScript project that uses pnpm and Vitest (this is the repo in `test/fixtures/next-ts`):

**Before:** no agent instructions. The agent has to guess how to run tests and which package manager to use.

**After** `init`, `AGENTS.md` contains:

```markdown
## Node.js / TypeScript

Commands (taken from this repo's `package.json`; do not invent others):

- Package manager: `pnpm`, lockfile `pnpm-lock.yaml`. Never mix package managers or create a second lockfile.
- Install: `pnpm install`
- Test: `pnpm run test`
- Lint: `pnpm run lint`
- Type-check: `pnpm exec tsc --noEmit`
- Build: `pnpm run build`
- Dev server: `pnpm run dev`
```

There is no `format` script in that project, so there is no Format line.

## Usage

```text
frostiv-kit init [--dir <path>] [--tools claude,cursor,codex] [--no-skills]
                 [--yes] [--dry-run] [--force] [--no-color]
frostiv-kit list [--dir <path>]
```

- `--tools` limits output, for example `--tools codex` writes only `AGENTS.md`.
- Not a Node.js project? You still get the core working agreement, but no stack section.

## What is in the paid kit

This lite edition is intentionally small. [Frostiv Agent Kit](https://frostiv-labs.pages.dev) ($29, one-time) adds:

| | Lite (free) | Agent Kit |
|---|---|---|
| Core rules, `AGENTS.md`, `CLAUDE.md`, Cursor rules | yes | yes |
| Stack packs | Node.js / TypeScript | Node.js / TypeScript, Next.js, Python, Go, Rust |
| Skills | code review, commit | those two plus write-tests, fix-bug, safe-migration, security-check |
| Claude Code hooks (opt-in) | no | protect-files, format-on-edit, guard-bash |
| `doctor` (lints existing agent config for stale commands, conflicts) | no | yes |

## Honest limits

- It does not call an AI model. It is a template engine plus stack detection; the rules are opinionated defaults, so read the diff and edit what you disagree with.
- Detection reads `package.json` scripts. Monorepos are treated as the single `package.json` in the directory you point at.
- Only Node.js / TypeScript has a pack in this edition.
- Not published to npm yet. Run it from a clone.
- We have not measured how much better an agent performs with these files. They make the instructions accurate and consistent; nothing more is claimed.

## Development

```bash
npm test   # Node's built-in test runner, no install step
```

See [CONTRIBUTING.md](CONTRIBUTING.md). MIT licensed, see [LICENSE](LICENSE). Made by [Frostiv Labs](https://frostiv-labs.pages.dev).
