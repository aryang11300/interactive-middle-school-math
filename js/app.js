// Pages and navigation. The address after # says which page to show.
import { config } from './config.js';
import { chapters, chapterById } from './chapters/index.js';
import { fmt, makeSet, newSeed, showAnswer } from './engine.js';
import { models } from './models.js';
import { hero } from './hero.js';
import { runQuiz, reviewList, scoreRow } from './quiz.js';
import { store } from './store.js';
import { loadStats } from './metrics.js';
import { exampleStats } from './example-stats.js';

const main = document.getElementById('main');
const paint = (c) => `--c:${c.color};--on:${c.on}`;
const titleOf = (id) => (chapterById(id) ? chapterById(id).title : id);

// ---------- Home ----------
function home() {
  main.innerHTML = `<section class="hero"><div class="hero-text"><h1 tabindex="-1">Math you can pull apart</h1>
      <p>A free workbook for middle school. Move the pieces, see why it works, then practice with new questions every time. No login, and it keeps working without internet once it has loaded.</p></div>
      <div class="rods" id="rods"></div></section>
    <h2 id="list">Chapters</h2><p>Start anywhere. If you are not sure, go in order.</p>
    <ol class="stairs" aria-labelledby="list">${chapters.map((c, i) => {
      const s = store.chapter(c.id);
      const state = s.after && s.before ? `Before ${s.before.score} of 5, after ${s.after.score} of 5` : s.before ? 'Started' : '';
      return `<li><a href="#/chapter/${c.id}" style="${paint(c)};--n:${i + 1}"><span class="step-rod" aria-hidden="true">${i + 1}</span><span><strong>${c.title}</strong><span class="about">${c.blurb}</span>${state ? `<span class="about done">${state}</span>` : ''}</span></a></li>`;
    }).join('')}</ol>`;
  hero(document.getElementById('rods'));
}

// ---------- Chapter ----------
const STEPS = [['before', 'Before quiz', '5 questions'], ['learn', 'Learn', 'Try the model'], ['practice', 'Practice', '10 questions'], ['after', 'After quiz', '5 questions']];
function chapterPage(id, step) {
  const c = chapterById(id);
  if (!c) return missing();
  const s = store.chapter(id);
  if (!STEPS.some((x) => x[0] === step)) step = s.before ? 'learn' : 'before';
  const note = (k) => (k === 'before' && s.before ? `${s.before.score} of 5` : k === 'after' && s.after ? `${s.after.score} of 5` : k === 'practice' && s.practice ? `${s.practice.right} of ${s.practice.total}` : STEPS.find((x) => x[0] === k)[2]);
  main.innerHTML = `<div style="${paint(c)}"><div class="chapter-head"><h1 tabindex="-1">${c.title}</h1><p>${c.blurb}</p></div>
    <ol class="path">${STEPS.map(([k, t]) => `<li><a href="#/chapter/${id}/${k}" ${k === step ? 'aria-current="step"' : ''}>${t}<small>${note(k)}</small></a></li>`).join('')}</ol><div id="step"></div></div>`;
  const box = document.getElementById('step');
  ({ before, learn, practice, after })[step](box, c, s);
}
const go = (c, step, label, cls = 'btn') => `<a class="${cls}" href="#/chapter/${c.id}/${step}">${label}</a>`;

