import { val, show } from '../engine.js';
const sorted = (l) => [...l].sort((a, b) => a - b);
const f = (a, b) => `{${a}/${b}}`;

export default {
  id: 'data', title: 'Data and chance', color: '#8A5A3B', on: '#fff', model: 'dotPlot',
  blurb: 'Find the middle of a messy list, and predict what is likely.',
  lesson: [
    { h: 'Mean: share it out equally', p: ['The mean is what everyone would get if the total were shared equally. Add all the values, then divide by how many there are.'],
      example: { ask: 'The mean of 4, 9, 2 and 5', steps: ['4 + 9 + 2 + 5 = 20', '20 ÷ 4 = 5'] } },
    { h: 'Median: the one in the middle', p: ['Put the values in order and find the middle one. If two are in the middle, go halfway between them. One very large value pulls the mean up but hardly moves the median. Try it in the model above.'] },
    { h: 'Probability', p: ['When every outcome is equally likely, the probability is the number of outcomes you want over the number of **all** outcomes. With 3 red and 5 blue marbles in a bag, the chance of red is {3/8}.'] },
    { h: 'Predicting', p: ['If the chance is {3/8} and you try 80 times, expect about {3/8} of 80, which is 30. You will rarely get exactly 30, but it should be close.'] },
  ],
  watch: 'With 3 red and 5 blue marbles, the chance of red is not {3/5}. The bottom number counts every marble, including the red ones.',
  skills: [
    { id: 'mean', title: 'Mean', standard: '6.SP.B.5c', make(r) {
      const n = r.int(4, 5), l = r.until(() => Array.from({ length: n }, () => r.int(1, 20)), (l) => l.reduce((a, b) => a + b) % n === 0 && new Set(l).size > 2);
      const t = l.reduce((a, b) => a + b), s = sorted(l), med = n % 2 ? val(s[2]) : val(s[1] + s[2], 2);
      return { ask: `Find the mean of ${l.join(', ')}.`, answer: { value: val(t / n) }, hint: `Add them all up, then divide by ${n}.`,
        steps: [`${l.join(' + ')} = ${t}`, `${t} ÷ ${n} = ${t / n}`],
        mistakes: [{ value: val(t), say: `That is the total. Now share it equally between ${n}.` }, { value: med, say: 'That is the median, the one in the middle. For the mean, add them all and divide.' }] };
    } },
    { id: 'median', title: 'Median', standard: '6.SP.B.5c', make(r) {
      const n = r.pick([5, 5, 6, 7]);
      const l = r.until(() => Array.from({ length: n }, () => r.int(1, 25)), (l) => new Set(l).size === n && String(l) !== String(sorted(l)));
      const mid = (a) => (n % 2 ? val(a[(n - 1) / 2]) : val(a[n / 2 - 1] + a[n / 2], 2)), s = sorted(l), v = mid(s);
      return { ask: `Find the median of ${l.join(', ')}.`, answer: { value: v, decimal: true }, hint: 'Put the numbers in order first.',
        steps: [`In order: ${s.join(', ')}`, n % 2 ? `The middle one is ${show(v)}.` : `The middle two are ${s[n / 2 - 1]} and ${s[n / 2]}. Halfway between them is ${show(v, true)}.`],
        mistakes: [{ value: mid(l), say: 'That is the middle of the list as it was written. Put the numbers in order first.' },
          { value: val(l.reduce((a, b) => a + b), n), say: 'That is the mean. For the median, put them in order and find the middle.' },
          ...(n % 2 ? [] : [{ value: val(s[n / 2 - 1]), say: 'There are two numbers in the middle. Go halfway between them.' }, { value: val(s[n / 2]), say: 'There are two numbers in the middle. Go halfway between them.' }])] };
    } },
    { id: 'probability', title: 'Probability', standard: '7.SP.C.7', make(r) {
      const [a, b, c] = r.until(() => [r.int(1, 8), r.int(1, 8), r.int(1, 6)], ([a, b, c]) => a !== b), t = a + b + c, not = r.chance(0.35);
      const [x, y, z] = r.shuffle(['red', 'blue', 'green', 'yellow']), w = not ? t - a : a;
      return { ask: `A bag holds ${a} ${x}, ${b} ${y} and ${c} ${z} marbles. You take one without looking. What is the probability that it is ${not ? '**not** ' : ''}${x}?`,
        answer: { value: val(w, t) }, hint: `How many marbles are there altogether? How many are ${not ? 'not ' : ''}${x}?`,
        steps: [`Altogether: ${a} + ${b} + ${c} = ${t} marbles`, `${not ? `Not ${x}: ${b} + ${c} = ${w}` : `${x[0].toUpperCase() + x.slice(1)}: ${a}`}`, `The probability is ${f(w, t)}${show(val(w, t)) !== f(w, t) ? ` = ${show(val(w, t))}` : ''}.`],
        mistakes: [{ value: val(w, t - w), say: 'It looks like you compared the marbles you want with the ones you do not. The bottom number should be all the marbles.' },
          { value: val(t - w, t), say: not ? `That is the chance of ${x}. The question asks for not ${x}.` : `That is the chance that it is not ${x}.` },
          { value: val(1, 3), say: 'There are three colors, but they are not equally likely. Count the marbles instead.' }] };
    } },
    { id: 'expected', title: 'Predict a result', standard: '7.SP.C.6', make(r) {
      const n = r.pick([4, 5, 6, 8, 10]), k = r.int(2, n - 1), m = r.int(3, 12) * (n < 6 ? 5 : 2), N = n * m;
      return { ask: `A spinner has ${n} equal parts, and ${k} of them are blue. You spin it ${N} times. About how many times should it land on blue?`,
        answer: { value: val(k * m) }, hint: `The chance of blue is ${f(k, n)}. Find that fraction of ${N}.`,
        steps: [`The chance of blue is ${f(k, n)}.`, `${N} ÷ ${n} = ${m}, and ${m} × ${k} = ${k * m}`],
        mistakes: [{ value: val(m), say: `That is for one part of the spinner. ${k} parts are blue.` }, { value: val(N, k), say: `It looks like you divided by ${k}. Find ${f(k, n)} of ${N} instead.` },
          { value: val(N - k * m), say: 'That is how many times it should land on the other parts.' }] };
    } },
  ],
};
