import { val } from '../engine.js';
const p = (n) => (n < 0 ? `(${n})` : `${n}`);

export default {
  id: 'integers', title: 'Negative numbers', color: '#2463C9', on: '#fff', model: 'numberLine',
  blurb: 'Walk left and right of zero without losing the sign.',
  lesson: [
    { h: 'Numbers on both sides of zero', p: [
      'Negative numbers are less than zero: 5 degrees below zero is -5, and owing $20 is -20. On a number line they sit to the left of 0.',
      'Further left is always less. So -8 is less than -3, even though 8 is more than 3.'] },
    { h: 'Adding is walking', p: ['Start at the first number. To add a positive, walk right. To add a negative, walk left.'],
      example: { ask: '3 + (-7)', steps: ['Start at 3.', 'Walk 7 steps left: past 0 and on to -4.', '3 + (-7) = -4'] } },
    { h: 'Subtracting a negative', p: ['Subtracting undoes adding, so it walks the other way. Taking away a debt makes you better off: 5 - (-3) is the same as 5 + 3, which is 8.'] },
    { h: 'Multiplying and dividing', p: ['Same signs give a positive answer. Different signs give a negative one. So (-4) × (-3) = 12, and (-4) × 3 = -12. Division follows the same rule.'] },
  ],
  watch: '"Two negatives make a positive" is a rule for multiplying and dividing. It is not a rule for adding: -4 + (-3) is -7.',
  skills: [
    { id: 'add', title: 'Add', standard: '7.NS.A.1d', make(r) {
      const [a, b] = r.until(() => [r.int(-12, 12), r.int(-12, 12)], ([a, b]) => a && b && (a < 0 || b < 0) && a + b !== 0), s = a + b;
      return { ask: `${a} + ${p(b)} = ?`, answer: { value: val(s) }, hint: `Start at ${a} on the number line. Which way do you walk to add ${b}?`,
        steps: [`Start at ${a}.`, `Walk ${Math.abs(b)} step${Math.abs(b) > 1 ? 's' : ''} ${b < 0 ? 'left' : 'right'}.`, `You land on ${s}.`],
        mistakes: [
          a < 0 && b < 0 ? { value: val(-s), say: 'Two negatives make a positive only when you multiply or divide. Here you start below zero and walk further left.' }
            : { value: val(-s), say: 'The size is right, but check the sign. Which side of zero do you land on?' },
          { value: val(Math.abs(a) + Math.abs(b)), say: 'It looks like you ignored the negative sign. Use the number line to see which way to walk.' },
          { value: val(a - b), say: `It looks like you walked the wrong way. Adding a ${b < 0 ? 'negative' : 'positive'} means walking ${b < 0 ? 'left' : 'right'}.` }] };
    } },
    { id: 'subtract', title: 'Subtract', standard: '7.NS.A.1c', make(r) {
      const [a, b] = r.until(() => [r.int(-12, 12), r.chance(0.65) ? r.int(-10, -1) : r.int(1, 12)], ([a, b]) => a && (a < 0 || b < 0) && a !== b), s = a - b;
      return { ask: `${a} - ${p(b)} = ?`, answer: { value: val(s) }, hint: b < 0 ? 'Subtracting a negative is the same as adding a positive.' : `Start at ${a} and walk ${b} left.`,
        steps: b < 0 ? [`Subtracting ${b} is the same as adding ${-b}.`, `${a} + ${-b} = ${s}`] : [`Start at ${a} and walk ${b} step${b > 1 ? 's' : ''} left.`, `You land on ${s}.`],
        mistakes: [{ value: val(a + b), say: b < 0 ? `It looks like you subtracted ${-b}. Taking away a negative moves you to the right.` : 'It looks like you walked right. Subtracting a positive moves you to the left.' },
          { value: val(-s), say: 'The size is right, but check the sign. Which side of zero do you land on?' }] };
    } },
    { id: 'multiply', title: 'Multiply and divide', standard: '7.NS.A.2', make(r) {
      const a = r.int(2, 12) * r.sign(), b = r.until(() => r.int(2, 9) * r.sign(), (x) => a < 0 || x < 0), div = r.chance(0.4);
      const [x, y, s] = div ? [a * b, b, a] : [a, b, a * b], alike = (x < 0) === (y < 0);
      return { ask: `${p(x)} ${div ? '÷' : '×'} ${p(y)} = ?`, answer: { value: val(s) }, hint: 'Same signs give a positive answer. Different signs give a negative one.',
        steps: [`Without the signs: ${Math.abs(x)} ${div ? '÷' : '×'} ${Math.abs(y)} = ${Math.abs(s)}`, `The signs are ${alike ? 'the same' : 'different'}, so the answer is ${alike ? 'positive' : 'negative'}: ${s}`],
        mistakes: [{ value: val(-s), say: `The number is right, but check the sign. The two signs here are ${alike ? 'the same' : 'different'}.` },
          { value: val(x + y), say: `It looks like you added. This question asks you to ${div ? 'divide' : 'multiply'}.` }] };
    } },
    { id: 'mixed', title: 'More than one step', standard: '7.NS.A.3', make(r) {
      const [a, b, c] = r.until(() => [r.int(-10, 10), r.int(-6, 6), r.int(-6, 6)], ([a, b, c]) => a && Math.abs(b) > 1 && Math.abs(c) > 1 && (b < 0) !== (c < 0 && r.chance(0.5)) && (a < 0 || b < 0 || c < 0) && a + b !== 0);
      const m = b * c, s = a + m;
      return { ask: `${a} + ${p(b)} × ${p(c)} = ?`, answer: { value: val(s) }, hint: 'Multiply before you add.',
        steps: [`Multiply first: ${p(b)} × ${p(c)} = ${m}`, `Then add: ${a} + ${p(m)} = ${s}`],
        mistakes: [{ value: val((a + b) * c), say: 'It looks like you worked from left to right. Multiplying comes before adding.' },
          { value: val(a - m), say: `Check the sign of ${p(b)} × ${p(c)}.` },
          { value: val(m), say: `${m} is the multiplying part. Now add it to ${a}.` }] };
    } },
  ],
};
