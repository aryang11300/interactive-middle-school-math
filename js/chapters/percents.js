import { val, money } from '../engine.js';
const dec = (x) => String(+x.toFixed(4));

export default {
  id: 'percents', title: 'Decimals and percents', color: '#F2B81F', on: '#1B2A4A', model: 'percentGrid',
  blurb: 'Three ways to write the same amount, and how discounts work.',
  lesson: [
    { h: 'Percent means "out of 100"', p: [
      '35% is 35 out of every 100. As a fraction that is {35/100}, and as a decimal it is 0.35. They are three names for one amount.',
      'To turn a decimal into a percent, multiply by 100. To turn a percent into a decimal, divide by 100. So 0.07 is 7%, and 70% is 0.7.'] },
    { h: 'Finding a percent of something', p: ['Start with 10%, because you only need to divide by 10. Then build the percent you want.'],
      example: { ask: '35% of 60', steps: ['10% of 60 is 6', '30% is 3 × 6 = 18, and 5% is half of 6, which is 3', '35% of 60 = 18 + 3 = 21'] } },
    { h: 'Prices that go up or down', p: [
      'A 20% discount takes off 20% of the price. Find that amount, then subtract it.',
      'There is a quicker way: if 20% comes off, 80% is left. So a $50 shirt costs 0.8 × 50 = $40.'] },
    { h: 'Multiplying decimals', p: ['Multiply as if there were no decimal points, then count the decimal places. 0.4 × 0.03 has three places in total, and 4 × 3 = 12, so the answer is 0.012.'] },
  ],
  watch: 'A 20% discount is not $20 off. It depends on the price: 20% of $50 is $10.',
  skills: [
    { id: 'decimals', title: 'Multiply decimals', standard: '6.NS.B.3', make(r) {
      // 10 is left out: 10 tenths shows as 1, so its decimal places could not be counted.
      const a = r.until(() => r.int(2, 12), (x) => x !== 10), b = r.int(2, 9), pa = r.int(1, 2), pb = r.int(0, 2), P = pa + pb;
      const A = a / 10 ** pa, B = b / 10 ** pb, n = a * b;
      return { ask: `${dec(A)} × ${dec(B)} = ?`, answer: { value: val(n, 10 ** P), decimal: true },
        hint: `Work out ${a} × ${b} first. Then count the decimal places in the question.`,
        steps: [`${a} × ${b} = ${n}`, `The question has ${P} decimal place${P > 1 ? 's' : ''} in total.`, `So the answer is ${dec(n / 10 ** P)}.`],
        mistakes: [
          { value: val(n), say: `${a} × ${b} is right. Now put the decimal point back: count the decimal places in the question.` },
          { value: val(n, 10 ** (P - 1)), say: 'The digits are right, but the decimal point is one place out. Count the decimal places in both numbers.' },
          { value: val(n, 10 ** (P + 1)), say: 'The digits are right, but the decimal point is one place out. Count the decimal places in both numbers.' }] };
    } },
    { id: 'convert', title: 'Change between forms', standard: '6.RP.A.3c', make(r) {
      const type = r.int(1, 3);
      if (type === 1) {
        const p = r.pick([3, 4, 5, 6, 7, 8, 9, 12, 24, 35, 40, 48, 60, 72, 80, 95]);
        return { ask: `Write ${dec(p / 100)} as a percent.`, unit: '%', answer: { value: val(p) }, hint: 'Percent means out of 100, so multiply by 100.',
          steps: [`${dec(p / 100)} × 100 = ${p}`, `So ${dec(p / 100)} is ${p}%.`],
          mistakes: [{ value: val(p, 10), say: 'It looks like you multiplied by 10. Percent means out of 100, so multiply by 100.' },
            { value: val(p * 10), say: 'It looks like you multiplied by 1,000. Percent means out of 100, so multiply by 100.' },
            { value: val(p, 100), say: 'That is still the decimal. Multiply it by 100 to get the percent.' }] };
      }
      if (type === 2) {
        const p = r.pick([2, 5, 6, 8, 9, 15, 28, 30, 45, 50, 64, 70, 90]);
        return { ask: `Write ${p}% as a decimal.`, answer: { value: val(p, 100), decimal: true }, hint: 'Percent means out of 100, so divide by 100.',
          steps: [`${p} ÷ 100 = ${dec(p / 100)}`],
          mistakes: [{ value: val(p, 10), say: 'It looks like you divided by 10. Percent means out of 100, so divide by 100.' },
            { value: val(p, 1000), say: 'It looks like you divided by 1,000. Percent means out of 100, so divide by 100.' }] };
      }
      const d = r.pick([2, 4, 5, 10, 20, 25]), n = r.until(() => r.int(1, d - 1), (x) => x % 2 || d % 2), k = 100 / d;
      return { ask: `Write {${n}/${d}} as a percent.`, unit: '%', answer: { value: val(n * k) }, hint: `What do you multiply ${d} by to get 100?`,
        steps: [`${d} × ${k} = 100, so multiply top and bottom by ${k}.`, `{${n}/${d}} = {${n * k}/100} = ${n * k}%`],
        mistakes: [{ value: val(k), say: `That is {1/${d}} as a percent. You need ${n} of those.` },
          { value: val(Number(`${n}${d}`)), say: 'You cannot just put the two numbers side by side. Change the bottom of the fraction to 100 first.' }] };
    } },
    { id: 'percent-of', title: 'Percent of an amount', standard: '6.RP.A.3c', make(r) {
      const p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), n = r.until(() => r.int(2, 30) * 10, (x) => (x * p) % 100 === 0);
      const a = n * p / 100;
      return { ask: r.chance(0.4) ? `${n} students go to a school. ${p}% of them walk there. How many walk?` : `What is ${p}% of ${n}?`,
        answer: { value: val(a) }, hint: `10% of ${n} is ${n / 10}. Use that to build ${p}%.`,
        steps: [`${p}% as a decimal is ${dec(p / 100)}.`, `${dec(p / 100)} × ${n} = ${a}`],
        mistakes: [{ value: val(n, p), say: `It looks like you divided by ${p}. That only works for 10%. Try finding 10% first.` },
          { value: val(n - a), say: `That is what is left after taking ${p}% away. The question asks for the ${p}% itself.` },
          { value: val(n - p), say: `It looks like you subtracted ${p}. A percent is a share of ${n}, not an amount to take off.` },
          { value: val(n * p), say: `Percent means out of 100, so divide ${n * p} by 100.` }] };
    } },
    { id: 'change', title: 'Discounts and increases', standard: '7.RP.A.3', make(r) {
      const p = r.pick([5, 10, 15, 20, 25, 30, 40, 50]), n = r.pick([20, 24, 30, 36, 40, 50, 60, 80, 90, 120]);
      const off = r.chance(0.6), c = n * p / 100, a = off ? n - c : n + c;
      const thing = r.pick(['A backpack', 'A pair of shoes', 'A jacket', 'A bicycle helmet']);
      return { ask: off ? `${thing} costs $${n}. It is on sale for ${p}% off. What is the sale price?` : `${thing} costs $${n}. The price goes up by ${p}%. What is the new price?`,
        prefix: '$', answer: { value: val(a), decimal: true }, hint: `First find ${p}% of $${n}. Then ${off ? 'take it off' : 'add it on'}.`,
        steps: [`${p}% of $${n} is ${money(c)}.`, `$${n} ${off ? '-' : '+'} ${money(c)} = ${money(a)}`],
        mistakes: [{ value: val(c), say: `${money(c)} is the ${off ? 'discount' : 'increase'}. Now ${off ? 'take it off' : 'add it to'} the price.` },
          { value: val(off ? n + c : n - c), say: off ? 'A discount makes the price go down, not up.' : 'The price goes up here, not down.' },
          { value: val(off ? n - p : n + p), say: `It looks like you ${off ? 'took off' : 'added'} $${p}. ${p}% means ${p} out of every 100, so find ${p}% of $${n} first.` }] };
    } },
  ],
};
