// The maths engine: random numbers, exact fractions, reading what a student
// typed, and checking it. Nothing in this file touches the page, so all of it
// can be tested with `npm test`.

// ---------- Random numbers ----------
// A seeded generator: the same seed always gives the same questions.
// That is how a worksheet can be printed again later with the same numbers.
export function makeRandom(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    sign: () => (next() < 0.5 ? -1 : 1),
    shuffle: (list) => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    // Keep drawing until the test passes.
    until: (draw, ok) => {
      for (let i = 0; i < 5000; i++) {
        const v = draw();
        if (ok(v)) return v;
      }
      throw new Error('No value passed the test');
    },
    name: () => r.pick(['Aisha', 'Diego', 'Mei', 'Kofi', 'Priya', 'Lena', 'Omar', 'Tala', 'Sam', 'Nia']),
  };
  return r;
}
export const newSeed = () => Math.floor(Math.random() * 900000) + 100000;

// ---------- Exact fractions ----------
// Values are kept as {n, d} so 1/3 is exactly 1/3 and never 0.33333.
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
export function val(n, d = 1) {
  if (d === 0) throw new Error('Zero denominator');
  // Turn decimals such as 0.25 into whole numbers over a power of ten.
  let guard = 0;
  while ((!isWhole(n) || !isWhole(d)) && guard++ < 9) { n *= 10; d *= 10; }
  n = Math.round(n); d = Math.round(d);
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g + 0, d: (s * d) / g };
}
const isWhole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
export const same = (a, b) => a.n === b.n && a.d === b.d;
export const toNumber = (v) => v.n / v.d;

// Writes a value for the page: 7, {3/4}, or 2.5 when asked for a decimal.
export function show(v, decimal = false) {
  if (v.d === 1) return String(v.n);
  if (decimal) return String(+toNumber(v).toFixed(4));
  return v.n < 0 ? `-{${-v.n}/${v.d}}` : `{${v.n}/${v.d}}`;
}
export const money = (x) => (Number.isInteger(+(+x).toFixed(2)) ? `$${+(+x).toFixed(2)}` : `$${(+x).toFixed(2)}`);

// Writes ax + b, for example 5x - 3.
export function showLinear(a, b, v = 'x') {
  const x = a === 0 ? '' : a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`;
  if (!x) return String(b);
  if (b === 0) return x;
  return `${x} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
}

// ---------- Reading an answer ----------
const tidy = (text) => String(text).trim().toLowerCase()
  .replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\u00d7*]/g, '').replace(/\s+/g, ' ');

// Understands 12, -3, 0.75, .5, 3/4, 1 1/2, $4.50, 40%, 1,200, x = 5, 12 cm
export function readNumber(text, unit = '') {
  let t = tidy(text).replace(/^[a-z]\s*=\s*/, '').replace(/[$%°]/g, '');
  if (unit) t = t.replace(unit.toLowerCase(), '');
  t = t.replace(/\s*(square )?(cm|km|m|mm)[²2]?$/, '').trim();
  t = t.replace(/^(-?)\s+/, '$1');
  if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  else t = t.replace(/^(-?\d*),(\d+)$/, '$1.$2'); // decimal comma, used in many countries
  let m;
  if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) {
    const places = (t.split('.')[1] || '').length;
    return { value: val(Math.round(Number(t) * 10 ** places), 10 ** places), written: null };
  }
  if ((m = t.match(/^(-?\d+)\s*\/\s*(-?\d+)$/))) {
    if (+m[2] === 0) return null;
    return { value: val(+m[1], +m[2]), written: { n: +m[1], d: +m[2] } };
  }
  if ((m = t.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/))) {
    if (+m[4] === 0) return null;
    const n = +m[2] * +m[4] + +m[3];
    return { value: val(m[1] ? -n : n, +m[4]), written: { n: +m[3], d: +m[4] } };
  }
  return null;
}

// Understands 5x + 3, 3+5x, -x, 7. Says so when like terms are left over.
export function readLinear(text, v = 'x') {
  const t = tidy(text).replace(/\s/g, '');
  if (!t) return null;
  if (/[()]/.test(t)) return { brackets: true };
  const terms = t.match(/[+-]?[^+-]+/g);
  if (!terms || terms.join('') !== t) return null;
  let a = 0, b = 0, xs = 0, ns = 0;
  for (const term of terms) {
    let m;
    if ((m = term.match(new RegExp(`^([+-]?)(\\d*)${v}$`)))) {
      a += (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : +m[2]); xs++;
    } else if (/^[+-]?\d+$/.test(term)) { b += +term; ns++; } else return null;
  }
  return { a, b, unfinished: xs > 1 || ns > 1 };
}

