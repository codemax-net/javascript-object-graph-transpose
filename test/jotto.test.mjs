import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { object2transpose, transpose2object } from '../jogt.mjs';

const require = createRequire(import.meta.url);
const commonJs = require('@codemax/jogt');

function roundTrip(value, noarrays) {
  const transposed = object2transpose(value);
  const serialized = JSON.stringify(transposed);
  return transpose2object(JSON.parse(serialized), noarrays);
}

test('round-trips nested objects and arrays through JSON', () => {
  const input = {
    title: 'graph',
    entries: [
      { id: 1, active: true },
      null,
      ['nested', 3],
    ],
  };

  assert.deepEqual(roundTrip(input), input);
});

test('preserves shared references and cycles', () => {
  const shared = { label: 'shared' };
  const input = { left: shared, right: shared };
  input.self = input;
  shared.owner = input;

  const restored = roundTrip(input);

  assert.equal(restored.left, restored.right);
  assert.equal(restored.self, restored);
  assert.equal(restored.left.owner, restored);
});

test('preserves interior sparse-array holes when a later element exists', () => {
  const input = ['first', , 'last'];
  const restored = roundTrip(input);

  assert.equal(restored.length, 3);
  assert.equal(0 in restored, true);
  assert.equal(1 in restored, false);
  assert.equal(2 in restored, true);
  assert.deepEqual(restored, input);
});

test('reconstructs an enumerable own __proto__ property without changing the prototype', () => {
  const input = {};
  Object.defineProperty(input, '__proto__', {
    value: 'ordinary data',
    enumerable: true,
    configurable: true,
    writable: true,
  });

  const restored = roundTrip(input);

  assert.equal(Object.getPrototypeOf(restored), Object.prototype);
  assert.equal(Object.hasOwn(restored, '__proto__'), true);
  assert.equal(restored.__proto__, 'ordinary data');
});

test('reconstructs array references as plain objects when noarrays is true', () => {
  const restored = roundTrip({ values: [4, 5] }, true);

  assert.equal(Array.isArray(restored.values), false);
  assert.deepEqual(restored.values, { 0: 4, 1: 5 });
});

test('CommonJS entry point exports both functions and round-trips a value', () => {
  assert.equal(typeof commonJs.object2transpose, 'function');
  assert.equal(typeof commonJs.transpose2object, 'function');
  assert.deepEqual(roundTrip({ answer: 42 }), { answer: 42 });

  const transposed = commonJs.object2transpose({ answer: 42 });
  const restored = commonJs.transpose2object(JSON.parse(JSON.stringify(transposed)));
  assert.deepEqual(restored, { answer: 42 });
});

test('ES module package entry point exports both functions', async () => {
  const esm = await import('@codemax/jogt');

  assert.equal(typeof esm.object2transpose, 'function');
  assert.equal(typeof esm.transpose2object, 'function');
});
