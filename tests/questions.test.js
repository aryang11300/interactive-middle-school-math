// Makes hundreds of questions for every skill and checks each one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters } from '../js/chapters/index.js';
import { makeRandom, makeQuestion, check, showAnswer, fmt, quizPlan, practicePlan, makeSet, toNumber, showLinear } from '../js/engine.js';

const RUNS = 600;
// What a student would type for a value.
const typed = (a) => (a.value ? (a.value.d === 1 ? `${a.value.n}` : `${a.value.n}/${a.value.d}`) : showLinear(a.a, a.b));

for (const ch of chapters) {
  for (const skill of ch.skills) {
    test(`${ch.id} / ${skill.id}`, () => {
      const r = makeRandom(42);
      const asks = new Set();
      for (let i = 0; i < RUNS; i++) {
        const q = makeQuestion(ch, skill.id, r);
        asks.add(q.ask + (q.figure || ''));
        const all = JSON.stringify(q);
        assert.ok(!/NaN|undefined|Infinity|null/.test(all), all);
        assert.ok(q.hint && q.steps.length, 'needs a hint and steps');
        assert.equal(check(q, typed(q.answer)).status, 'correct', all);
        // The answer printed on the worksheet key must also be accepted.
        const printed = showAnswer(q).replace(/^-\{/, '{-').replace(/[{}]/g, '');
        assert.equal(check(q, printed).status, 'correct', `${printed} in ${all}`);
        // Every listed mistake is wrong and gives its own message.
        for (const m of q.mistakes) {
          const got = check(q, typed(m));
          assert.equal(got.status, 'wrong', `${typed(m)} in ${all}`);
          assert.equal(got.message, m.say);
        }
        // Answers stay a sensible size for middle school.
        if (q.answer.value) assert.ok(Math.abs(toNumber(q.answer.value)) <= 2000, all);
        assert.ok(!/[{}]|\*/.test(fmt(q.ask + ' ' + q.hint + ' ' + q.steps.join(' ') + q.mistakes.map((m) => m.say).join(' '))), 'markup left over: ' + all);
        // Worked steps must end at the answer.
        const plain = (s) => s.replace(/[{}$]/g, '');
        assert.ok(plain(q.steps.join(' ')).includes(plain(showAnswer(q)).replace(/ ?(cm²|cm|km)$/, '')), all);
      }
      assert.ok(asks.size >= 15, `only ${asks.size} different questions`);
    });
  }
}

test('before and after quizzes cover the same skills', () => {
  for (const ch of chapters) {
    const plan = quizPlan(ch, makeRandom(1));
    assert.equal(plan.length, 5);
    assert.equal(new Set(plan).size, ch.skills.length);
    const a = makeSet(ch, plan, 1).map((q) => q.skill), b = makeSet(ch, plan, 2).map((q) => q.skill);
    assert.deepEqual(a, b);
  }
});

test('practice gives extra questions on missed skills', () => {
  const plan = practicePlan(chapters[0], ['divide'], makeRandom(3));
  assert.equal(plan.length, 10);
  assert.equal(plan.filter((s) => s === 'divide').length, 4);
});

test('the same seed makes the same worksheet, with no repeats', () => {
  for (const ch of chapters) {
    const plan = [...Array(20)].map((_, i) => ch.skills[i % 4].id);
    const a = makeSet(ch, plan, 777), b = makeSet(ch, plan, 777);
    assert.deepEqual(a, b);
    assert.equal(new Set(a.map((q) => q.ask + (q.figure || ''))).size, 20);
  }
});

// Runs a check on many questions from one skill.
const each = (chapter, skill, look) => { const r = makeRandom(7), ch = chapters.find((c) => c.id === chapter); for (let i = 0; i < RUNS; i++) look(makeQuestion(ch, skill, r)); };

test('fraction feedback shows a fraction that really changes', () => {
  let seen = 0;
  each('fractions', 'add', (q) => { for (const m of q.mistakes) { const h = m.say.match(/change too\. (\{.*?\}) is (\{.*?\})\./); if (h) { seen++; assert.notEqual(h[1], h[2], q.ask); } } });
  assert.ok(seen > 0);
});

test('decimal steps count the places the student can see', () => {
  each('percents', 'decimals', (q) => {
    const places = q.ask.match(/[\d.]+/g).reduce((n, x) => n + (x.split('.')[1] || '').length, 0);
    assert.equal(+q.steps[1].match(/\d+/)[0], places, q.ask);
  });
});

test('"side by side" feedback matches the digits side by side', () => {
  let seen = 0;
  each('percents', 'convert', (q) => { const h = q.ask.match(/\{(\d+)\/(\d+)\}/), m = q.mistakes.find((x) => /side by side/.test(x.say)); if (m) { seen++; assert.equal(m.value.n, +(h[1] + h[2]), q.ask); } });
  assert.ok(seen > 0);
});
