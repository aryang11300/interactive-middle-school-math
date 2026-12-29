import { val, show, lcm, gcd } from '../engine.js';
const f = (a, b) => `{${a}/${b}}`;

export default {
  id: 'fractions', title: 'Fractions', color: '#C8323C', on: '#fff', model: 'fractionBars',
  blurb: 'Cut, compare, add and divide parts of a whole.',
  lesson: [
    { h: 'A fraction is a count of equal pieces', p: [
      'In {3/4}, the bottom number says the whole was cut into 4 equal pieces. The top number says you have 3 of them.',
      'Cut every piece in half and you have twice as many pieces, each half the size: {3/4} = {6/8}. The amount has not changed. Going the other way, dividing the top and bottom by the same number, is called **simplifying**.'] },
    { h: 'To add, make the pieces the same size', p: [
      'You cannot count thirds and halves together, because the pieces are different sizes. Cut both into sixths first.'],
      example: { ask: '{1/2} + {1/3}', steps: ['6 is a multiple of both 2 and 3, so use sixths.', '{1/2} = {3/6} and {1/3} = {2/6}', '{3/6} + {2/6} = {5/6}'] } },
    { h: 'Multiplying and dividing', p: [
      'To multiply, multiply the tops and multiply the bottoms. {1/2} × {3/4} means "half of {3/4}", which is {3/8}.',
      'Dividing asks "how many of these fit?" There are 6 eighths in {3/4}, so {3/4} ÷ {1/8} = 6. The shortcut is to flip the second fraction and multiply: {3/4} × {8/1} = {24/4} = 6.'] },
  ],
  watch: '{1/2} + {1/3} is not {2/5}. Adding the bottoms would give less than the {1/2} you started with.',
  skills: [
    { id: 'simplify', title: 'Simplify a fraction', standard: '4.NF.A.1', make(r) {
      const [p, q] = r.until(() => { const q = r.int(2, 9); return [r.int(1, q - 1), q]; }, ([p, q]) => gcd(p, q) === 1);
      const k = r.int(2, 9);
      return { ask: `Write ${f(p * k, q * k)} in its simplest form.`,
        answer: { value: val(p, q), lowest: true },
        hint: `Look for a number that divides both ${p * k} and ${q * k} exactly.`,
        steps: [`${k} divides both ${p * k} and ${q * k}.`, `${p * k} ÷ ${k} = ${p} and ${q * k} ÷ ${k} = ${q}`, `The answer is ${f(p, q)}.`],
        mistakes: [
          { value: val(p, q * k), say: 'It looks like you divided only the top. Whatever you do to the top, do to the bottom too.' },
          { value: val(p * k, q), say: 'It looks like you divided only the bottom. Whatever you do to the bottom, do to the top too.' }] };
    } },
    { id: 'add', title: 'Add and subtract', standard: '5.NF.A.1', make(r) {
      const plus = r.chance(0.6);
      const [a, b, c, d] = r.until(() => { const b = r.int(2, 8), d = r.int(2, 8); return [r.int(1, b - 1), b, r.int(1, d - 1), d]; },
        ([a, b, c, d]) => b !== d && gcd(a, b) === 1 && gcd(c, d) === 1 && lcm(b, d) <= 40 && a * d > c * b);
      const L = lcm(b, d), A = a * L / b, C = c * L / d, top = plus ? A + C : A - C, o = plus ? '+' : '-';
      // Show a fraction whose bottom really changes: in {7/8} + {1/2} that is {1/2}, not {7/8}.
      const changed = L !== b ? `${f(a, b)} is ${f(A, L)}` : `${f(c, d)} is ${f(C, L)}`;
      const m = plus ? [
        { value: val(a + c, b + d), say: `It looks like you added the bottoms as well. ${f(1, b)} and ${f(1, d)} are different-sized pieces, so first cut both into the same size.` },
        { value: val(a + c, L), say: `You found the new bottom, ${L}, but the tops need to change too. ${changed}.` },
      ] : [
        ...(b !== d ? [{ value: val(a - c, b - d), say: 'It looks like you subtracted the bottoms as well. First cut both fractions into pieces of the same size.' }] : []),
        { value: val(a - c, L), say: `You found the new bottom, ${L}, but the tops need to change too. ${changed}.` },
        { value: val(A + C, L), say: 'That is the sum. This question asks you to subtract.' }];
      return { ask: `${f(a, b)} ${o} ${f(c, d)} = ?`, answer: { value: val(top, L) },
        hint: `Find a number that is a multiple of both ${b} and ${d}. Use it as the bottom of both fractions.`,
        steps: [`${L} is a multiple of both ${b} and ${d}.`, `${f(a, b)} = ${f(A, L)} and ${f(c, d)} = ${f(C, L)}`,
          `${f(A, L)} ${o} ${f(C, L)} = ${f(top, L)}${same(top, L)}`], mistakes: m };
    } },
    { id: 'multiply', title: 'Multiply', standard: '5.NF.B.4', make(r) {
      const [a, b, c, d] = r.until(() => { const b = r.int(2, 9), d = r.int(2, 9); return [r.int(1, b - 1), b, r.int(1, d - 1), d]; },
        ([a, b, c, d]) => gcd(a, b) === 1 && gcd(c, d) === 1);
      const words = r.chance(0.4);
      return { ask: words ? `A garden is ${f(c, d)} vegetables. ${f(a, b)} of the vegetable part is beans. What fraction of the garden is beans?` : `${f(a, b)} × ${f(c, d)} = ?`,
        answer: { value: val(a * c, b * d) }, hint: 'Multiply the tops together, then multiply the bottoms together.',
        steps: [`Tops: ${a} × ${c} = ${a * c}`, `Bottoms: ${b} × ${d} = ${b * d}`, `${f(a * c, b * d)}${same(a * c, b * d)}`],
        mistakes: [
          { value: val(a * d, b * c), say: 'It looks like you flipped the second fraction. That is for dividing. To multiply, go straight across.' },
          { value: val(a * d + b * c, b * d), say: 'That is the sum of the two fractions. This question asks you to multiply.' },
          { value: val(a + c, b + d), say: 'It looks like you added across. Multiply the tops, then multiply the bottoms.' }] };
    } },
    { id: 'divide', title: 'Divide', standard: '6.NS.A.1', make(r) {
      const words = r.chance(0.4);
      let a, b, c, d, ask;
      if (words) {
        d = r.pick([6, 8, 10, 12]); c = 1; b = r.pick([2, 3, 4, 5, 6].filter((x) => d % x === 0 && x < d));
        a = r.until(() => r.int(1, b - 1), (x) => gcd(x, b) === 1);
        ask = `A ribbon is ${f(a, b)} of a meter long. How many pieces of ${f(c, d)} of a meter can you cut from it?`;
      } else {
        [a, b, c, d] = r.until(() => { const b = r.int(2, 8), d = r.int(2, 8); return [r.int(1, b - 1), b, r.int(1, d - 1), d]; },
          ([a, b, c, d]) => gcd(a, b) === 1 && gcd(c, d) === 1 && a * d !== b * c);
        ask = `${f(a, b)} ÷ ${f(c, d)} = ?`;
      }
      return { ask, answer: { value: val(a * d, b * c) },
        hint: `Dividing by ${f(c, d)} is the same as multiplying by ${f(d, c)}.`,
        steps: [`Flip the second fraction: ${f(c, d)} becomes ${f(d, c)}.`, `${f(a, b)} × ${f(d, c)} = ${f(a * d, b * c)}${same(a * d, b * c)}`],
        mistakes: [
          { value: val(a * c, b * d), say: 'It looks like you multiplied without flipping the second fraction.' },
          { value: val(b * c, a * d), say: 'It looks like you flipped the first fraction. Keep the first one and flip the second.' }] };
    } },
  ],
};
// Adds " = simpler form" when a fraction can be simplified.
function same(n, d) { return gcd(n, d) > 1 ? ` = ${show(val(n, d))}` : ''; }
