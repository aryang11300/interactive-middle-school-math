// A tiny metrics service for Cloudflare Workers.
//   POST /event  saves one anonymous row
//   GET  /stats  returns totals only, never single rows
import { readEvent, groupSmall } from './rules.js';

async function stats(db) {
  const all = async (sql) => (await db.prepare(sql).all()).results;
  const [chapters, countries, months] = await Promise.all([
    all(`SELECT chapter, SUM(event = 'start') AS started, SUM(event = 'finish') AS finished,
           AVG(100.0 * before_score / out_of) AS before, AVG(100.0 * after_score / out_of) AS after,
           AVG(minutes) AS minutes, SUM(practice_total) AS practiced
         FROM events GROUP BY chapter`),
    all(`SELECT country, COUNT(*) AS finished FROM events WHERE event = 'finish' GROUP BY country ORDER BY finished DESC`),
    all(`SELECT substr(day, 1, 7) AS month, COUNT(*) AS finished FROM events WHERE event = 'finish' GROUP BY month ORDER BY month`),
  ]);
  return { chapters, countries: groupSmall(countries), months };
}

export default {
  async fetch(request, env) {
    const cors = { 'access-control-allow-origin': env.ALLOWED_ORIGIN, vary: 'origin' };
    const reply = (body, status = 200, extra = {}) => new Response(body === null ? null : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...cors, ...extra } });
    const { pathname } = new URL(request.url);
    try {
      if (request.method === 'GET' && pathname === '/stats') return reply(await stats(env.DB), 200, { 'cache-control': 'public, max-age=300' });
      if (request.method === 'POST' && pathname === '/event') {
        if (request.headers.get('origin') !== env.ALLOWED_ORIGIN) return reply({ error: 'Wrong origin' }, 403);
        const raw = await request.text();
        if (raw.length > 500) return reply({ error: 'Too long' }, 413);
        let body;
        try { body = JSON.parse(raw); } catch { return reply({ error: 'Not JSON' }, 400); }
        const row = readEvent(body);
        if (!row) return reply({ error: 'Not a valid event' }, 400);
        // Cloudflare works out the country. The IP address is never read or saved here.
        const country = /^[A-Z]{2}$/.test(request.cf?.country || '') ? request.cf.country : 'XX';
        await env.DB.prepare('INSERT INTO events VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(new Date().toISOString().slice(0, 10), row.event, row.chapter, country, row.before ?? null, row.after ?? null, row.outOf ?? null, row.practiceRight ?? null, row.practiceTotal ?? null, row.minutes ?? null).run();
        return reply(null, 204);
      }
      return reply({ error: 'Not found' }, 404);
    } catch (e) {
      console.error(e);
      return reply({ error: 'Something went wrong' }, 500);
    }
  },
};
