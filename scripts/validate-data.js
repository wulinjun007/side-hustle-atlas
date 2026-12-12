// Validate data.js / data2.js / data3.js: syntax, counts and cross references.
// Usage: node scripts/validate-data.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of ['data.js', 'data2.js', 'data3.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sandbox, { filename: f });
}
const SA = sandbox.window.SA;
const problems = [];
const items = SA.ITEMS;
const names = new Set(items.map((i) => i.n));

// 1. every item has the required fields and resolves its category / level / mode / source
const cats = new Set(SA.CATS.map((c) => c.id));
items.forEach((it) => {
  ['n', 'c', 'l', 'm', 'd', 'h'].forEach((k) => {
    if (it[k] === undefined || it[k] === '') problems.push(`item ${it.n} missing ${k}`);
  });
  if (!cats.has(it.c)) problems.push(`item ${it.n} bad category ${it.c}`);
  if (![1, 2, 3].includes(it.l)) problems.push(`item ${it.n} bad level ${it.l}`);
  if (!['on', 'off', 'both'].includes(it.m)) problems.push(`item ${it.n} bad mode ${it.m}`);
  if (it.src && !SA.SRCS[it.src]) problems.push(`item ${it.n} unknown src ${it.src}`);
  it.ls.forEach(([lid]) => {
    if (!SA.LISTS.find((l) => l.id === lid)) problems.push(`item ${it.n} unknown list ${lid}`);
  });
});

// 2. list badges match the number of distinct positions actually present
SA.LISTS.forEach((l) => {
  if (l.kind !== 'items') return;
  const rows = items.filter((it) => it.ls.some(([lid]) => lid === l.id));
  if (!rows.length) problems.push(`list ${l.id} has no items`);
  if (!l.partial && !/公开/.test(l.badge || '')) {
    const expected = parseInt(l.badge, 10);
    const distinct = new Set(rows.map((it) => it.ls.filter(([lid]) => lid === l.id)[0][1])).size;
    if (Number.isFinite(expected) && distinct !== expected) {
      problems.push(`list ${l.id} expects ${expected}, got ${distinct} distinct positions`);
    }
  }
});

// 3. opportunity cards: quotes, strength, and item links
(SA.OPPS || []).forEach((o) => {
  ['id', 'n', 'one', 'who', 'gap', 'how', 'price', 'test', 'quotes', 'strength', 'why'].forEach((k) => {
    if (!o[k] || (Array.isArray(o[k]) && !o[k].length)) problems.push(`opp ${o.id} missing ${k}`);
  });
  if (![1, 2, 3].includes(o.strength)) problems.push(`opp ${o.id} bad strength ${o.strength}`);
  (o.links || []).forEach((n) => {
    if (!names.has(n)) problems.push(`opp ${o.id} links unknown item ${n}`);
  });
});
if (!SA.PAIN || SA.PAIN.apps.length !== 8) problems.push('PAIN.apps should have 8 entries');

const low = SA.PAIN ? SA.PAIN.apps.reduce((s, a) => s + a.low, 0) : 0;
const total = SA.PAIN ? SA.PAIN.apps.reduce((s, a) => s + a.total, 0) : 0;
console.log(`lists: ${SA.LISTS.length} | items: ${items.length} | repos: ${(SA.REPOS || []).length} | opps: ${(SA.OPPS || []).length}`);
console.log(`reviews: ${total} total, ${low} low-rated across ${SA.PAIN ? SA.PAIN.apps.length : 0} apps`);
if (problems.length) {
  console.log('PROBLEMS:');
  problems.forEach((p) => console.log('  - ' + p));
  process.exit(1);
}
console.log('OK: no problems found');
