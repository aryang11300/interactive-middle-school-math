// Checks how typed answers are read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readNumber, readLinear, check, val, fmt } from '../js/engine.js';

test('reads the ways students write numbers', () => {
  const cases = { '12': [12, 1], '-3': [-3, 1], '\u22123': [-3, 1], '0.75': [3, 4], '.5': [1, 2], '0,5': [1, 2], '0,125': [1, 8], '-0,125': [-1, 8], '3/4': [3, 4], ' 6 / 8 ': [3, 4],
    '1 1/2': [3, 2], '-1 1/2': [-3, 2], '$4.50': [9, 2], '40%': [40, 1], '1,200': [1200, 1], 'x = 5': [5, 1], 'x=-5': [-5, 1], '12 cm': [12, 1], '12 cm2': [12, 1], '45°': [45, 1] };
  for (const [t, [n, d]] of Object.entries(cases)) assert.deepEqual(readNumber(t)?.value, { n, d }, t);
});
test('rejects what is not a number', () => {
  for (const t of ['', 'abc', '1/0', '3/', '--2', '1.2.3', '5x']) assert.equal(readNumber(t), null, t);
});
test('reads expressions in any order', () => {
  for (const t of ['5x + 3', '3+5x', '5X+3', '5*x + 3']) { const g = readLinear(t); assert.deepEqual([g.a, g.b], [5, 3], t); }
  assert.equal(readLinear('-x').a, -1);
  assert.ok(readLinear('2x+3x+3').unfinished);
  assert.equal(readLinear('5y+3'), null);
  assert.equal(readLinear('5x+'), null);
});
test('asks for simplest form only when the question does', () => {
  assert.equal(check({ answer: { value: val(1, 2), lowest: true } }, '2/4').status, 'form');
  assert.equal(check({ answer: { value: val(1, 2) } }, '2/4').status, 'correct');
  assert.equal(check({ answer: { kind: 'linear', a: 5, b: 3 } }, '2x+3x+3').status, 'form');
});
test('text is escaped before it reaches the page', () => {
  assert.ok(!fmt('<img src=x onerror=1>').includes('<img'));
});
