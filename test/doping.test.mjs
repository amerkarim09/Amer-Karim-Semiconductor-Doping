import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import D from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('a donor density of 1e16 leaves 1e16 electrons and 1e4 holes', () => {
  const c = D.carriers(1e16, 0);
  assert.equal(c.electrons, 1e16);
  assert.ok(near(c.holes, 1e4, 1e2));
  assert.equal(c.type, 'n');
});

test('an acceptor density of 1e15 leaves holes in the majority', () => {
  const c = D.carriers(0, 1e15);
  assert.equal(c.holes, 1e15);
  assert.ok(near(c.electrons, 1e5, 1e3));
  assert.equal(c.type, 'p');
});

test('the mass-action law holds either way', () => {
  [[1e16, 0], [0, 1e15], [1e17, 0]].forEach(([nd, na]) => {
    const c = D.carriers(nd, na);
    assert.ok(near(c.electrons * c.holes, D.NI * D.NI, 1e4));
  });
});

test('compensation leaves only the difference', () => {
  const c = D.carriers(2e16, 1e16);
  assert.equal(c.electrons, 1e16);
  assert.equal(c.type, 'n');
  assert.equal(D.carriers(1e16, 1e16).type, 'intrinsic');
});

test('pure silicon is ten billion carriers each way', () => {
  const c = D.carriers(1, 1);
  assert.equal(c.electrons, D.NI);
  assert.equal(c.holes, D.NI);
});

test('a doped slice conducts far better than pure silicon', () => {
  const pure = D.conductivity(1, 1);
  const doped = D.conductivity(1e16, 0);
  assert.ok(doped.sigma > 1e3 * pure.sigma);
  assert.ok(near(doped.sigma, 1.602176634e-19 * 1e16 * 1350, 1e-6));
  assert.ok(near(doped.resistivity, 1 / doped.sigma, 1e-9));
});

test('a p-type slice conducts less than an n-type one of the same doping', () => {
  assert.ok(D.conductivity(0, 1e16).sigma < D.conductivity(1e16, 0).sigma);
  assert.equal(D.conductivity(0, 1e16).dominant, 'الفجوات');
});

test('one part in five million of dopant is 0.2 per million', () => {
  const f = D.fraction(1e16);
  assert.ok(near(f.perMillion, 0.2, 1e-9));
  assert.ok(near(f.perBillion, 200, 1e-6));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => D.carriers(0, 0), /لازم تدخل مانحين أو مستقبلين/);
  assert.throws(() => D.carriers(-1, 0), /تركيز المانحين مش ممكن يكون سالب/);
  assert.throws(() => D.carriers(0, -1), /تركيز المستقبلين مش ممكن يكون سالب/);
  assert.throws(() => D.fraction(0), /مفيش شوائب/);
  assert.throws(() => D.fraction(-5), /تركيز الشوائب مش ممكن يكون سالب/);
});

test('the constants are the ones the course uses', () => {
  assert.equal(D.NI, 1e10);
  assert.equal(D.MU_N, 1350);
  assert.equal(D.MU_P, 480);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Doping);
  assert.equal(sandbox.Doping.carriers(1e16, 0).electrons, 1e16);
});

test('the page loads the same library and carries no constants of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Doping.carriers', 'Doping.conductivity', 'Doping.fraction'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/1350|480|5\.0e22|5e22/.test(pageSource), 'the page must not carry the constants itself');
});
