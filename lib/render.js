'use strict';
const fs = require('fs');
const path = require('path');
const { read, readJSON } = require('./util');

const ROOT = path.join(__dirname, '..');
const VERSION = readJSON(path.join(ROOT, 'package.json')).version;

// {{var}} placeholders. A line that references an unresolved variable is dropped,
// so a repo without a lint script never gets a bogus "Lint: ``" line.
// {{#if var}} ... {{/if}} blocks are kept only when var is non-empty.
const PHRASE = { test_cmd: "the project's test command", lint_cmd: 'the linter', typecheck_cmd: 'the type-checker', build_cmd: 'the build command', format_cmd: 'the formatter' };
function lenient(line, vars) {
  for (const k of Object.keys(PHRASE)) {
    if (vars[k]) continue;
    line = line.replace(new RegExp('\\s*,\\s*`\\{\\{' + k + '\\}\\}`', 'g'), '').replace(new RegExp('`\\{\\{' + k + '\\}\\}`,?\\s*', 'g'), (m, off, str) => (off + m.length >= str.length || /^[.)]/.test(str.slice(off + m.length)) ? PHRASE[k] : '')).replace(new RegExp('\\{\\{' + k + '\\}\\}', 'g'), PHRASE[k]);
  }
  return line;
}

function fill(tpl, vars, soft) {
  const out = [];
  const stack = [];
  for (const line of tpl.split('\n')) {
    const open = /^\s*\{\{#if (\w+)\}\}\s*$/.exec(line);
    if (open) { stack.push(Boolean(vars[open[1]])); continue; }
    if (/^\s*\{\{\/if\}\}\s*$/.test(line)) { stack.pop(); continue; }
    if (stack.includes(false)) continue;
    let ok = true;
    const src = soft ? lenient(line, vars) : line;
    const inline = src.replace(/\{\{#if (\w+)\}\}(.*?)\{\{\/if\}\}/g, (_, k, inner) => (vars[k] ? inner : ''));
    const text = inline.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (vars[k] == null || vars[k] === '') { ok = false; return ''; } return vars[k]; });
    if (ok) out.push(text);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

function loadPack(id) {
  const dir = path.join(ROOT, 'packs', id);
  const meta = readJSON(path.join(dir, 'pack.json'));
  const rules = read(path.join(dir, 'rules.md'));
  if (!meta || rules == null) throw new Error(`Pack not found: ${id}`);
  return { ...meta, rules };
}

function loadSkills() {
  const dir = path.join(ROOT, 'skills');
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const text = read(path.join(dir, f));
    const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
    const fm = {};
    m[1].split('\n').forEach((l) => { const i = l.indexOf(':'); fm[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
    return { name: fm.name, description: fm.description, body: m[2], source: f };
  });
}

// First stack wins when several stacks define the same variable.
function mergedVars(det) {
  const v = { project_name: det.name, stack_summary: det.stacks.map((s) => s.label).join(' + ') || 'unknown', frameworks: det.frameworks.join(', ') };
  for (const s of [...det.stacks].reverse()) for (const [k, val] of Object.entries(s.vars)) if (val) v[k] = val;
  return v;
}

function packIdsFor(det) {
  const ids = ['core'];
  for (const s of det.stacks) ids.push(s.id);
  return ids;
}

function renderPack(id, det) {
  const pack = loadPack(id);
  const stack = det.stacks.find((s) => s.id === id);
  const vars = { ...mergedVars(det), ...(stack ? stack.vars : {}) };
  return { pack, text: fill(pack.rules, vars) };
}

function renderSkill(skill, det) {
  return fill(skill.body, mergedVars(det), true);
}

module.exports = { fill, loadPack, loadSkills, renderPack, renderSkill, packIdsFor, mergedVars, VERSION, ROOT };
