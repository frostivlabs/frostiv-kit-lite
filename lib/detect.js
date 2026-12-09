'use strict';
const path = require('path');
const { read, readJSON, exists } = require('./util');

function detectNode(dir) {
  const pkg = readJSON(path.join(dir, 'package.json'));
  if (!pkg) return null;
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const scripts = pkg.scripts || {};
  let pm = null, lockfile = null;
  for (const [f, n] of [['pnpm-lock.yaml', 'pnpm'], ['yarn.lock', 'yarn'], ['bun.lockb', 'bun'], ['bun.lock', 'bun'], ['package-lock.json', 'npm']]) {
    if (exists(dir, f)) { pm = n; lockfile = f; break; }
  }
  if (!pm && typeof pkg.packageManager === 'string') pm = pkg.packageManager.split('@')[0];
  if (!pm) pm = 'npm';
  const run = (s) => (pm === 'npm' && s === 'test' ? 'npm test' : `${pm} run ${s}`);
  const ts = Boolean(deps.typescript || exists(dir, 'tsconfig.json'));
  const vars = {
    pm, ts: ts ? 'yes' : '', lockfile,
    install_cmd: pm === 'yarn' ? 'yarn install' : `${pm} install`,
    test_cmd: scripts.test ? run('test') : null,
    lint_cmd: scripts.lint ? run('lint') : null,
    build_cmd: scripts.build ? run('build') : null,
    dev_cmd: scripts.dev ? run('dev') : scripts.start ? run('start') : null,
    format_cmd: scripts.format ? run('format') : null,
    typecheck_cmd: scripts.typecheck ? run('typecheck') : scripts['type-check'] ? run('type-check') : ts ? (pm === 'npm' ? 'npx tsc --noEmit' : `${pm} exec tsc --noEmit`) : null,
  };
  const frameworks = [];
  for (const [d, n] of [['next', 'Next.js'], ['react', 'React'], ['vue', 'Vue'], ['svelte', 'Svelte'], ['express', 'Express'], ['fastify', 'Fastify'], ['vitest', 'Vitest'], ['jest', 'Jest'], ['prisma', 'Prisma'], ['drizzle-orm', 'Drizzle'], ['tailwindcss', 'Tailwind']]) if (deps[d]) frameworks.push(n);
  vars.test_runner = deps.vitest ? 'Vitest' : deps.jest ? 'Jest' : null;
  const generated = ['node_modules/', 'dist/', 'build/', 'coverage/'];
  const locks = [lockfile].filter(Boolean);
  return { id: 'node', label: ts ? 'Node.js / TypeScript' : 'Node.js', vars, frameworks, protect: [...locks, ...generated, ...(deps.next ? ['.next/'] : [])], formatExt: ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'json', 'css', 'md'], name: pkg.name, isNext: Boolean(deps.next), scripts };
}

function detect(dir) {
  const stacks = [detectNode(dir)].filter(Boolean);
  const node = stacks.find((s) => s.id === 'node');
  const name = (stacks.find((s) => s.name) || {}).name || path.basename(path.resolve(dir));
  const frameworks = [...new Set(stacks.flatMap((s) => s.frameworks))];
  return {
    dir, name, stacks, frameworks,
    isNext: Boolean(node && node.isNext),
    existing: {
      agents: exists(dir, 'AGENTS.md'), claude: exists(dir, 'CLAUDE.md'),
      cursor: exists(dir, '.cursor/rules'), claudeSettings: exists(dir, '.claude/settings.json'),
    },
  };
}

module.exports = { detect };
