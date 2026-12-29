// What counts as a valid message, and how small groups are hidden.
// Kept apart from index.js because Cloudflare only allows the service itself
// to be exported from there.
const CHAPTERS = ['fractions', 'percents', 'ratios', 'integers', 'expressions', 'equations', 'geometry', 'data'];
// Countries with fewer finished chapters than this are grouped as "Other",
// so nobody can be picked out in a small group.
export const SMALL_GROUP = 5;

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

// Returns a clean row, or null when the message is not exactly as expected.
export function readEvent(body) {
  if (!body || typeof body !== 'object' || !CHAPTERS.includes(body.chapter)) return null;
  if (body.event === 'start') return { event: 'start', chapter: body.chapter };
  if (body.event !== 'finish') return null;
  const { before, after, outOf, practiceRight, practiceTotal, minutes } = body;
  if (outOf !== 5 || !whole(before, 0, 5) || !whole(after, 0, 5)) return null;
  if (!whole(practiceTotal, 0, 10) || !whole(practiceRight, 0, practiceTotal) || !whole(minutes, 1, 180)) return null;
  return { event: 'finish', chapter: body.chapter, before, after, outOf, practiceRight, practiceTotal, minutes };
}

export function groupSmall(rows) {
  const big = rows.filter((r) => r.finished >= SMALL_GROUP && r.country !== 'XX'), small = rows.filter((r) => !big.includes(r));
  const other = small.reduce((a, r) => a + r.finished, 0);
  return other ? [...big, { country: 'Other', finished: other }] : big;
}
