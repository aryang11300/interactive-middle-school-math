// Anonymous metrics. Two small messages per chapter, and nothing that says
// who the student is: no name, no cookie, no ID, no device details.
// The full list of what is sent is in docs/METRICS.md.
import { config } from './config.js';
import { store } from './store.js';

export const metricsOn = () => Boolean(config.metricsUrl) && store.share && !navigator.globalPrivacyControl;

export function startEvent(chapter) { return { event: 'start', chapter }; }
export function finishEvent(chapter, s) {
  return {
    event: 'finish', chapter,
    before: s.before.score, after: s.after.score, outOf: s.before.total,
    practiceRight: s.practice ? s.practice.right : 0, practiceTotal: s.practice ? s.practice.total : 0,
    minutes: Math.min(180, Math.max(1, Math.round((Date.now() - s.startedAt) / 60000))),
  };
}

export function send(event) {
  if (!metricsOn()) return;
  // Metrics must never get in the way of learning, so failures are ignored.
  fetch(`${config.metricsUrl.replace(/\/$/, '')}/event`, {
    method: 'POST', body: JSON.stringify(event), headers: { 'content-type': 'text/plain' },
    keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
  }).catch(() => {});
}

export async function loadStats() {
  const res = await fetch(`${config.metricsUrl.replace(/\/$/, '')}/stats`, { credentials: 'omit' });
  if (!res.ok) throw new Error(`Stats answered ${res.status}`);
  return res.json();
}
