import { val, showLinear } from '../engine.js';
const sup = { 2: '²', 3: '³', 4: '⁴', 5: '⁵' };
const lin = (a, b) => ({ kind: 'linear', a, b });

export default {
  id: 'expressions', title: 'Expressions', color: '#7A4FB5', on: '#fff', model: 'areaModel',
  blurb: 'Use letters for numbers, and tidy up what you write.',
  lesson: [
    { h: 'A letter stands for a number', p: [
      'In 3x + 5, the letter x is a number you do not know yet, or one that can change. 3x means 3 **times** x.',
      'If x is 4, then 3x + 5 is 3 × 4 + 5 = 17.'] },
    { h: 'Powers', p: ['A small raised number tells you how many times to multiply. 2⁴ means 2 × 2 × 2 × 2, which is 16. It does not mean 2 × 4.'] },
    { h: 'Like terms', p: ['You can add 3 bags and 2 bags to get 5 bags, but 3 bags and 2 loose apples stay separate. In the same way, 3x + 2x = 5x, but 3x + 2 cannot be made any shorter.'],
      example: { ask: 'Simplify 4x + 7 + 2x - 3', steps: ['Terms with x: 4x + 2x = 6x', 'Plain numbers: 7 - 3 = 4', 'So it is 6x + 4'] } },
    { h: 'Multiplying out parentheses', p: ['3(x + 4) means 3 lots of everything inside: 3 lots of x and 3 lots of 4. That gives 3x + 12. The model above shows why, as the area of a rectangle.'] },
  ],
  watch: '3(x + 4) is not 3x + 4. The 3 multiplies everything inside the parentheses.',
  skills: [
    { id: 'powers', title: 'Powers', standard: '6.EE.A.1', make(r) {
      const [a, n] = r.pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2], [10, 3]]);
      const b = r.chance(0.5) ? r.int(1, 9) : 0, v = a ** n;
      const tail = b ? ` + ${b}` : '';
      return { ask: `${a}${sup[n]}${tail} = ?`, answer: { value: val(v + b) }, hint: `${a}${sup[n]} means ${Array(n).fill(a).join(' × ')}.`,
        steps: [`${a}${sup[n]} = ${Array(n).fill(a).join(' × ')} = ${v}`, ...(b ? [`${v} + ${b} = ${v + b}`] : [])],
        mistakes: [{ value: val(a * n + b), say: `It looks like you did ${a} × ${n}. The small number tells you how many ${a}s to multiply together.` },
          ...(b ? [{ value: val((a + b) ** n), say: 'Work out the power first, then add.' }] : [])] };
    } },
    { id: 'evaluate', title: 'Put a number in for x', standard: '6.EE.A.2c', make(r) {
      const x = r.int(2, 9), a = r.int(2, 9);
      if (r.chance(0.35)) {
        const b = r.until(() => r.int(1, 8), (v) => v !== x), plus = r.chance(0.5) || b > x, t = plus ? x + b : x - b;
        return { ask: `What is ${a}(x ${plus ? '+' : '-'} ${b}) when x = ${x}?`, answer: { value: val(a * t) }, hint: 'Do the part inside the parentheses first.',
          steps: [`Put ${x} in for x: ${a}(${x} ${plus ? '+' : '-'} ${b})`, `${a} × ${t} = ${a * t}`],
          mistakes: [{ value: val(plus ? a * x + b : a * x - b), say: `The ${a} multiplies everything in the parentheses, so work out ${x} ${plus ? '+' : '-'} ${b} first.` },
            { value: val(t), say: `That is the part in the parentheses. Now multiply by ${a}.` }] };
      }
      const b = r.int(1, 12) * (a * x > 14 ? r.sign() : 1), s = a * x + b;
      return { ask: `What is ${showLinear(a, b)} when x = ${x}?`, answer: { value: val(s) }, hint: `${a}x means ${a} times x.`,
        steps: [`${a}x = ${a} × ${x} = ${a * x}`, `${a * x} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${s}`],
        mistakes: [{ value: val(a * 10 + x + b), say: `It looks like you wrote ${x} next to ${a} to make ${a}${x}. ${a}x means ${a} times x.` },
          { value: val(a + x + b), say: `It looks like you added ${a} and ${x}. ${a}x means ${a} times x.` },
          { value: val(a * (x + b)), say: `Multiply ${a} by ${x} first, then deal with the ${Math.abs(b)}.` }] };
    } },
    { id: 'combine', title: 'Combine like terms', standard: '7.EE.A.1', make(r) {
      const [a, b, c, d] = r.until(() => [r.int(2, 9), r.int(1, 9), r.int(1, 8) * r.sign(), r.int(1, 9) * r.sign()], ([a, b, c, d]) => a + c > 0 && b + d !== 0 && (c > 0 || d > 0));
      const t = (n, v = '') => `${n < 0 ? '-' : '+'} ${Math.abs(n) === 1 && v ? '' : Math.abs(n)}${v}`;
      const A = a + c, B = b + d;
      return { ask: `Simplify ${a}x + ${b} ${t(c, 'x')} ${t(d)}`, answer: lin(A, B), hint: 'Put the terms with x together. Then put the plain numbers together.',
        steps: [`Terms with x: ${a}x ${t(c, 'x')} = ${showLinear(A, 0)}`, `Plain numbers: ${b} ${t(d)} = ${B}`, `So it is ${showLinear(A, B)}.`],
        mistakes: [{ ...lin(A + B, 0), say: `It looks like you joined ${showLinear(A, 0)} and ${B}. Terms with x and plain numbers are different things, so they stay separate.` },
          { ...lin(a - c, B), say: 'Check the sign in front of the second x term.' },
          { ...lin(A, b - d), say: 'Check the sign in front of the last number.' }] };
    } },
    { id: 'expand', title: 'Multiply out parentheses', standard: '7.EE.A.1', make(r) {
      const a = r.int(2, 9) * (r.chance(0.3) ? -1 : 1), b = r.pick([1, 1, 2, 3, 4]), c = r.int(1, 9) * r.sign();
      return { ask: `Multiply out ${a}(${showLinear(b, c)})`, answer: lin(a * b, a * c), hint: `Multiply ${a} by each term inside the parentheses.`,
        steps: [`${a} × ${showLinear(b, 0)} = ${showLinear(a * b, 0)}`, `${a} × ${c < 0 ? `(${c})` : c} = ${a * c}`, `So it is ${showLinear(a * b, a * c)}.`],
        mistakes: [{ ...lin(a * b, c), say: `You multiplied the first term. The ${a} has to multiply ${c} as well.` },
          { ...lin(a * b, -a * c), say: 'Check the sign of the plain number.' },
          { ...lin(b, a * c), say: `The ${a} has to multiply the x term as well.` }] };
    } },
  ],
};
