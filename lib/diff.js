'use strict';
const { green, red, dim, ice } = require('./util');

function lineOps(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push([' ', a[i]]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) ops.push(['-', a[i++]]);
    else ops.push(['+', b[j++]]);
  }
  while (i < n) ops.push(['-', a[i++]]);
  while (j < m) ops.push(['+', b[j++]]);
  return ops;
}

// Unified-style diff with 3 lines of context. Returns a string ('' if identical).
function unifiedDiff(label, before, after, ctx = 3) {
  if (before === after) return '';
  const a = before == null ? [] : before.replace(/\n$/, '').split('\n');
  const b = after.replace(/\n$/, '').split('\n');
  const ops = lineOps(a, b);
  const keep = new Array(ops.length).fill(false);
  ops.forEach((o, idx) => { if (o[0] !== ' ') for (let k = Math.max(0, idx - ctx); k <= Math.min(ops.length - 1, idx + ctx); k++) keep[k] = true; });
  const out = [ice(`--- ${before == null ? '/dev/null' : 'a/' + label}`), ice(`+++ b/${label}`)];
  let skipped = false;
  ops.forEach((o, idx) => {
    if (!keep[idx]) { skipped = true; return; }
    if (skipped && out.length > 2) out.push(dim('  ...'));
    skipped = false;
    out.push(o[0] === '+' ? green('+ ' + o[1]) : o[0] === '-' ? red('- ' + o[1]) : dim('  ' + o[1]));
  });
  return out.join('\n');
}

module.exports = { unifiedDiff };
