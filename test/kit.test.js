'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const BIN = path.join(__dirname, '..', 'bin', 'frostiv-kit.js');
const FIX = path.join(__dirname, 'fixtures');
const kit = (args) => spawnSync('node', [BIN, ...args, '--no-color'], { encoding: 'utf8' });
function fixture(name) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fkl-'));
  fs.cpSync(path.join(FIX, name), d, { recursive: true });
  return d;
}
const read = (d, f) => fs.readFileSync(path.join(d, f), 'utf8');

test('uses real package.json scripts only and the right package manager', () => {
  const d = fixture('next-ts');
  assert.strictEqual(kit(['init', '--dir', d, '--yes']).status, 0);
  const a = read(d, 'AGENTS.md');
  assert.match(a, /Package manager: `pnpm`/);
  assert.match(a, /Test: `pnpm run test`/);
  assert.match(a, /Type-check: `pnpm exec tsc --noEmit`/);
  assert.doesNotMatch(a, /Format:/, 'no format script, so no Format line');
  assert.doesNotMatch(a, /\{\{/, 'no unresolved placeholders');
});

test('plain JS repo gets npm commands and no TypeScript rules', () => {
  const d = fixture('plain-js');
  kit(['init', '--dir', d, '--yes']);
  const a = read(d, 'AGENTS.md');
  assert.match(a, /Test: `npm test`/);
  assert.doesNotMatch(a, /strict. TypeScript/);
});

test('non-Node repo gets core rules only', () => {
  const d = fixture('go-svc');
  const r = kit(['init', '--dir', d, '--yes']);
  assert.match(r.stdout, /No Node.js project detected/);
  const a = read(d, 'AGENTS.md');
  assert.match(a, /Working agreement/);
  assert.doesNotMatch(a, /Package manager/);
});

test('shows a diff and writes nothing without --yes in a non-TTY', () => {
  const d = fixture('next-ts');
  const r = kit(['init', '--dir', d]);
  assert.match(r.stdout, /Diff \(nothing written yet\)/);
  assert.ok(!fs.existsSync(path.join(d, 'AGENTS.md')));
});

test('--dry-run writes nothing', () => {
  const d = fixture('next-ts');
  kit(['init', '--dir', d, '--yes', '--dry-run']);
  assert.ok(!fs.existsSync(path.join(d, 'AGENTS.md')));
});

test('is idempotent and preserves user text outside the managed block', () => {
  const d = fixture('next-ts');
  fs.writeFileSync(path.join(d, 'AGENTS.md'), '# My rules\n\nAlways say hi.\n');
  kit(['init', '--dir', d, '--yes']);
  const first = read(d, 'AGENTS.md');
  assert.match(first, /^# My rules\n\nAlways say hi\./);
  assert.match(first, /frostiv-kit:begin/);
  assert.match(kit(['init', '--dir', d, '--yes']).stdout, /already up to date/);
  assert.strictEqual(read(d, 'AGENTS.md'), first);
  fs.writeFileSync(path.join(d, 'AGENTS.md'), first.replace('Always say hi.', 'Always say hello.'));
  kit(['init', '--dir', d, '--yes']);
  assert.match(read(d, 'AGENTS.md'), /Always say hello\./);
});

test('does not overwrite a skill file the user wrote', () => {
  const d = fixture('next-ts');
  const p = path.join(d, '.claude/skills/frostiv-commit');
  fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p, 'SKILL.md'), 'mine');
  kit(['init', '--dir', d, '--yes']);
  assert.strictEqual(fs.readFileSync(path.join(p, 'SKILL.md'), 'utf8'), 'mine');
});

test('installs exactly two skills and no hooks', () => {
  const d = fixture('next-ts');
  kit(['init', '--dir', d, '--yes']);
  assert.deepStrictEqual(fs.readdirSync(path.join(d, '.claude/skills')).sort(), ['frostiv-code-review', 'frostiv-commit']);
  assert.ok(!fs.existsSync(path.join(d, '.claude/hooks')));
  assert.ok(!fs.existsSync(path.join(d, '.claude/settings.json')));
  assert.doesNotMatch(read(d, 'CLAUDE.md'), /safe-migration|security-check/);
  assert.match(read(d, '.claude/skills/frostiv-commit/SKILL.md'), /pnpm run test/);
});

test('--tools codex writes only AGENTS.md', () => {
  const d = fixture('plain-js');
  kit(['init', '--dir', d, '--yes', '--tools', 'codex']);
  assert.ok(fs.existsSync(path.join(d, 'AGENTS.md')));
  assert.ok(!fs.existsSync(path.join(d, 'CLAUDE.md')));
  assert.ok(!fs.existsSync(path.join(d, '.claude')));
});

test('paid-only commands and options are rejected', () => {
  assert.notStrictEqual(kit(['init', '--hooks', 'all']).status, 0);
  assert.notStrictEqual(kit(['doctor']).status, 0);
});