function before(box, c, s) {
  if (s.before) {
    box.innerHTML = `<div class="stack"><h2>You have done the before quiz</h2><div class="scores">${scoreRow('Before', s.before)}</div><p>Your after quiz will be compared with this score.</p><div class="row">${go(c, 'learn', 'Go to the lesson')}<button class="btn plain">Start this chapter over</button></div></div>`;
    box.querySelector('button').onclick = () => { store.restart(c.id); route(); };
    return;
  }
  box.innerHTML = `<div class="stack"><h2>What do you know already?</h2><p>Answer 5 questions before the lesson. You are not supposed to know them all. At the end you get 5 more like these, so you can see what changed.</p><button class="btn">Start the before quiz</button>${go(c, 'learn', 'Skip to the lesson', 'link')}</div>`;
  box.querySelector('button').onclick = () => runQuiz(box, c, 'before', (r) => {
    refresh(c.id, 'before');
    done(`<h2>That is your starting point</h2><div class="scores">${scoreRow('Before', r)}</div><p>${r.missed.length ? `Look out for these in the lesson and practice: ${skillNames(c, r.missed)}.` : 'All correct. Try the practice, or pick a harder chapter.'}</p><div class="row">${go(c, 'learn', 'Go to the lesson')}</div>`);
  });
}
function learn(box, c) {
  box.innerHTML = `<h2>Try it</h2><div class="model"></div><div class="lesson">${c.lesson.map((p) => `<section><h2>${p.h}</h2>${p.p.map((t) => `<p>${fmt(t)}</p>`).join('')}${p.example ? `<div class="example"><p>${fmt(p.example.ask)}</p><ol>${p.example.steps.map((t) => `<li>${fmt(t)}</li>`).join('')}</ol></div>` : ''}</section>`).join('')}
    <div class="watch"><strong>Watch out</strong>${fmt(c.watch)}</div><div class="row">${go(c, 'practice', 'Practice this')}<a class="btn plain" href="#/worksheets?c=${c.id}">Print a worksheet</a></div></div>`;
  models[c.model](box.querySelector('.model'));
}
function practice(box, c) {
  runQuiz(box, c, 'practice', (r) => {
    refresh(c.id, 'practice');
    done(`<h2>Practice done</h2><div class="scores">${scoreRow('First try', r)}</div><p>${r.missed.length ? `Worth another look: ${skillNames(c, r.missed)}.` : 'Every one right on the first try.'}</p><div class="row">${go(c, 'after', 'Take the after quiz')}<button class="btn plain" id="again">Practice 10 more</button>${go(c, 'learn', 'Back to the lesson', 'link')}</div>`);
    document.getElementById('again').onclick = () => route();
  });
}
function after(box, c, s) {
  box.innerHTML = `<div class="stack"><h2>${s.after ? 'Take the after quiz again?' : 'See what changed'}</h2>${s.after ? `<div class="scores">${s.before ? scoreRow('Before', s.before) : ''}${scoreRow('After', s.after)}</div>` : ''}<p>${s.before ? 'Five questions on the same skills as your before quiz, with new numbers.' : 'You have not done the before quiz, so there will be nothing to compare with. You can still take this one.'}</p><div class="row"><button class="btn">Start the after quiz</button>${s.before ? '' : go(c, 'before', 'Do the before quiz first', 'btn plain')}</div></div>`;
  box.querySelector('button').onclick = () => runQuiz(box, c, 'after', (r) => {
    refresh(c.id, 'after');
    const b = store.chapter(c.id).before, d = b ? r.score - b.score : 0, n = chapters[chapters.indexOf(c) + 1];
    const msg = !b ? '' : d > 0 ? `${d} more correct than before you started.` : d === 0 ? (r.score === r.total ? 'Full marks both times.' : 'The same score as before. Look through the answers below, then practice again.') : 'Lower than before. That happens with only 5 questions. Look through the answers below, then practice again.';
    done(`<h2>Your results</h2><div class="scores">${b ? scoreRow('Before', b) : ''}${scoreRow('After', r)}</div><p>${msg}</p>${r.missed.length ? `<p>Topics to review: ${skillNames(c, r.missed)}.</p>` : ''}<div class="row">${r.missed.length ? go(c, 'practice', 'Practice again') : ''}${n ? `<a class="btn ${r.missed.length ? 'plain' : ''}" href="#/chapter/${n.id}">Next chapter: ${n.title}</a>` : '<a class="btn plain" href="#/progress">See my progress</a>'}</div><h2>Your answers</h2>${reviewList(r.results)}`);
  });
}
const skillNames = (c, ids) => ids.map((i) => c.skills.find((s) => s.id === i).title.toLowerCase()).join(', ');
// Puts the new score into the chapter's step bar.
function refresh(id, step) {
  const s = store.chapter(id);
  document.querySelectorAll('.path a').forEach((a) => {
    const k = a.getAttribute('href').split('/').pop(), small = a.querySelector('small');
    if (k !== step) return;
    small.textContent = k === 'practice' ? `${s.practice.right} of ${s.practice.total}` : `${s[k].score} of ${s[k].total}`;
  });
}
function done(html) {
  const box = document.getElementById('step');
  box.innerHTML = `<div class="stack">${html}</div>`;
  const h = box.querySelector('h2'); h.tabIndex = -1; h.focus();
  scrollTo(0, 0);
}

