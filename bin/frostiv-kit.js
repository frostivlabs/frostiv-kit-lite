#!/usr/bin/env node
'use strict';
const path = require('path');
const readline = require('readline');
const { detect } = require('../lib/detect');
const { buildPlan, applyPlan } = require('../lib/plan');
const { unifiedDiff } = require('../lib/diff');
const { loadSkills, VERSION } = require('../lib/render');
const { ice, bold, dim, green, red, yellow } = require('../lib/util');

const BANNER = () => console.log(ice('❄  ') + bold(ice('Frostiv Kit Lite')) + dim(` v${VERSION}`));

const HELP = `
Usage: frostiv-kit <command> [options]

Commands
  init      Detect the stack and set up agent files. Shows a diff first.
  list      Show the detected stack and the skills this edition installs.
  help      This text.

init options
  --dir <path>        Repo to set up (default: current directory)
  --tools <list>      claude,cursor,codex (default: all)
  --no-skills         Do not install skills
  --yes, -y           Apply without asking
  --dry-run           Show the diff and write nothing
  --force             Overwrite generated files you have edited
  --no-color

Nothing is written until you confirm. Re-run init after upgrading to refresh managed
blocks; text outside the markers is never touched.
`;

function parse(argv) {
  const o = { _: [], tools: ['claude', 'cursor', 'codex'], hooks: [], skills: true, dir: process.cwd() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => { if (i + 1 >= argv.length) throw new Error(`${a} needs a value`); return argv[++i]; };
    if (a === '--dir') o.dir = path.resolve(val());
    else if (a === '--tools') o.tools = val().split(',').map((s) => s.trim());
    else if (a === '--no-skills') o.skills = false;
    else if (a === '--yes' || a === '-y') o.yes = true;
    else if (a === '--dry-run') o.dryRun = true;
    else if (a === '--force') o.force = true;
    else if (a === '--no-color') { /* handled in util */ }
    else if (a.startsWith('-')) throw new Error(`Unknown option ${a}`);
    else o._.push(a);
  }
  for (const t of o.tools) if (!['claude', 'cursor', 'codex'].includes(t)) throw new Error(`Unknown tool "${t}" (use claude, cursor, codex)`);
  return o;
}

const ask = (q) => new Promise((res) => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, (a) => { rl.close(); res(a.trim().toLowerCase()); }); });

async function init(o) {
  BANNER();
  const det = detect(o.dir);
  if (!det.stacks.length) console.log(yellow('No Node.js project detected (no package.json). Installing the core rules only; the lite kit has no pack for other stacks.'));
  else console.log(`Detected ${bold(det.stacks.map((s) => s.label).join(' + '))}${det.frameworks.length ? dim(' (' + det.frameworks.join(', ') + ')') : ''} in ${dim(o.dir)}`);

  const tty = process.stdin.isTTY && process.stdout.isTTY;

  const files = buildPlan(det, o);
  const changes = files.filter((f) => f.status === 'create' || f.status === 'update');
  console.log('');
  for (const f of files) {
    const tag = { create: green('create   '), update: yellow('update   '), unchanged: dim('unchanged'), skip: red('skip     ') }[f.status];
    console.log(`  ${tag} ${f.rel}${f.note ? dim('  - ' + f.note) : ''}`);
  }
  if (!changes.length) { console.log(green('\n✔ Everything is already up to date.')); return 0; }

  console.log('\n' + bold('Diff (nothing written yet):') + '\n');
  for (const f of changes) console.log(unifiedDiff(f.rel, f.existing, f.content) + '\n');

  if (o.dryRun) { console.log(dim('Dry run: no files written.')); return 0; }
  let go = o.yes;
  if (!go) {
    if (!tty) { console.log(yellow('Not a terminal and no --yes given: no files written. Re-run with --yes to apply.')); return 0; }
    go = (await ask(`Apply ${changes.length} change${changes.length === 1 ? '' : 's'}? [y/N] `)) === 'y';
  }
  if (!go) { console.log('Cancelled. No files written.'); return 0; }
  const n = applyPlan(o.dir, files);
  console.log(green(`\n✔ Wrote ${n} file${n === 1 ? '' : 's'}.`) + ' Review with `git diff`, then commit.');
  return 0;
}

function list(o) {
  BANNER();
  const det = detect(o.dir);
  console.log(`Stack:  ${det.stacks.map((s) => s.label).join(' + ') || 'none detected'}`);
  for (const s of det.stacks) for (const [k, v] of Object.entries(s.vars)) if (v && k.endsWith('_cmd')) console.log(dim(`  ${s.id}.${k}: `) + v);
  console.log('Skills: ' + loadSkills().map((s) => '/' + s.name).join(', '));
  return 0;
}

async function main() {
  const argv = process.argv.slice(2);
  const cmd = argv[0] && !argv[0].startsWith('-') ? argv.shift() : argv.includes('-v') || argv.includes('--version') ? 'version' : 'help';
  if (argv.includes('-v') || argv.includes('--version')) { console.log(VERSION); return 0; }
  const o = parse(argv);
  if (cmd === 'init') return init(o);
  if (cmd === 'list') return list(o);
  if (cmd === 'version') { console.log(VERSION); return 0; }
  console.log(HELP);
  return cmd === 'help' ? 0 : 1;
}

main().then((c) => process.exit(c), (e) => { console.error(red('Error: ') + e.message); process.exit(1); });
