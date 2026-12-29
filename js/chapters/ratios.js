import { val, money } from '../engine.js';

export default {
  id: 'ratios', title: 'Ratios and rates', color: '#2B8A4E', on: '#fff', model: 'doubleLine',
  blurb: 'Scale recipes, compare speeds and read maps.',
  lesson: [
    { h: 'A ratio compares two amounts', p: [
      'If a drink uses 2 cups of juice for every 5 cups of water, the ratio of juice to water is 2 : 5. Order matters: 5 : 2 would be a very different drink.',
      'Double the recipe and you need 4 cups of juice and 10 of water. 2 : 5 and 4 : 10 are **equivalent ratios**. You get one from the other by multiplying both parts by the same number.'] },
    { h: 'The amount for one', p: ['A **unit rate** tells you how much goes with 1. It makes almost every rate question easy, because you can multiply it up to any amount.'],
      example: { ask: '4 pens cost $6. What do 10 pens cost?', steps: ['1 pen costs 6 ÷ 4 = $1.50', '10 pens cost 10 × 1.50 = $15'] } },
    { h: 'Maps and scale drawings', p: ['On a map with a scale of 1 cm to 5 km, every centimeter stands for 5 km. From map to real life, multiply by 5. From real life to map, divide by 5.'] },
  ],
  watch: 'Ratios grow by multiplying, not adding. 2 : 5 is not the same as 4 : 7, even though 2 was added to both parts.',
  skills: [
    { id: 'equivalent', title: 'Equivalent ratios', standard: '6.RP.A.3a', make(r) {
      const a = r.int(2, 9), b = r.until(() => r.int(2, 9), (x) => x !== a), k = r.int(2, 9), first = r.chance(0.5);
      return { ask: first ? `${a} : ${b} = ? : ${b * k}` : `${a} : ${b} = ${a * k} : ?`, answer: { value: val(first ? a * k : b * k) },
        hint: first ? `What was ${b} multiplied by to get ${b * k}?` : `What was ${a} multiplied by to get ${a * k}?`,
        steps: [first ? `${b} × ${k} = ${b * k}` : `${a} × ${k} = ${a * k}`, `Do the same to the other part: ${first ? a : b} × ${k} = ${(first ? a : b) * k}`],
        mistakes: [{ value: val(first ? a + b * k - b : b + a * k - a), say: 'It looks like you added the same amount to both parts. Ratios grow by multiplying, so find what the part you know was multiplied by.' },
          { value: val(k), say: `${k} is what each part is multiplied by. Now use it on ${first ? a : b}.` }] };
    } },
    { id: 'unit-rate', title: 'Unit rates', standard: '6.RP.A.3b', make(r) {
      const u = r.int(2, 15), n = r.until(() => r.int(2, 9), (x) => x !== u), t = u * n, who = r.name();
      const s = r.pick([
        { ask: `${who} cycles ${t} km in ${n} hours at a steady speed. How many kilometers is that each hour?`, unit: 'km' },
        { ask: `${n} notebooks cost $${t}. How much does one notebook cost?`, prefix: '$' },
        { ask: `A tap fills ${t} liters in ${n} minutes. How many liters is that each minute?` },
        { ask: `${who} reads ${t} pages in ${n} days, the same number each day. How many pages is that each day?` }]);
      return { ...s, answer: { value: val(u) }, hint: `You know the amount for ${n}. Divide to find the amount for 1.`,
        steps: [`${t} ÷ ${n} = ${u}`],
        mistakes: [{ value: val(n, t), say: 'It looks like you divided the wrong way round. Which number do you want to share out?' },
          { value: val(t * n), say: 'It looks like you multiplied. The amount for 1 should be smaller than the total, so divide.' },
          { value: val(t - n), say: 'It looks like you subtracted. Share the total equally instead.' }] };
    } },
    { id: 'proportion', title: 'Scale up or down', standard: '7.RP.A.3', make(r) {
      const u = r.pick([1.5, 2, 2.5, 3, 4, 5]), n = r.pick([2, 4, 6, 8]), m = r.until(() => r.int(3, 14), (x) => x !== n && x * u % 1 === 0 && x * u !== u * n + x - n), t = u * n, a = u * m;
      const s = r.pick([
        { ask: `${n} tickets cost $${t}. What do ${m} tickets cost at the same price each?`, prefix: '$' },
        { ask: `A recipe for ${n} people uses ${t} potatoes. How many potatoes do you need for ${m} people?` },
        { ask: `A printer makes ${t} posters in ${n} minutes. How many does it make in ${m} minutes?` }]);
      return { ...s, answer: { value: val(a) }, hint: `First find the amount for 1: divide ${t} by ${n}.`,
        steps: [`For 1: ${t} ÷ ${n} = ${s.prefix ? money(u) : u}`, `For ${m}: ${m} × ${s.prefix ? money(u) : u} = ${s.prefix ? money(a) : a}`],
        mistakes: [{ value: val(t + m - n), say: `It looks like you added the difference between ${n} and ${m}. Each extra one needs its full share, so find the amount for 1 first.` },
          { value: val(u), say: `That is the amount for 1. Now multiply it by ${m}.` },
          { value: val(t * m), say: `It looks like you multiplied ${t} by ${m}. But ${t} is already the amount for ${n}, not for 1.` }] };
    } },
    { id: 'scale', title: 'Maps and scale', standard: '7.G.A.1', make(r) {
      const k = r.pick([2, 4, 5, 10, 20, 25]), d = r.int(3, 12), toReal = r.chance(0.5);
      return { ask: toReal ? `On a map, 1 cm stands for ${k} km. Two towns are ${d} cm apart on the map. How far apart are they really?` : `On a map, 1 cm stands for ${k} km. Two towns are really ${d * k} km apart. How far apart are they on the map?`,
        unit: toReal ? 'km' : 'cm', answer: { value: val(toReal ? d * k : d) },
        hint: toReal ? `Each centimeter is worth ${k} km.` : `How many lots of ${k} km fit into ${d * k} km?`,
        steps: [toReal ? `${d} × ${k} = ${d * k} km` : `${d * k} ÷ ${k} = ${d} cm`],
        mistakes: [{ value: toReal ? val(d, k) : val(d * k * k), say: toReal ? 'It looks like you divided. Real distances are bigger than map distances, so multiply.' : 'It looks like you multiplied. Map distances are smaller than real ones, so divide.' },
          { value: val(toReal ? d + k : d * k - k), say: 'Scale works by multiplying or dividing, not adding or subtracting.' }] };
    } },
  ],
};
