// Runs the before quiz, the practice and the after quiz.
import { check, fmt, showAnswer, makeSet, quizPlan, practicePlan, makeRandom, newSeed } from './engine.js';
import { store } from './store.js';
import { send, startEvent, finishEvent } from './metrics.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const touch = () => matchMedia('(pointer: coarse)').matches;
const stepsList = (q) => `<ol class="steps">${q.steps.map((s) => `<li>${fmt(s)}</li>`).join('')}</ol>`;
const cells = (n, at) => `<div class="cells" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'past' : i === at ? 'now' : ''}"></i>`).join('')}</div>`;

export function runQuiz(root, chapter, kind, onDone) {
  const saved = store.chapter(chapter.id), seed = newSeed(), r = makeRandom(seed);
  let plan;
  if (kind === 'practice') plan = practicePlan(chapter, (saved.before && saved.before.missed) || [], r);
  else if (kind === 'after' && saved.before) plan = saved.before.plan; // same skills as the before quiz
  else plan = quizPlan(chapter, r);
  const set = makeSet(chapter, plan, seed), results = [];
  const learning = kind === 'practice';
  let at = 0, tries = 0;

  function ask() {
    const q = set[at], linear = q.answer.kind === 'linear';
    tries = 0;
    const keys = ['7', '8', '9', '\u232b', '4', '5', '6', '\u2212', '1', '2', '3', linear ? '+' : '/', '0', '.', linear ? 'x' : 'space'];
    root.innerHTML = `<form class="quiz" autocomplete="off">
      ${cells(set.length, at)}
      <div class="quiz-top"><span>Question ${at + 1} of ${set.length}</span><span>${chapter.skills.find((s) => s.id === q.skill).title}</span></div>
      <p class="ask" id="ask" tabindex="-1">${fmt(q.ask)}</p>${q.figure || ''}
      <div class="answer"><label for="answer">${q.before ? fmt(q.before) : 'Answer'}${q.prefix ? ` ${q.prefix}` : ''}</label>
        <input id="answer" aria-describedby="ask" spellcheck="false" autocapitalize="off" ${touch() ? 'inputmode="none"' : ''}>${q.unit ? `<span>${fmt(q.unit)}</span>` : ''}</div>
      <div class="keys">${keys.map((k) => `<button type="button" data-k="${k}" ${k === '\u232b' ? 'aria-label="Delete"' : ''}>${k}</button>`).join('')}</div>
      <div class="feedback" role="status"></div>
      <div class="row actions"><button class="btn">${learning ? 'Check' : 'Save answer'}</button>
        <button type="button" class="link">${learning ? 'Give me a hint' : 'I don\u2019t know this yet'}</button></div></form>`;
    const form = root.querySelector('form'), input = root.querySelector('#answer'), note = root.querySelector('.feedback'), extra = root.querySelector('.link');
    const say = (cls, html) => { note.className = `feedback ${cls}`; note.innerHTML = html; };
    const finish = (record) => { results.push({ q, ...record }); at++; };
    const next = () => (at < set.length ? ask() : done());

    root.querySelector('.keys').onclick = (e) => {
      const k = e.target.dataset.k;
      if (!k || input.readOnly) return;
      const from = input.selectionStart ?? input.value.length, to = input.selectionEnd ?? from;
      const add = k === '\u232b' ? '' : k === 'space' ? ' ' : k, start = k === '\u232b' && from === to ? Math.max(0, from - 1) : from;
      input.value = input.value.slice(0, start) + add + input.value.slice(to);
      input.focus(); input.setSelectionRange(start + add.length, start + add.length);
    };
    const showNext = () => {
      input.readOnly = true; extra.remove();
      const b = form.querySelector('.btn'); b.textContent = at < set.length ? 'Next question' : 'See how you did'; b.focus();
      form.onsubmit = (e) => { e.preventDefault(); next(); };
    };
    extra.onclick = () => {
      if (learning) { say('note', `<strong>Hint</strong>${fmt(q.hint)}`); input.focus(); return; }
      finish({ right: false, typed: null }); next();
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const typed = input.value.trim(), got = check(q, typed);
      // A typing slip or an unfinished answer is not counted as wrong.
      if (got.status === 'unreadable' || got.status === 'form') { say('note', got.message); input.focus(); return; }
      if (!learning) { finish({ right: got.status === 'correct', typed }); next(); return; }
      if (got.status === 'correct') {
        say('good', `<strong>Correct</strong>${tries ? 'You found it on the second try.' : ''}`);
        finish({ right: tries === 0, typed }); showNext(); return;
      }
      tries++;
      if (tries === 1) { say('bad', `<strong>Not yet</strong>${fmt(got.message || q.hint)}`); form.querySelector('.btn').textContent = 'Try again'; input.focus(); input.select(); return; }
      say('bad', `<strong>The answer is ${fmt(showAnswer(q))}. Here is how:</strong>${stepsList(q)}`);
      finish({ right: false, typed }); showNext();
    };
    (at || learning ? input : root.querySelector('#ask')).focus({ preventScroll: true });
    if (at === 0 && kind === 'before' && !saved.before) { store.update(chapter.id, { startedAt: Date.now() }); }
  }

  function done() {
    const score = results.filter((x) => x.right).length, total = results.length;
    const missed = [...new Set(results.filter((x) => !x.right).map((x) => x.q.skill))];
    if (kind === 'before') {
      store.update(chapter.id, { before: { score, total, missed, plan }, startedAt: store.chapter(chapter.id).startedAt || Date.now(), after: undefined, sent: false });
      send(startEvent(chapter.id));
    }
    if (kind === 'practice') {
      const p = store.chapter(chapter.id).practice || { right: 0, total: 0 };
      // Metrics accept up to 10, so keep the latest set rather than a running total.
      store.update(chapter.id, { practice: { right: score, total, sets: (p.sets || 0) + 1 } });
    }
    if (kind === 'after') {
      const s = store.chapter(chapter.id);
      // Only the first after quiz counts, so retakes cannot push the averages up.
      const first = s.before && !s.sent;
      store.update(chapter.id, { after: { score, total, missed }, sent: s.sent || Boolean(s.before) });
      if (first) send(finishEvent(chapter.id, store.chapter(chapter.id)));
    }
    onDone({ score, total, missed, results });
  }
  ask();
}

export function reviewList(results) {
  return `<ul class="review">${results.map(({ q, right, typed }) => `<li><p>${fmt(q.ask)}</p>${q.figure || ''}
    <p>${right ? '<strong>Correct:</strong> ' : typed === null ? 'You skipped this one. ' : `You wrote ${esc(typed)}. `}${right ? fmt(showAnswer(q)) : `The answer is <strong>${fmt(showAnswer(q))}</strong>.`}</p>${right ? '' : stepsList(q)}</li>`).join('')}</ul>`;
}
export const scoreRow = (label, s) => `<div class="score-row"><span>${label}</span><div class="cells" aria-hidden="true">${Array.from({ length: s.total }, (_, i) => `<i class="${i < s.score ? 'past' : ''}"></i>`).join('')}</div><b>${s.score} of ${s.total}</b></div>`;
