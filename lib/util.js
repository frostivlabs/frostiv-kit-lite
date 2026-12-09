'use strict';
const fs = require('fs');
const path = require('path');

const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
const readJSON = (p) => { const t = read(p); if (t == null) return null; try { return JSON.parse(t); } catch { return null; } };
const exists = (dir, f) => fs.existsSync(path.join(dir, f));

const useColor = () => !process.env.NO_COLOR && !process.argv.includes('--no-color') && process.stdout.isTTY;
const c = (code, s) => (useColor() ? `\x1b[${code}m${s}\x1b[0m` : s);
const ice = (s) => c('38;5;117', s);
const bold = (s) => c('1', s);
const dim = (s) => c('2', s);
const green = (s) => c('32', s);
const red = (s) => c('31', s);
const yellow = (s) => c('33', s);

function walk(dir, filter, out = [], depth = 0) {
  if (depth > 6) return out;
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of ents) {
    if (['node_modules', '.git', 'dist', 'build', 'target', '.next', '__pycache__', '.venv', 'venv'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, filter, out, depth + 1);
    else if (!filter || filter(p)) out.push(p);
  }
  return out;
}

module.exports = { read, readJSON, exists, ice, bold, dim, green, red, yellow, walk };
