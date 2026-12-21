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

// A Storage double with the real API surface; `broken` makes every write throw like a blocked private mode.
function fakeStorage(broken = false) {
  const map = new Map();
  return {
    map,
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      if (broken) throw new Error('QuotaExceededError');
      map.set(k, String(v));
    },
    removeItem: (k) => map.delete(k),
  };
}
const install = (name, store) => Object.defineProperty(globalThis, name, { value: store, configurable: true, writable: true });

const { createDiagnosis, QUESTIONS } = require('../lib/diagnosis.ts');
const storage = require('../lib/storage.ts');
const draft = require('../lib/draft.ts');
const { DRAFT_KEY } = draft;
const full = (n) => Object.fromEntries(QUESTIONS.map((q) => [q.id, n]));

let local, session;
beforeEach(() => {
  install('localStorage', (local = fakeStorage()));
  install('sessionStorage', (session = fakeStorage()));
  storage.clearLocalData();
});

test('validDraft accepts the v2 shape and rejects bad versions, steps, keys and values', () => {
  const ok = { version: 'riasec-18-v1', answers: { Q1: 4, Q2: 2 }, step: 3 };
  assert.deepEqual(draft.validDraft(ok), ok);
  for (const bad of [
    null,
    [],
    'x',
    { ...ok, version: 'old' },
    { ...ok, step: 0 },
    { ...ok, step: 19 },
    { ...ok, step: 2.5 },
    { ...ok, answers: [] },
    { ...ok, answers: { Q19: 3 } },
    { ...ok, answers: { Q1: 6 } },
    { ...ok, answers: { Q1: '4' } },
    { ...ok, answers: { Q1: 1.5 } },
  ])
    assert.equal(draft.validDraft(bad), null);
});

test('firstUnanswered looks from question 2 and stops at 18', () => {
  assert.equal(draft.firstUnanswered({ Q1: 3 }), 2);
  assert.equal(draft.firstUnanswered({ Q1: 3, Q2: 1, Q4: 5 }), 3);
  assert.equal(draft.firstUnanswered(full(2)), 18);
  assert.equal(draft.firstUnanswered({}), 2);
});

test('parseQ1 takes only a single digit from 1 to 5', () => {
  assert.deepEqual(draft.parseQ1('?q1=4'), { q1: 4, present: true });
  for (const s of ['?q1=0', '?q1=6', '?q1=44', '?q1=4.0', '?q1=', '?q1=x'])
    assert.deepEqual(draft.parseQ1(s), { q1: null, present: true });
  assert.deepEqual(draft.parseQ1(''), { q1: null, present: false });
});

test('bootExplorar merges ?q1 into an existing draft and saves it', () => {
  localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 'riasec-18-v1', answers: { Q1: 1, Q2: 5, Q3: 2 }, step: 4 }));
  const boot = draft.bootExplorar('?q1=4');
  assert.deepEqual(boot.answers, { Q1: 4, Q2: 5, Q3: 2 });
  assert.equal(boot.step, 4);
  assert.equal(boot.cleanUrl, true);
  assert.equal(boot.resumed, true);
  assert.deepEqual(JSON.parse(localStorage.getItem(DRAFT_KEY)).answers, { Q1: 4, Q2: 5, Q3: 2 });
});

test('bootExplorar without ?q1 resumes the draft; an invalid ?q1 is ignored', () => {
  localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 'riasec-18-v1', answers: { Q1: 2 }, step: 2 }));
  const boot = draft.bootExplorar('?q1=9');
  assert.deepEqual(boot.answers, { Q1: 2 });
  assert.equal(boot.step, 2);
  assert.equal(boot.cleanUrl, true);
  assert.equal(boot.resumed, false);
  const fresh = (localStorage.removeItem(DRAFT_KEY), draft.bootExplorar(''));
  assert.deepEqual([fresh.answers, fresh.step, fresh.cleanUrl], [{}, 1, false]);
});

test('a corrupt draft is removed and reported, unless the hero answer replaces it', () => {
  localStorage.setItem(DRAFT_KEY, '{not json');
  const boot = draft.bootExplorar('');
  assert.equal(boot.corrupt, true);
  assert.equal(localStorage.getItem(DRAFT_KEY), null);
  localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 'old', answers: {}, step: 1 }));
  const withQ1 = draft.bootExplorar('?q1=3');
  assert.equal(withQ1.corrupt, false);
  assert.deepEqual(withQ1.answers, { Q1: 3 });
  assert.equal(withQ1.step, 2);
});

test('blocked storage falls back to memory, so the result survives the route change', () => {
  install('localStorage', fakeStorage(true));
  assert.equal(storage.storageWorks(), false);
  assert.equal(draft.saveDraft({ Q1: 5 }, 2), false);
  assert.deepEqual(draft.readDraft().draft.answers, { Q1: 5 });
  const result = createDiagnosis(full(3), '', '2026-12-14T00:00:00Z');
  assert.equal(storage.writeLocal('cumbreal_diagnosis_guest_v1', JSON.stringify(result)), false);
  assert.deepEqual(draft.readResult(), { result, unreadable: false });
});

test('readResult separates a missing result from an unreadable one', () => {
  assert.deepEqual(draft.readResult(), { result: null, unreadable: false });
  localStorage.setItem('cumbreal_diagnosis_guest_v1', JSON.stringify({ version: 'riasec-18-v1', answers: {} }));
  assert.deepEqual(draft.readResult(), { result: null, unreadable: true });
});

test('clearLocalData removes every cumbreal_ key from both stores and memory, and nothing else', () => {
  for (const k of ['cumbreal_diagnosis_guest_v1', 'cumbreal_v2_session', 'cumbreal_v2_accounts', 'cumbreal_v2_progress:abc', DRAFT_KEY, 'other_app'])
    localStorage.setItem(k, '1');
  session.setItem('cumbreal_diagnosis_guest_v1', '1');
  session.setItem('theirs', '1');
  storage.clearLocalData();
  assert.deepEqual([...local.map.keys()], ['other_app']);
  assert.deepEqual([...session.map.keys()], ['theirs']);
  install('localStorage', fakeStorage(true));
  storage.writeLocal(DRAFT_KEY, 'in memory');
  storage.clearLocalData();
  assert.equal(storage.readLocal(DRAFT_KEY), null);
});
