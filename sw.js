// Lets the workbook open without internet after the first visit.
// It always tries the network first, so updates show up straight away.
const CACHE = 'math-workbook-v1';
const FILES = ['./', 'index.html', 'icon.svg', 'manifest.webmanifest', 'css/style.css',
  'fonts/andika-latin-400-normal.woff2', 'fonts/andika-latin-700-normal.woff2',
  'js/app.js', 'js/config.js', 'js/engine.js', 'js/example-stats.js', 'js/hero.js', 'js/metrics.js', 'js/models.js', 'js/quiz.js', 'js/store.js',
  'js/chapters/index.js', 'js/chapters/fractions.js', 'js/chapters/percents.js', 'js/chapters/ratios.js', 'js/chapters/integers.js',
  'js/chapters/expressions.js', 'js/chapters/equations.js', 'js/chapters/geometry.js', 'js/chapters/data.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('math-workbook-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
