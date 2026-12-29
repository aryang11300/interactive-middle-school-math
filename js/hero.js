// The opening activity: lay number rods end to end to make exactly 10.
const COLORS = [null, ['#fff', '#1B2A4A'], ['#C8323C', '#fff'], ['#7CC36A', '#1B2A4A'], ['#7A4FB5', '#fff'], ['#F2B81F', '#1B2A4A'], ['#2B8A4E', '#fff'], ['#1B2A4A', '#fff'], ['#8A5A3B', '#fff'], ['#2463C9', '#fff']];
// Ways to write 10 as a sum of 1 to 9 when order does not matter.
export function waysToMake(total, largest) {
  if (total === 0) return 1;
  if (total < 0 || largest === 0) return 0;
  return waysToMake(total - largest, largest) + waysToMake(total, largest - 1);
}
const ALL = waysToMake(10, 9);

export function hero(root) {
  let track = [2, 3];
  const found = new Set();
  root.innerHTML = `<div class="track" aria-label="Your rods"></div>
    <div class="rod-box">${COLORS.slice(1).map(([c, on], i) => `<button type="button" class="rod" data-n="${i + 1}" style="--n:${i + 1};--c:${c};--on:${on}" aria-label="Add a ${i + 1} rod">${i + 1}</button>`).join('')}</div>
    <p class="hero-says" aria-live="polite"></p>`;
  const row = root.querySelector('.track'), say = root.querySelector('.hero-says'), box = root.querySelector('.rod-box');
  const total = () => track.reduce((a, b) => a + b, 0);
  const draw = (message) => {
    row.innerHTML = track.map((n, i) => `<button type="button" class="rod" data-i="${i}" style="--n:${n};--c:${COLORS[n][0]};--on:${COLORS[n][1]}" aria-label="Remove the ${n} rod">${n}</button>`).join('');
    const left = 10 - total();
    box.querySelectorAll('button').forEach((b) => { b.disabled = left > 0 && +b.dataset.n > left; });
    say.textContent = message || (track.length ? `${track.join(' + ')} = ${total()}. ${left} more to go.` : `Pick rods to make exactly 10. There are ${ALL} ways.`);
  };
  box.onclick = (e) => {
    const n = +(e.target.dataset.n || 0);
    if (!n) return;
    if (total() === 10) track = [];
    if (total() + n > 10) return;
    track.push(n);
    if (total() < 10) return draw();
    const key = [...track].sort().join('+'), isNew = !found.has(key);
    found.add(key);
    draw(`${track.join(' + ')} = 10. ${isNew ? `That is ${found.size} of ${ALL} ways.` : 'You already found that one.'} Pick another rod to start again.`);
  };
  row.onclick = (e) => { if (e.target.dataset.i !== undefined) { track.splice(+e.target.dataset.i, 1); draw(); } };
  draw(`2 + 3 = 5. Pick more rods to make exactly 10. There are ${ALL} ways.`);
}
