// Remembers progress in this browser only. If the browser blocks storage,
// the workbook still works and simply forgets when the page is closed.
const KEY = 'math-workbook-v1';
let memory = { chapters: {}, share: true };
try { memory = { ...memory, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* storage blocked */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* storage blocked */ } };

export const store = {
  chapter: (id) => memory.chapters[id] || {},
  update(id, change) { memory.chapters[id] = { ...memory.chapters[id], ...change }; save(); },
  restart(id) { delete memory.chapters[id]; save(); },
  clearAll() { memory.chapters = {}; save(); },
  get share() { return memory.share; },
  set share(on) { memory.share = on; save(); },
};
