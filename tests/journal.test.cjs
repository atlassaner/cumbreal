const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText,
    filename,
  );

const map = new Map();
globalThis.localStorage = {
  get length() {
    return map.size;
  },
  key: (i) => [...map.keys()][i] ?? null,
  getItem: (k) => map.get(k) ?? null,
  setItem: (k, v) => map.set(k, String(v)),
  removeItem: (k) => map.delete(k),
};
const { addEntry, JOURNAL_KEY, levelFor, readJournal, removeEntry } = require('../lib/journal.ts');
const { PATHWAYS, routeBySlug, routeHref, ROUTE_SLUGS } = require('../lib/pathways.ts');
const { clearLocalData } = require('../lib/storage.ts');
const entry = (n) => ({ date: `2026-12-2${n}T10:00:00.000Z`, route: 'software', text: `avance ${n}`, evidence: '' });

beforeEach(() => map.clear());

test('entries are saved newest first, and removing one keeps the rest', () => {
  assert.equal(addEntry(entry(1)), true);
  addEntry(entry(2));
  addEntry(entry(3));
  removeEntry(entry(2).date);
  assert.deepEqual(readJournal(), { entries: [entry(3), entry(1)], unreadable: false });
});

test('a damaged log keeps the entries it can read and says so', () => {
  localStorage.setItem(JOURNAL_KEY, JSON.stringify([entry(1), { ...entry(2), route: 'nope' }, { ...entry(3), date: 'ayer' }, null]));
  assert.deepEqual(readJournal(), { entries: [entry(1)], unreadable: true });
  localStorage.setItem(JOURNAL_KEY, '{not json');
  assert.deepEqual(readJournal(), { entries: [], unreadable: true });
});

test('"Borrar mis datos" also erases the log', () => {
  addEntry(entry(1));
  clearLocalData();
  assert.deepEqual(readJournal(), { entries: [], unreadable: false });
});

test('one level per entry, from 1 to 5', () => {
  assert.deepEqual([0, 1, 4, 5, 40].map(levelFor), [1, 2, 5, 5, 5]);
});

test('every route has its own URL, and an unknown one finds nothing', () => {
  assert.equal(new Set(Object.values(ROUTE_SLUGS)).size, PATHWAYS.length);
  for (const p of PATHWAYS) assert.equal(routeBySlug(routeHref(p.id).split('/').pop()), p);
  assert.equal(routeBySlug('medicina'), undefined);
  assert.equal(routeBySlug(null), undefined);
});