// ---------- Worksheets ----------
function worksheets(params) {
  const c = chapterById(params.get('c')) || chapters[0], n = [8, 12, 20].includes(+params.get('n')) ? +params.get('n') : 12;
  const seed = /^\d{1,6}$/.test(params.get('s') || '') ? +params.get('s') : newSeed();
  const set = makeSet(c, Array.from({ length: n }, (_, i) => c.skills[i % c.skills.length].id), seed);
  main.innerHTML = `<div class="no-print stack"><h1 tabindex="-1">Worksheets</h1><p>For classes without enough devices. Every sheet has its own number: type the same number later to get the same questions back.</p>
    <form class="row" id="make"><label>Chapter <select name="c">${chapters.map((x) => `<option value="${x.id}" ${x === c ? 'selected' : ''}>${x.title}</option>`).join('')}</select></label>
      <label>Questions <select name="n">${[8, 12, 20].map((x) => `<option ${x === n ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label>Sheet number <input type="number" name="s" min="1" max="999999" value="${seed}" style="width:8rem"></label>
      <button class="small">Show this sheet</button><button type="button" class="small" id="fresh">New questions</button></form>
    <button class="btn" id="print">Print, or save as PDF</button></div>
    <article class="sheet"><div class="sheet-head"><h2>${c.title}</h2><span>Name ______________________</span><span>Sheet ${seed}</span></div>
      <ol class="questions">${set.map((q) => `<li>${fmt(q.ask)}${q.figure || ''}<span class="line">${q.before ? fmt(q.before) + ' ' : ''}${q.prefix || ''} ____________ ${q.unit ? fmt(q.unit) : ''}</span></li>`).join('')}</ol>
      <div class="key"><h2>Answers: ${c.title}, sheet ${seed}</h2><ol>${set.map((q) => `<li>${fmt(showAnswer(q))}</li>`).join('')}</ol></div></article>`;
  const form = document.getElementById('make'), open = (s) => { const f = new FormData(form); location.hash = `#/worksheets?c=${f.get('c')}&n=${f.get('n')}&s=${s}`; };
  form.onsubmit = (e) => { e.preventDefault(); open(new FormData(form).get('s') || newSeed()); };
  form.querySelectorAll('select').forEach((x) => { x.onchange = () => open(seed); });
  document.getElementById('fresh').onclick = () => open(newSeed());
  document.getElementById('print').onclick = () => print();
}

// ---------- My progress ----------
function progress() {
  const rows = chapters.map((c) => [c, store.chapter(c.id)]), any = rows.some(([, s]) => s.before || s.practice || s.after);
  const cell = (s) => (s ? `${s.score} of ${s.total}` : '');
  main.innerHTML = `<div class="stack wide"><h1 tabindex="-1">My progress</h1><p>This is saved only in this browser, on this device. Nobody else can see it.</p>
    ${any ? `<div class="scroll"><table><thead><tr><th>Chapter</th><th>Before</th><th>Last practice</th><th>After</th><th>To review</th></tr></thead><tbody>${rows.map(([c, s]) => `<tr><th scope="row"><a href="#/chapter/${c.id}">${c.title}</a></th><td>${cell(s.before)}</td><td>${s.practice ? `${s.practice.right} of ${s.practice.total}` : ''}</td><td>${cell(s.after)}</td><td>${s.after ? skillNames(c, s.after.missed) : ''}</td></tr>`).join('')}</tbody></table></div>
    <div class="row no-print"><button class="btn plain" id="clear">Clear my progress</button><span>Do this if you share the device.</span></div>` : '<p>Nothing here yet. Finish a before quiz and it will show up.</p><div class="row"><a class="btn" href="#/">Pick a chapter</a></div>'}</div>`;
  const b = document.getElementById('clear');
  if (b) b.onclick = () => { if (confirm('Clear all progress on this device?')) { store.clearAll(); progress(); } };
}

// ---------- Impact ----------
const place = (() => { try { const d = new Intl.DisplayNames(['en'], { type: 'region' }); return (x) => (/^[A-Z]{2}$/.test(x) ? d.of(x) : x); } catch { return (x) => x; } })();
async function impact(params) {
  const example = params.has('example');
  const head = '<h1 tabindex="-1">Impact</h1><p>How the workbook is being used, from anonymous counts. Nothing here can be traced to a student.</p>';
  if (!example && !config.metricsUrl) {
    main.innerHTML = `<div class="stack">${head}<p>Metrics are not switched on for this copy yet, so there are no results to show.</p><div class="row"><a class="btn" href="#/impact?example">Preview with made-up numbers</a><a href="${config.repoUrl}/blob/main/docs/METRICS.md">How metrics work</a></div></div>`;
    return;
  }
  let s = exampleStats;
  if (!example) {
    main.innerHTML = `<div class="stack">${head}<p>Loading results.</p></div>`;
    const here = location.hash;
    s = await loadStats().catch(() => null);
    if (location.hash !== here) return; // the student has moved to another page
    if (!s) { main.innerHTML = `<div class="stack">${head}<p>The results could not be loaded. Check your connection and reload the page.</p></div>`; return; }
  }
  const add = (k) => s.chapters.reduce((a, c) => a + (c[k] || 0), 0), fin = add('finished');
  const avg = (k) => (fin ? Math.round(s.chapters.reduce((a, c) => a + (c[k] || 0) * c.finished, 0) / fin) : 0);
  const bar = (v, max, label, cls = '') => `<div class="bar"><i class="${cls}" style="width:${max ? 100 * v / max : 0}%"></i><span>${label}</span></div>`;
  const list = (title, head2, rows, max) => `<div><table><caption>${title}</caption><thead><tr><th>${head2}</th><th>Finished chapters</th></tr></thead><tbody>${rows.map(([n, v]) => `<tr><th scope="row">${n}</th><td>${bar(v, max, v)}</td></tr>`).join('')}</tbody></table></div>`;
  const real = s.countries.filter((c) => c.country !== 'Other').length;
  main.innerHTML = `<div class="stack wide">${example ? '<p class="banner"><strong>These numbers are made up.</strong> They only show what this page will look like. No student produced them.</p>' : ''}${head}
    ${fin ? `<div class="tiles"><div><b>${fin}</b><span>chapters finished</span></div><div><b>${avg('before')}% to ${avg('after')}%</b><span>average score, before to after</span></div><div><b>${add('practiced')}</b><span>practice questions answered</span></div><div><b>${real}</b><span>countries with 5 or more</span></div></div>
    <div class="scroll"><table><caption>Average score by chapter</caption><thead><tr><th>Chapter</th><th><span class="legend"><span><i class="first"></i>Before</span><span><i></i>After</span></span></th><th class="num">Started</th><th class="num">Finished</th><th class="num">Average minutes</th></tr></thead><tbody>${s.chapters.filter((c) => c.finished).map((c) => `<tr><th scope="row">${titleOf(c.chapter)}</th><td>${bar(c.before, 100, `${Math.round(c.before)}%`, 'first')}${bar(c.after, 100, `${Math.round(c.after)}%`)}</td><td class="num">${c.started}</td><td class="num">${c.finished}</td><td class="num">${Math.round(c.minutes)}</td></tr>`).join('')}</tbody></table></div>
    <div class="two">${list('Where', 'Country', s.countries.map((c) => [place(c.country), c.finished]), Math.max(...s.countries.map((c) => c.finished)))}${list('When', 'Month', s.months.map((m) => [m.month, m.finished]), Math.max(...s.months.map((m) => m.finished)))}</div>` : '<p>Metrics are on, but nobody has finished a chapter yet.</p>'}
    <section class="stack"><h2>What these numbers can and cannot say</h2><p>They count finished chapters, not students, because we do not track people. One student who finishes three chapters counts three times.</p><p>Only students who took both quizzes are included, and the after quiz comes soon after the lesson. So a higher score shows short-term progress. It does not prove that the skill lasts, or that the workbook alone caused it.</p></section></div>`;
}

// ---------- Teachers ----------
function teachers() {
  main.innerHTML = `<div class="stack"><h1 tabindex="-1">For teachers</h1>
    <h2>Using a chapter in class</h2><p>One chapter takes roughly one or two lessons. Please try it with your own class first, because the pace will vary.</p>
    <ol class="steps"><li><strong>Before quiz.</strong> Students answer 5 questions without help. Tell them it is fine to press "I don’t know this yet".</li><li><strong>Learn.</strong> Put the model on a projector if you have one, and ask students to predict what will happen before you change it.</li><li><strong>Practice.</strong> Ten questions, two tries each, with a hint that depends on the mistake.</li><li><strong>After quiz.</strong> Five questions on the same skills with new numbers.</li></ol>
    <p>To see whether learning lasts, give a <a href="#/worksheets">printed worksheet</a> on the same chapter a week later.</p>
    <h2>Few devices, or no internet?</h2><p>Print worksheets with answer keys. On a phone or computer, open the site once while online. After that, it works offline in the same browser.</p>
    <h2>Privacy</h2><p>There are no accounts, names, cookies or ads. Progress stays on the device. ${config.metricsUrl ? 'The site sends one anonymous message when a student finishes a before quiz, and one with the scores and minutes when they finish the chapter. The date and country are saved with each. Students can switch this off at the bottom of any page.' : 'This copy does not send any results anywhere.'}</p>
    <h2>What each chapter covers</h2><p>Codes are from the US Common Core math standards, as a guide to level. Other curricula teach the same topics in ages 10 to 14.</p>
    <div class="scroll"><table><thead><tr><th>Chapter</th><th>Skills</th></tr></thead><tbody>${chapters.map((c) => `<tr><th scope="row"><a href="#/chapter/${c.id}/learn">${c.title}</a></th><td>${c.skills.map((s) => `${s.title} (${s.standard})`).join('<br>')}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function missing() { main.innerHTML = '<div class="stack"><h1 tabindex="-1">That page does not exist</h1><p>The link may be old or mistyped.</p><a class="btn" href="#/">Go to the chapters</a></div>'; }

// ---------- Navigation ----------
function footer() {
  document.getElementById('site-name').textContent = config.siteName;
  document.getElementById('footer').innerHTML = `<div><span>Run by ${config.runBy}. Free to use and share.</span><a href="${config.repoUrl}">Source code</a>${config.metricsUrl ? `<label><input type="checkbox" id="share" ${store.share ? 'checked' : ''}> Share my scores anonymously</label>` : ''}</div>`;
  const box = document.getElementById('share');
  if (box) box.onchange = () => { store.share = box.checked; };
}
let first = true;
function route() {
  const [path, query] = (location.hash.slice(1) || '/').split('?'), [, page, a, b] = path.split('/'), params = new URLSearchParams(query || '');
  if (!page) home();
  else if (page === 'chapter') chapterPage(a, b);
  else ({ worksheets, progress, impact, teachers }[page] || missing)(params);
  document.querySelectorAll('.top nav a').forEach((l) => { const here = l.getAttribute('href') === `#/${page && page !== 'chapter' ? page : ''}`; if (here) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
  const h = main.querySelector('h1');
  document.title = page && h ? `${h.textContent} - ${config.siteName}` : config.siteName;
  if (!first) { scrollTo(0, 0); if (h && !main.contains(document.activeElement)) h.focus({ preventScroll: true }); }
  first = false;
}
addEventListener('hashchange', route);
// Move the focus without changing the address, so a reload stays on the same page.
document.querySelector('.skip').onclick = (e) => { e.preventDefault(); main.focus(); };
footer();
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
