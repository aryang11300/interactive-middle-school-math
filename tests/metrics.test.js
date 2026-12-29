// Runs the metrics service against a real SQLite database in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, * as service from '../metrics-worker/src/index.js';
import { readEvent, SMALL_GROUP } from '../metrics-worker/src/rules.js';
import { finishEvent, startEvent } from '../js/metrics.js';
import { chapters } from '../js/chapters/index.js';

const HOME = 'https://example.org';
function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../metrics-worker/schema.sql', import.meta.url), 'utf8'));
  // The small part of Cloudflare's D1 database that the service uses.
  const DB = { prepare: (sql) => { const s = sqlite.prepare(sql); let args = []; const o = { bind: (...a) => { args = a; return o; }, run: async () => s.run(...args), all: async () => ({ results: s.all(...args) }) }; return o; } };
  const env = { DB, ALLOWED_ORIGIN: HOME };
  const post = (body, country = 'IN', origin = HOME) => {
    const req = new Request('https://m.example/event', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { origin } });
    Object.defineProperty(req, 'cf', { value: { country } });
    return worker.fetch(req, env);
  };
  const stats = async () => (await worker.fetch(new Request('https://m.example/stats'), env)).json();
  return { sqlite, post, stats };
}
const done = (before, after) => finishEvent('ratios', { before: { score: before, total: 5 }, after: { score: after, total: 5 }, practice: { right: 7, total: 10 }, startedAt: Date.now() - 12 * 60000 });

test('saves what the site sends and works out the averages', async () => {
  const { post, stats } = setup();
  assert.equal((await post(startEvent('ratios'))).status, 204);
  for (const [b, a] of [[2, 4], [3, 5], [1, 3], [2, 4], [2, 4]]) assert.equal((await post(done(b, a))).status, 204);
  const s = await stats(), c = s.chapters[0];
  assert.deepEqual([c.started, c.finished, c.before, c.after, c.minutes], [1, 5, 40, 80, 12]);
  assert.deepEqual(s.countries, [{ country: 'IN', finished: 5 }]);
});
test('hides countries with only a few results', async () => {
  const { post, stats } = setup();
  for (let i = 0; i < SMALL_GROUP; i++) await post(done(2, 4), 'KE');
  await post(done(2, 4), 'FJ');
  assert.deepEqual((await stats()).countries, [{ country: 'KE', finished: SMALL_GROUP }, { country: 'Other', finished: 1 }]);
});
test('refuses anything unexpected', async () => {
  const { post, sqlite } = setup();
  for (const bad of ['nope', { event: 'finish', chapter: 'ratios' }, { ...done(2, 4), after: 6 }, { ...done(2, 4), chapter: 'x' }, { event: 'start', chapter: '1; DROP TABLE events' }]) assert.equal((await post(bad)).status, 400);
  assert.equal((await post('x'.repeat(600))).status, 413);
  assert.equal((await post(done(2, 4), 'IN', 'https://evil.example')).status, 403);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM events').get().n, 0);
});
test('extra details such as a name are dropped, never stored', () => {
  assert.deepEqual(Object.keys(readEvent({ ...done(2, 4), name: 'Aisha' })).includes('name'), false);
});
test('the service knows every chapter', () => {
  for (const c of chapters) assert.ok(readEvent(startEvent(c.id)), c.id);
});
test('the service file exports only the service, as Cloudflare requires', () => {
  assert.deepEqual(Object.keys(service), ['default']);
});
