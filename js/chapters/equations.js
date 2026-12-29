import { val, showLinear } from '../engine.js';

export default {
  id: 'equations', title: 'Equations', color: '#F08A24', on: '#1B2A4A', model: 'balance',
  blurb: 'Keep the scale balanced until x is on its own.',
  lesson: [
    { h: 'An equation is a balanced scale', p: [
      'The equals sign says both sides weigh the same. You can do anything you like to one side, as long as you do exactly the same to the other.',
      'The goal is to get x alone. Undo whatever has been done to it, one step at a time.'] },
    { h: 'Two steps', p: ['Deal with the added or subtracted number first. Then divide.'],
      example: { ask: '3x + 4 = 19', steps: ['Take 4 from both sides: 3x = 15', 'Divide both sides by 3: x = 5', 'Check: 3 × 5 + 4 = 19'] } },
    { h: 'When x is on both sides', p: ['Take the smaller number of x\'s away from both sides. For 5x + 2 = 3x + 10, take 3x from both sides to get 2x + 2 = 10. Now it is an ordinary two-step equation, and x = 4.'] },
    { h: 'From words to an equation', p: ['Choose x to be the thing you want to know. Then write the story as an equation. "Three notebooks and a $4 pen cost $19" becomes 3x + 4 = 19.'] },
  ],
  watch: 'Always do the same thing to both sides. And check your answer: put it back in for x and see if the two sides match.',
  skills: [
    { id: 'one-step', title: 'One step', standard: '6.EE.B.7', make(r) {
      const x = r.int(2, 15), a = r.int(2, 12), t = r.int(1, 4);
      const T = [null,
        { ask: `x + ${a} = ${x + a}`, step: `Take ${a} from both sides: x = ${x + a} - ${a} = ${x}`, wrong: x + 2 * a, hint: `What undoes adding ${a}?`, say: `It looks like you added ${a}. To undo adding, subtract.` },
        { ask: `x - ${a} = ${x - a}`, step: `Add ${a} to both sides: x = ${x - a} + ${a} = ${x}`, wrong: x - 2 * a, hint: `What undoes subtracting ${a}?`, say: `It looks like you subtracted ${a}. To undo subtracting, add.` },
        { ask: `${a}x = ${a * x}`, step: `Divide both sides by ${a}: x = ${a * x} ÷ ${a} = ${x}`, wrong: a * x - a, hint: `${a}x means ${a} times x. What undoes that?`, say: `It looks like you subtracted ${a}. ${a}x means ${a} times x, so divide.` },
        { ask: `{x/${a}} = ${x}`, step: `Multiply both sides by ${a}: x = ${x} × ${a} = ${x * a}`, value: x * a, wrong: x + a, hint: `x has been divided by ${a}. What undoes that?`, say: `It looks like you added ${a}. x was divided by ${a}, so multiply.` }][t];
      return { ask: `Solve ${T.ask}`, before: 'x =', answer: { value: val(T.value ?? x) }, hint: T.hint, steps: [T.step],
        mistakes: [{ value: val(T.wrong), say: T.say }, ...(t === 4 ? [{ value: val(x, a), say: `It looks like you divided. x was already divided by ${a}, so multiply to undo it.` }] : [])] };
    } },
    { id: 'two-step', title: 'Two steps', standard: '7.EE.B.4a', make(r) {
      const x = r.until(() => r.int(-6, 12), (v) => v !== 0 && v !== 1), a = r.int(2, 9), b = r.int(1, 12) * r.sign(), c = a * x + b, B = Math.abs(b);
      return { ask: `Solve ${showLinear(a, b)} = ${c}`, before: 'x =', answer: { value: val(x) }, hint: `First undo the ${b < 0 ? '-' : '+'} ${B}.`,
        steps: [`${b < 0 ? `Add ${B} to` : `Take ${B} from`} both sides: ${a}x = ${c - b}`, `Divide both sides by ${a}: x = ${x}`],
        mistakes: [{ value: val(c - b), say: `${c - b} is the value of ${a}x. One more step: divide by ${a}.` },
          { value: val(c + b, a), say: `Check the first step. To undo ${b < 0 ? 'subtracting' : 'adding'} ${B}, ${b < 0 ? 'add' : 'subtract'} it on both sides.` },
          { value: val(c - b - a), say: `It looks like you subtracted ${a} at the end. ${a}x means ${a} times x, so divide.` }] };
    } },
    { id: 'both-sides', title: 'x on both sides', standard: '8.EE.C.7b', make(r) {
      const x = r.until(() => r.int(-5, 10), (v) => v !== 0), c = r.int(2, 6), k = r.int(2, 5), a = c + k, b = r.int(1, 12) * r.sign(), d = k * x + b;
      return { ask: `Solve ${showLinear(a, b)} = ${showLinear(c, d)}`, before: 'x =', answer: { value: val(x) }, hint: `Take ${c}x from both sides first.`,
        steps: [`Take ${c}x from both sides: ${showLinear(k, b)} = ${d}`, `${b < 0 ? `Add ${-b} to` : `Take ${b} from`} both sides: ${k}x = ${d - b}`, `Divide both sides by ${k}: x = ${x}`],
        mistakes: [{ value: val(d - b, a + c), say: `It looks like you added the x terms. Take ${c}x away from both sides instead.` },
          { value: val(d - b), say: `${d - b} is the value of ${k}x. One more step: divide by ${k}.` },
          { value: val(d + b, k), say: `Check how you moved the ${Math.abs(b)}. Do the opposite of what is there.` }] };
    } },
    { id: 'words', title: 'Word problems', standard: '7.EE.B.3', make(r) {
      const x = r.int(3, 15), a = r.int(2, 8), b = r.until(() => r.int(2, 15), (v) => v !== x), c = a * x + b, who = r.name();
      const s = r.pick([
        { ask: `${who} buys ${a} notebooks at the same price and a $${b} pen. The total is $${c}. How much is one notebook?`, prefix: '$' },
        { ask: `A taxi charges $${b} to start and then a fixed price per kilometer. A ${a} km trip costs $${c}. What is the price per kilometer?`, prefix: '$' },
        { ask: `${who} has ${b} stickers and buys ${a} full packs. Now there are ${c} stickers. How many are in one pack?` }]);
      return { ...s, answer: { value: val(x) }, hint: `Call the thing you want to know x. Then ${a}x + ${b} = ${c}.`,
        steps: [`${a}x + ${b} = ${c}`, `Take ${b} from both sides: ${a}x = ${c - b}`, `Divide both sides by ${a}: x = ${x}`],
        mistakes: [{ value: val(c - b), say: `That is the amount for all ${a}. Divide to find the amount for one.` },
          { value: val(c, a), say: `It looks like you divided everything by ${a}. Take off the ${b} first, because it is not part of the ${a}.` },
          { value: val(c + b, a), say: `The ${b} is already inside the total, so subtract it.` }] };
    } },
  ],
};
