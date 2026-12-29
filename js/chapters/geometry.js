import { val } from '../engine.js';
const T = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
const svg = (label, body, h = 170) => `<svg class="figure" viewBox="-20 0 300 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const dec = (x) => String(+x.toFixed(4));

export default {
  id: 'geometry', title: 'Shapes and angles', color: '#0B7F86', on: '#fff', model: 'pythagoras',
  blurb: 'Areas, circles, missing angles and the famous right triangle.',
  lesson: [
    { h: 'A triangle is half a rectangle', p: ['Draw a rectangle around any triangle with the same base and height, and the triangle fills exactly half of it. So the area is base × height ÷ 2. The height must be straight up from the base, not along a sloping side.'] },
    { h: 'Circles', p: [
      'The **radius** goes from the center to the edge. The **diameter** goes all the way across, so it is twice the radius.',
      'The distance around is 2 × π × radius. The area inside is π × radius × radius. π is a little more than 3, and here we use 3.14.'] },
    { h: 'Angles in a triangle', p: ['Tear the corners off any paper triangle and put the points together. They always make a straight line. So the three angles add up to 180°.'] },
    { h: 'The Pythagorean theorem', p: ['In a right triangle, draw a square on each side. The two smaller squares together have the same area as the biggest one: a² + b² = c². The longest side, c, is always opposite the right angle.'],
      example: { ask: 'The short sides are 6 cm and 8 cm. How long is the longest side?', steps: ['6² + 8² = 36 + 64 = 100', '10 × 10 = 100, so the longest side is 10 cm'] } },
  ],
  watch: 'Check whether a circle question gives you the radius or the diameter. Mixing them up is the most common slip.',
  skills: [
    { id: 'triangle-area', title: 'Area of a triangle', standard: '6.G.A.1', make(r) {
      const [b, h] = r.until(() => [r.int(4, 16), r.int(3, 12)], ([b, h]) => (b * h) % 2 === 0 && b !== h), s = b * h / 2, top = r.pick([70, 100, 150, 180]);
      return { ask: 'What is the area of this triangle? (Not drawn to scale.)', unit: 'cm²', answer: { value: val(s) }, hint: 'Think of the rectangle around it. The triangle is half of that.',
        figure: svg(`Triangle with base ${b} cm and height ${h} cm`, `<path class="shape" d="M30 135 L230 135 L${top} 25 Z"/><path class="dash" d="M${top} 25 V135"/><path class="thin" d="M${top} 125 h10 v10"/>${T(130, 158, `${b} cm`)}${T(top < 130 ? top + 8 : top - 8, 92, `${h} cm`, top < 130 ? 'start' : 'end')}`),
        steps: [`Rectangle: ${b} × ${h} = ${b * h}`, `Half of that: ${b * h} ÷ 2 = ${s} cm²`],
        mistakes: [{ value: val(b * h), say: 'That is the whole rectangle. The triangle is half of it.' }, { value: val(b + h), say: 'It looks like you added. Area comes from multiplying.' }] };
    } },
    { id: 'circles', title: 'Circles', standard: '7.G.B.4', make(r) {
      const R = r.int(2, 10), area = r.chance(0.5), dia = r.chance(0.4), g = dia ? 2 * R : R;
      const C = 628 * R, A = 314 * R * R, v = area ? A : C;
      const wrongR = area ? 314 * g * g : 628 * g;
      return { ask: `${area ? 'What is the area of this circle?' : 'What is the distance around this circle?'} Use 3.14 for π.`, unit: area ? 'cm²' : 'cm',
        answer: { value: val(v, 100), decimal: true, tolerance: v / 100 * 0.002 },
        figure: svg(`Circle with ${dia ? 'diameter' : 'radius'} ${g} cm`, `<circle class="shape" cx="130" cy="85" r="70"/><circle cx="130" cy="85" r="3"/><path class="thick" d="M${dia ? 60 : 130} 85 H200"/>${T(dia ? 130 : 165, 76, `${g} cm`)}`),
        hint: `${dia ? `The line goes all the way across, so the radius is half of ${g}. ` : ''}${area ? 'Area is π × radius × radius.' : 'The distance around is 2 × π × radius.'}`,
        steps: [...(dia ? [`Radius: ${g} ÷ 2 = ${R} cm`] : []), area ? `3.14 × ${R} × ${R} = ${dec(v / 100)} cm²` : `2 × 3.14 × ${R} = ${dec(v / 100)} cm`],
        mistakes: [...(dia ? [{ value: val(wrongR, 100), say: `${g} cm goes all the way across. That is the diameter, so halve it to get the radius.` }] : []),
          { value: val(area ? C : A, 100), say: area ? 'That is the distance around. The area is π × radius × radius.' : 'That is the area. The distance around is 2 × π × radius.' },
          ...(!area && !dia ? [{ value: val(314 * R, 100), say: 'You are halfway there. The distance around is 2 × π × radius.' }] : [])] };
    } },
    { id: 'angles', title: 'Missing angles', standard: '8.G.A.5', make(r) {
      const [a, b] = r.until(() => [r.int(25, 100), r.int(25, 100)], ([a, b]) => a + b < 150 && a + b > 70 && a + b !== 90), c = 180 - a - b;
      // Draw the triangle to its true angles, scaled to fit the box.
      const rad = Math.PI / 180, A = a * rad, B = b * rad, side = Math.sin(B) / Math.sin(A + B);
      let px = side * Math.cos(A), py = side * Math.sin(A);
      const lo = Math.min(0, px), hi = Math.max(1, px), k = Math.min(200 / (hi - lo), 105 / py), ox = 130 - k * (lo + hi) / 2;
      const X = (v) => +(ox + v * k).toFixed(1), Y = (v) => +(135 - v * k).toFixed(1);
      // Labels sit on the line that halves each angle, further out when the angle is narrow.
      const S = Math.sin(A) + Math.sin(B) + Math.sin(c * rad), tri = [[0, 0], [1, 0], [px, py]];
      const mid = [0, 1].map((j) => (Math.sin(A) * tri[0][j] + Math.sin(B) * tri[1][j] + Math.sin(c * rad) * tri[2][j]) / S);
      const at = (i, s, deg) => { const [x, y] = tri[i], d = Math.hypot(mid[0] - x, mid[1] - y), q = Math.min(0.95, Math.max(26, 15 / Math.sin(deg * rad / 2)) / k / d); return T(X(x + (mid[0] - x) * q), Y(y + (mid[1] - y) * q) + 5, s); };
      return { ask: 'What is the missing angle?', unit: '°', answer: { value: val(c) }, hint: 'The three angles in a triangle add up to 180°.',
        figure: svg(`Triangle with angles ${a} degrees, ${b} degrees and one missing angle`, `<path class="shape" d="M${X(0)} ${Y(0)} L${X(1)} ${Y(0)} L${X(px)} ${Y(py)} Z"/>${at(0, `${a}°`, a)}${at(1, `${b}°`, b)}${at(2, '?', c)}`, 150),
        steps: [`${a} + ${b} = ${a + b}`, `180 - ${a + b} = ${c}°`],
        mistakes: [{ value: val(a + b), say: 'That is the two angles you know, added together. How much is left to make 180°?' },
          { value: val(360 - a - b), say: 'Angles in a triangle add up to 180°, not 360°.' }, { value: val(Math.abs(90 - a - b)), say: 'Angles in a triangle add up to 180°, not 90°.' }] };
    } },
    { id: 'pythagoras', title: 'Right triangles', standard: '8.G.B.7', make(r) {
      const [p, q, h, m] = r.pick([[3, 4, 5, 4], [5, 12, 13, 2], [8, 15, 17, 1], [7, 24, 25, 1], [20, 21, 29, 1]]), k = r.int(1, m);
      let [a, b] = r.shuffle([p * k, q * k]); const c = h * k, longest = r.chance(0.6);
      const w = b >= a ? 170 : 110, t = b >= a ? 80 : 110, x0 = 130 - w / 2;
      return { ask: 'How long is the side marked with a question mark? (Not drawn to scale.)', unit: 'cm', answer: { value: val(longest ? c : b) },
        figure: svg(longest ? `Right triangle with short sides ${a} cm and ${b} cm. The longest side is missing` : `Right triangle with longest side ${c} cm and one short side ${a} cm. The other short side is missing`,
          `<path class="shape" d="M${x0} 140 h${w} L${x0} ${140 - t} Z"/><path class="thin" d="M${x0} 128 h12 v12"/>${T(x0 + w / 2, 162, longest ? `${b} cm` : '?')}${T(x0 - 8, 145 - t / 2, `${a} cm`, 'end')}${T(x0 + w / 2 + 14, 128 - t / 2, longest ? '?' : `${c} cm`, 'start')}`),
        hint: longest ? 'Square both short sides and add them. Then ask what number times itself gives that.' : 'You know the longest side. Square both, then subtract.',
        steps: longest ? [`${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}`, `${c} × ${c} = ${c * c}, so the side is ${c} cm`] : [`${c}² - ${a}² = ${c * c} - ${a * a} = ${b * b}`, `${b} × ${b} = ${b * b}, so the side is ${b} cm`],
        mistakes: longest ? [{ value: val(a + b), say: 'It looks like you added the sides. A straight path is shorter than going around the corner. Square them first.' }, { value: val(c * c), say: `${c * c} is the area of the big square. What number times itself gives ${c * c}?` }]
          : [{ value: val(c - a), say: 'It looks like you subtracted the lengths. Square them first, then subtract.' }, { value: val(b * b), say: `${b * b} is the area of the square on that side. What number times itself gives ${b * b}?` }] };
    } },
  ],
};
