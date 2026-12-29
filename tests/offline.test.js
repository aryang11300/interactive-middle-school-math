// Every file the site needs must be in the offline list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
test('the offline list is complete and has no missing files', () => {
  const root = new URL('../', import.meta.url), sw = readFileSync(new URL('sw.js', root), 'utf8');
  const listed = [...sw.matchAll(/'([\w./-]+\.\w+)'/g)].map((m) => m[1]);
  for (const f of listed) assert.ok(existsSync(new URL(f, root)), f);
  for (const d of ['js', 'js/chapters', 'css', 'fonts']) for (const f of readdirSync(new URL(d, root))) if (/\.(js|css|woff2)$/.test(f)) assert.ok(listed.includes(`${d}/${f}`), `${d}/${f} is not in sw.js`);
});
