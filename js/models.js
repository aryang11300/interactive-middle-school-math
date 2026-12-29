// The hands-on models, one per chapter. Each is a function that fills an
// element with controls and a drawing, and redraws when something changes.
import { fmt, val, show, lcm, makeRandom, newSeed, showLinear } from './engine.js';

const sum = (l) => l.reduce((a, b) => a + b, 0);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// A − value + control.
function stepper(label, value, lo, hi, onChange) {
  const box = el(`<div class="stepper"><span class="stepper-label">${fmt(label)}</span>
    <button type="button" aria-label="${label}: one less">\u2212</button><output></output><button type="button" aria-label="${label}: one more">+</button></div>`);
  const [less, more] = box.querySelectorAll('button'), out = box.querySelector('output');
  const s = { box, get value() { return value; }, set(v) { value = Math.max(lo, Math.min(hi, v)); out.textContent = String(value).replace('-', '\u2212'); less.disabled = value <= lo; more.disabled = value >= hi; } };
  less.onclick = () => { s.set(value - 1); onChange(); };
  more.onclick = () => { s.set(value + 1); onChange(); };
  s.set(value);
  return s;
}
function layout(root, controls) {
  const bar = el('<div class="controls"></div>'), pic = el('<div class="drawing"></div>'), say = el('<p class="says" aria-live="polite"></p>');
  bar.append(...controls);
  root.append(bar, pic, say);
  return { bar, pic, say };
}
const button = (text, onClick) => { const b = el(`<button type="button" class="small">${text}</button>`); b.onclick = onClick; return b; };
const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const text = (x, y, s, more = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${more}>${String(s).replace(/^-/, '\u2212')}</text>`;

export const models = {
  // Two fractions as bars, cut into same-size pieces, then joined.
  fractionBars(root) {
    let cut = false;
    const redraw = () => draw(), again = () => { cut = false; draw(); };
    const limit = () => { if (a.value > b.value) a.set(b.value); if (c.value > d.value) c.set(d.value); again(); };
    const a = stepper('Blue top', 1, 1, 8, limit), b = stepper('Blue bottom', 2, 2, 8, limit), c = stepper('Yellow top', 1, 1, 8, limit), d = stepper('Yellow bottom', 3, 2, 8, limit);
    const go = button('Cut into same-size pieces', () => { cut = !cut; redraw(); });
    const { pic, say } = layout(root, [a.box, b.box, c.box, d.box, go]);
    const bar = (y, shaded, parts, cls, wholes = 1) => {
      let s = '';
      for (let i = 0; i < parts * wholes; i++) s += `<rect class="${i < shaded ? cls : 'empty'}" x="${20 + i * 240 / parts}" y="${y}" width="${240 / parts}" height="34"/>`;
      return s;
    };
    function draw() {
      const L = lcm(b.value, d.value), A = a.value * L / b.value, C = c.value * L / d.value;
      let body = cut ? bar(10, A, L, 'fillA') + bar(56, C, L, 'fillB') : bar(10, a.value, b.value, 'fillA') + bar(56, c.value, d.value, 'fillB');
      if (cut) for (let i = 0; i < L * 2; i++) body += `<rect class="${i < A ? 'fillA' : i < A + C ? 'fillB' : 'empty'}" x="${20 + i * 240 / L}" y="118" width="${240 / L}" height="34"/>`;
      if (cut) body += '<path class="axis" d="M260 112 v46"/>' + text(260, 174, 'one whole');
      pic.innerHTML = svg(520, cut ? 182 : 100, 'Fraction bars', body);
      go.textContent = cut ? 'Show the original pieces' : 'Cut into same-size pieces';
      const f1 = `{${a.value}/${b.value}}`, f2 = `{${c.value}/${d.value}}`, total = show(val(A + C, L));
      say.innerHTML = fmt(cut ? `${f1} + ${f2} = {${A}/${L}} + {${C}/${L}} = {${A + C}/${L}}${total !== `{${A + C}/${L}}` ? ` = ${total}` : ''}`
        : b.value === d.value ? `${f1} and ${f2} are already cut into pieces of the same size.` : `${f1} and ${f2} are cut into different-size pieces, so you cannot count them together yet.`);
    }
    draw();
  },

  // A 10 by 10 grid to shade.
  percentGrid(root) {
    let p = 35;
    const slide = el('<label class="slider">Shade the grid<input type="range" min="0" max="100" value="35"></label>');
    const amount = el('<label class="slider">Find this percent of <select><option>20</option><option selected>60</option><option>80</option><option>200</option><option>500</option></select></label>');
    const { pic, say } = layout(root, [slide, amount]);
    const input = slide.querySelector('input'), sel = amount.querySelector('select');
    input.oninput = () => { p = +input.value; draw(); };
    sel.onchange = () => draw();
    pic.onclick = (e) => { const i = e.target.dataset && e.target.dataset.i; if (i) { p = +i + 1 === p ? +i : +i + 1; input.value = p; draw(); } };
    function draw() {
      let s = '';
      for (let i = 0; i < 100; i++) s += `<rect data-i="${i}" class="${i < p ? 'fillA' : 'empty'}" x="${10 + (i % 10) * 20}" y="${10 + Math.floor(i / 10) * 20}" width="20" height="20"/>`;
      pic.innerHTML = `<div class="grid-and-names">${svg(220, 220, `${p} of 100 squares shaded`, s)}<dl><dt>Percent</dt><dd>${p}%</dd><dt>Decimal</dt><dd>${p / 100}</dd><dt>Fraction</dt><dd>${fmt(p ? `{${p}/100}` : '0')}</dd></dl></div>`;
      say.textContent = `${p}% of ${sel.value} is ${+(p * sel.value / 100).toFixed(2)}`;
    }
    draw();
  },

  // Two number lines that stretch together.
  doubleLine(root) {
    const draw = () => {
      const u = rate.value, n = cups.value, X = (i) => 40 + i * 44;
      let s = '<path class="axis" d="M40 50 H492 M40 120 H492"/>';
      s += `<path class="walkA" d="M40 50 H${X(n)}"/><path class="walkB" d="M40 120 H${X(n)}"/><path class="dash" d="M${X(n)} 50 V120"/>`;
      for (let i = 0; i <= 10; i++) s += `<path class="tick" d="M${X(i)} 44 v12 M${X(i)} 114 v12"/>${text(X(i), 34, i, i === n ? 'class="big"' : '')}${text(X(i), 146, i * u, i === n ? 'class="big"' : '')}`;
      pic.innerHTML = svg(520, 196, 'Double number line', `<g transform="translate(0 14)">${s}<text x="40" y="6">cups of flour</text><text x="40" y="174">pancakes</text></g>`);
      say.innerHTML = fmt(`${n} cup${n === 1 ? '' : 's'} make${n === 1 ? 's' : ''} ${n} × ${u} = ${n * u} pancakes. The ratio ${n} : ${n * u} is equivalent to 1 : ${u}.`);
    };
    const rate = stepper('Pancakes from 1 cup', 4, 2, 9, () => draw()), cups = stepper('Cups of flour', 3, 1, 10, () => draw());
    const { pic, say } = layout(root, [rate.box, cups.box]);
    draw();
  },

  // Adding as walking.
  numberLine(root) {
    const draw = () => {
      const x = a.value, y = b.value, X = (i) => 260 + i * 17.5;
      let s = `<path class="axis" d="M${X(-14)} 90 H${X(14)}"/>`;
      for (let i = -14; i <= 14; i++) s += `<path class="tick" d="M${X(i)} ${i ? 86 : 78} V${i ? 94 : 102}"/>${i % 2 ? '' : text(X(i), 116, i, i ? '' : 'class="big"')}`;
      const walk = (from, to, h, cls) => (from === to ? '' : `<path class="${cls}" d="M${X(from)} ${h} H${X(to)}"/><path class="${cls} head" d="M${X(to) + (to > from ? -8 : 8)} ${h - 7} L${X(to)} ${h} L${X(to) + (to > from ? -8 : 8)} ${h + 7}"/>`);
      s += walk(0, x, 58, 'walkA') + walk(x, x + y, 30, 'walkB') + `<path class="dash" d="M${X(x)} 30 V90 M${X(x + y)} 30 V90"/><circle class="spot" cx="${X(x + y)}" cy="90" r="7"/>`;
      pic.innerHTML = svg(520, 126, 'Number line', s);
      say.innerHTML = fmt(`${x} + ${y < 0 ? `(${y})` : y} = ${x + y}. ${y === 0 ? 'Adding 0 leaves you where you are.' : `Start at ${x} and walk ${Math.abs(y)} to the ${y < 0 ? 'left' : 'right'}.`}`);
    };
    const a = stepper('Start at', 3, -7, 7, () => draw()), b = stepper('Then add', -7, -7, 7, () => draw());
    const { pic, say } = layout(root, [a.box, b.box]);
    draw();
  },

  // a(x + b) as a rectangle in two parts.
  areaModel(root) {
    const draw = () => {
      const A = a.value, B = b.value, X = x.value, u = 24, w = X * u, w2 = B * u, h = A * u;
      pic.innerHTML = svg(420, h + 50, `Rectangle ${A} tall and x plus ${B} wide`, `
        <rect class="fillA" x="40" y="30" width="${w}" height="${h}"/><rect class="fillB" x="${40 + w}" y="30" width="${w2}" height="${h}"/>
        ${text(40 + w / 2, 22, 'x', 'class="big var"')}${text(40 + w + w2 / 2, 22, B, 'class="big"')}${text(24, 36 + h / 2, A, 'class="big"')}
        ${text(40 + w / 2, 36 + h / 2, A === 1 ? 'x' : `${A}x`, 'class="onA big"')}${text(40 + w + w2 / 2, 36 + h / 2, A * B, 'class="onB big"')}`);
      say.innerHTML = fmt(`${A}(x + ${B}) = ${showLinear(A, A * B)}. With x = ${X}, both sides are ${A * (X + B)}.`);
    };
    const a = stepper('Height', 3, 1, 6, () => draw()), b = stepper('Extra width', 4, 1, 7, () => draw()), x = stepper('Try x =', 5, 2, 8, () => draw());
    const { pic, say } = layout(root, [a.box, b.box, x.box]);
    draw();
  },

  // Solving by taking the same thing off both sides of a scale.
  balance(root) {
    const r = makeRandom(newSeed());
    let L, R, x, moves;
    const fresh = (first) => { x = first ? 3 : r.int(1, 5); const k = first ? 2 : r.int(2, 3), c = first ? 1 : r.int(0, 1), b = first ? 1 : r.int(1, 4); L = { x: c + k, n: b }; R = { x: c, n: b + k * x }; moves = 0; draw(); };
    const act = (fn) => () => { fn(); moves++; draw(); };
    const one = button('Take 1 from both sides', act(() => { L.n--; R.n--; })), bag = button('Take a bag from both sides', act(() => { L.x--; R.x--; }));
    const split = button('Split both sides equally', act(() => { const k = L.x; L = { x: 1, n: 0 }; R = { x: 0, n: R.n / k }; })), next = button('New puzzle', () => fresh());
    const { pic, say } = layout(root, [one, bag, split, next]);
    const pan = (cx, s) => {
      let out = `<path class="axis" d="M${cx - 105} 130 H${cx + 105} M${cx} 130 V146"/>`;
      for (let i = 0; i < s.x; i++) out += `<rect class="fillA" x="${cx - 100 + i * 34}" y="96" width="30" height="34"/>${text(cx - 85 + i * 34, 119, 'x', 'class="onA big var"')}`;
      for (let i = 0; i < s.n; i++) out += `<rect class="fillB" x="${cx - 100 + s.x * 34 + (i % 5) * 18}" y="${114 - Math.floor(i / 5) * 18}" width="16" height="16"/>`;
      return out;
    };
    function draw() {
      const done = L.x === 1 && !L.n && !R.x;
      one.disabled = !(L.n && R.n); bag.disabled = !(L.x && R.x); split.disabled = !(L.x > 1 && !L.n && !R.x);
      pic.innerHTML = svg(520, 196, 'Balanced scale', `${pan(130, L)}${pan(390, R)}<path class="beam" d="M130 146 H390 M260 146 L236 188 H284 Z"/>`);
      const eq = `${showLinear(L.x, L.n)} = ${showLinear(R.x, R.n)}`;
      say.innerHTML = fmt(done ? `Solved: x = ${x}. Each bag holds ${x}, in ${moves} move${moves === 1 ? '' : 's'}.` : `${eq}. Get one bag alone on the left.`);
    }
    fresh(true);
  },

  // Squares on the sides of a right triangle.
  pythagoras(root) {
    const draw = () => {
      const a = A.value, b = B.value, u = 150 / (a + b) , P = (x, y) => `${(x * u).toFixed(1)} ${(-y * u).toFixed(1)}`;
      const c2 = a * a + b * b, c = Math.sqrt(c2), whole = Number.isInteger(c);
      // Triangle corners: (0,0), (b,0), (0,a).
      const w = 2 * a + 2 * b, k = u, pad = 10, vb = [-(a * k) - pad, -((a + b) * k) - pad, w * k + 2 * pad, (a + 2 * b) * k + 2 * pad];
      pic.innerHTML = `<svg viewBox="${vb.map((v) => v.toFixed(1)).join(' ')}" class="squares" role="img" aria-label="Squares on the sides of a right triangle">
        <path class="fillB" d="M${P(0, 0)} L${P(b, 0)} L${P(b, -b)} L${P(0, -b)} Z"/><path class="fillA" d="M${P(0, 0)} L${P(0, a)} L${P(-a, a)} L${P(-a, 0)} Z"/>
        <path class="fillC" d="M${P(b, 0)} L${P(0, a)} L${P(a, a + b)} L${P(a + b, b)} Z"/><path class="shape" d="M${P(0, 0)} L${P(b, 0)} L${P(0, a)} Z"/>
        ${text(b * k / 2, b * k / 2 + 5, b * b, 'class="onB big"')}${text(-a * k / 2, -a * k / 2 + 5, a * a, 'class="onA big"')}${text((a + b) * k / 2, -(a + b) * k / 2 + 5, c2, 'class="onC big"')}</svg>`;
      say.innerHTML = fmt(`${a}² + ${b}² = ${a * a} + ${b * b} = ${c2}. The longest side is ${whole ? `exactly ${c}` : `about ${c.toFixed(2)}`}, because ${whole ? `${c} × ${c} = ${c2}` : `${c.toFixed(2)} × ${c.toFixed(2)} is close to ${c2}`}.`);
    };
    const A = stepper('Upright side', 3, 1, 12, () => draw()), B = stepper('Flat side', 4, 1, 12, () => draw());
    const { pic, say } = layout(root, [A.box, B.box]);
    draw();
  },

  // Add dots and watch the mean and the median move.
  dotPlot(root) {
    let dots = [2, 3, 3, 4, 5];
    // Seven dots fill a column. Any more would be drawn above the picture, out of reach.
    const add = (v) => { if (dots.length < 15 && dots.filter((x) => x === v).length < 7) dots.push(v); };
    const reset = button('Start again', () => { dots = [2, 3, 3, 4, 5]; draw(); }), far = button('Add a very large value', () => { add(20); draw(); });
    const { pic, say } = layout(root, [far, reset]);
    pic.onclick = (e) => {
      const d = e.target.dataset || {};
      if (d.dot !== undefined) dots.splice(+d.dot, 1);
      else if (d.v !== undefined) add(+d.v);
      else return;
      draw();
    };
    function draw() {
      const s = [...dots].sort((a, b) => a - b), n = s.length, X = (v) => 30 + v * 23, stack = {};
      dots = s;
      let out = '';
      for (let v = 0; v <= 20; v++) out += `<rect class="hit" data-v="${v}" x="${X(v) - 11.5}" y="0" width="23" height="142"/>${v % 2 ? '' : text(X(v), 162, v)}`;
      out += '<path class="axis" d="M20 142 H500"/>';
      s.forEach((v, i) => { stack[v] = (stack[v] || 0) + 1; out += `<circle class="fillA dot" data-dot="${i}" cx="${X(v)}" cy="${142 - 11 - (stack[v] - 1) * 19}" r="8.5"/>`; });
      if (n) {
        const mean = sum(s) / n, med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
        const label = (v) => Math.max(60, Math.min(455, X(v))); // keeps the words inside the picture
        out += `<path class="mark" d="M${X(mean)} 170 l-8 14 h16 Z"/>${text(label(mean), 200, `mean ${+mean.toFixed(1)}`)}<path class="mark open" d="M${X(med)} 214 l-8 14 h16 Z"/>${text(label(med), 246, `median ${med}`)}`;
        say.textContent = `${n} value${n === 1 ? '' : 's'}. Tap above a number to add a dot. Tap a dot to remove it.`;
      } else say.textContent = 'Tap above a number to add your first dot.';
      pic.innerHTML = svg(520, 256, 'Dot plot', out);
    }
    draw();
  },
};