// ---------- Checking an answer ----------
// status: correct | wrong | form (right value, wrong form) | unreadable
export function check(q, text) {
  const ans = q.answer;
  if (ans.kind === 'linear') {
    const got = readLinear(text);
    if (!got) return { status: 'unreadable', message: 'Type an expression such as 5x + 3.' };
    if (got.brackets) return { status: 'form', message: 'Multiply out so there are no parentheses left.' };
    if (got.a === ans.a && got.b === ans.b) {
      return got.unfinished ? { status: 'form', message: 'So far so good. Now combine the like terms.' } : { status: 'correct' };
    }
    const hit = (q.mistakes || []).find((m) => m.a === got.a && m.b === got.b);
    return { status: 'wrong', message: hit ? hit.say : null };
  }
  const got = readNumber(text, q.unit);
  if (!got) return { status: 'unreadable', message: 'Type a number, such as 12, -3, 0.5 or 3/4.' };
  const close = ans.tolerance && Math.abs(toNumber(got.value) - toNumber(ans.value)) <= ans.tolerance;
  if (same(got.value, ans.value) || close) {
    if (ans.lowest && got.written && gcd(got.written.n, got.written.d) !== 1) {
      return { status: 'form', message: 'That is equal, but it can be made simpler. Is there a number that still divides both parts?' };
    }
    return { status: 'correct' };
  }
  const hit = (q.mistakes || []).find((m) => same(m.value, got.value));
  return { status: 'wrong', message: hit ? hit.say : null };
}

export function showAnswer(q) {
  if (q.answer.kind === 'linear') return showLinear(q.answer.a, q.answer.b);
  const d = q.answer.decimal;
  const v = toNumber(q.answer.value);
  if (q.prefix === '$') return money(v);
  const u = q.unit ? (q.unit === '%' || q.unit === '°' ? q.unit : ` ${q.unit}`) : '';
  return show(q.answer.value, d) + u;
}

// ---------- Making questions ----------
// Builds one question from a skill and drops any "mistake" that happens to
// equal the right answer or repeats another one.
export function makeQuestion(chapter, skillId, r) {
  const skill = chapter.skills.find((s) => s.id === skillId);
  const q = skill.make(r);
  q.skill = skill.id;
  const seen = new Set([key(q.answer)]);
  q.mistakes = (q.mistakes || []).filter((m) => {
    const k = key(m);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return q;
}
const key = (a) => (a.value ? `${a.value.n}/${a.value.d}` : `${a.a}x${a.b}`);

// The before quiz and the after quiz use the same list of skills with new
// numbers, so the two scores can fairly be compared.
export function quizPlan(chapter, r) {
  const ids = chapter.skills.map((s) => s.id);
  return [...ids, r.pick(ids)];
}

// Practice gives every skill two questions, then extra ones on the skills
// the student missed in the before quiz.
export function practicePlan(chapter, missed, r, length = 10) {
  const ids = chapter.skills.map((s) => s.id);
  const plan = [...ids, ...ids];
  const extra = missed.length ? missed : ids;
  while (plan.length < length) plan.push(extra[(plan.length - ids.length * 2) % extra.length]);
  // Keep the first pass in teaching order, then mix the rest.
  return [...plan.slice(0, ids.length), ...r.shuffle(plan.slice(ids.length))].slice(0, length);
}

// Makes a set of questions with no repeats.
export function makeSet(chapter, plan, seed) {
  const r = makeRandom(seed);
  const asked = new Set();
  return plan.map((id) => {
    let q;
    for (let i = 0; i < 60; i++) {
      q = makeQuestion(chapter, id, r);
      if (!asked.has(q.ask + (q.figure || ''))) break;
    }
    asked.add(q.ask + (q.figure || ''));
    return q;
  });
}

// ---------- Writing maths on the page ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const minus = (s) => s.replace(/(^|[\s(=:])-(?=[\d.x({$])/g, '$1\u2212').replace(/ - /g, ' \u2212 ');
// Protects the letter x inside labels read by screen readers.
const hold = (s) => s.replace(/x/g, '\u0001');
// {3/4} becomes a stacked fraction, *x* an italic letter, **word** bold.
export function fmt(text) {
  return minus(esc(text))
    .replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_, a, b) =>
      `<span class="frac" role="img" aria-label="${hold(minus(a))} over ${hold(minus(b))}"><span>${minus(a)}</span><span>${minus(b)}</span></span>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([a-z])\*/g, '<i class="var">$1</i>')
    .replace(/(\d|\b)x\b/g, (m, d) => `${d}<i class="var">x</i>`)
    .replace(/([²³⁴⁵])/g, (m) => `<sup>${{ '²': 2, '³': 3, '⁴': 4, '⁵': 5 }[m]}</sup>`)
    .replace(/\u0001/g, 'x');
}
