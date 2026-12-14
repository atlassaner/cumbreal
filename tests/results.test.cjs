const { test } = require('node:test');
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

const { createDiagnosis, QUESTIONS } = require('../lib/diagnosis.ts');
const { PATHWAYS } = require('../lib/pathways.ts');
const { listEs, points, routeGroups, scoreOrder, whyLine } = require('../lib/results.ts');

const answers = (fn) => Object.fromEntries(QUESTIONS.map((q, i) => [q.id, fn(q, i)]));

test('a differentiated result lists top three, then the wildcard, then the rest in catalog order, each route once', () => {
  const r = createDiagnosis(answers((q) => ({ I: 5, C: 4, R: 3 })[q.dimension] ?? 1));
  assert.equal(r.status, 'differentiated');
  const { matched, rest } = routeGroups(r);
  assert.deepEqual(matched.slice(0, 3).map((m) => m.pathway.id), r.topThree);
  if (r.wildcardId) assert.equal(matched[3].pathway.id, r.wildcardId);
  assert.match(matched[0].why, /^Coincide sobre todo en Investigador \(investigar y analizar\)/);
  const ids = [...matched, ...rest].map((m) => m.pathway.id);
  assert.equal(new Set(ids).size, PATHWAYS.length);
  const catalog = PATHWAYS.map((p) => p.id);
  assert.deepEqual(rest.map((m) => m.pathway.id), catalog.filter((id) => rest.some((m) => m.pathway.id === id)));
  assert.equal(scoreOrder(r)[0], 'I');
});

test('flat, low and no-interest results are never ranked: eight routes in catalog order, fixed area order', () => {
  for (const fn of [() => 3, () => 1, (q, i) => (i % 3 === 0 ? 2 : 1)]) {
    const r = createDiagnosis(answers(fn));
    assert.notEqual(r.status, 'differentiated');
    const { matched, rest } = routeGroups(r);
    assert.equal(matched.length, 0);
    assert.deepEqual(rest.map((m) => m.pathway.id), PATHWAYS.map((p) => p.id));
    assert.ok(rest.every((m) => m.why === ''));
    assert.deepEqual(scoreOrder(r), ['R', 'I', 'A', 'S', 'E', 'C']);
  }
});

test('points run 0 to 12 and Spanish lists join with "y"', () => {
  assert.equal(points(0), 0);
  assert.equal(points(1), 12);
  assert.equal(points(10 / 12), 10);
  assert.equal(listEs(['A']), 'A');
  assert.equal(listEs(['A', 'B']), 'A y B');
  assert.equal(listEs(['A', 'B', 'C']), 'A, B y C');
  assert.equal(whyLine(['S']), 'Coincide sobre todo en Social (acompañar y enseñar).');
  assert.equal(whyLine([]), '');
});
