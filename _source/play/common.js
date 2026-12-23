// Shared by the projector and the phones: the run of show, scoring.
export const G = window.GAME;
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// The whole night as a list of steps. Projector and phones build the same list.
export function buildSteps() {
  const s = [{ type: 'lobby' }, { type: 'menu', key: 'menu' }, { type: 'board', key: 'b-now', title: 'So far' }];
  const C = G.categories;
  if (C && C.prompts && C.prompts.length) {
    s.push({ type: 'intro', key: 'i-cat', title: 'Categories', emoji: '🔤', line: 'Type something that fits the category and starts with its letter. Only answers nobody else gave score!' });
    C.prompts.forEach((p, i) => s.push({ type: 'cat', key: `c${i}`, prompt: p.prompt, letter: p.letter.toUpperCase(), n: i + 1, of: C.prompts.length }));
    s.push({ type: 'board', key: 'b0', title: 'After Categories' });
  }
  const R = G.tapRace.rounds;
  s.push({ type: 'intro', key: 'i-tap', title: 'Tap Race', emoji: '🔨', line: 'Whack the moles on your phone. The more you whack, the faster your avatar runs! Hitting an empty hole slows you down.' });
  for (let i = 0; i < R; i++) s.push({ type: 'tap', key: `tap${i + 1}`, n: i + 1, of: R });
  s.push({ type: 'board', key: 'b1', title: 'After the Tap Race' });
  s.push({ type: 'intro', key: 'i-mlt', title: 'Most Likely To', emoji: '🤔', line: 'Vote for a family member. Pick who most people pick and you score!' });
  G.mostLikely.prompts.forEach((p, i) => s.push({ type: 'mlt', key: `m${i}`, prompt: p, n: i + 1, of: G.mostLikely.prompts.length }));
  s.push({ type: 'board', key: 'b2', title: 'After Most Likely To' });
  s.push({ type: 'intro', key: 'i-spy', title: 'Spy', emoji: '🕵️', line: 'Everyone draws the same word, except the spy, who gets a different one. Find the spy. If it’s you, don’t get caught!' });
  for (let i = 0; i < G.spy.rounds; i++) s.push({ type: 'spy', key: `s${i}`, n: i + 1, of: G.spy.rounds });
  s.push({ type: 'board', key: 'b3', title: 'After Spy' });
  s.push({ type: 'final', key: 'final' });
  // Each intro starts a game; everything up to its leaderboard belongs to it.
  let g = null;
  s.forEach((x) => { if (x.type === 'intro') g = x.key.slice(2); if (x.type === 'final') g = null; if (g) x.game = g; });
  return s;
}

// Points: sum each player's points across every round.
export function totals(points) {
  const tot = {};
  Object.values(points || {}).forEach((byPid) => Object.entries(byPid || {}).forEach(([pid, v]) => { tot[pid] = (tot[pid] || 0) + (+v || 0); }));
  return tot;
}
// Everyone in order, best first. Equal scores share a place.
export function ranking(players, points) {
  const tot = totals(points);
  const rows = Object.entries(players || {}).filter(([, p]) => p && p.name).map(([pid, p]) => ({ pid, p, score: tot[pid] || 0 }))
    .sort((a, b) => b.score - a.score || (a.p.at || 0) - (b.p.at || 0));
  rows.forEach((r, i) => { r.place = i && rows[i - 1].score === r.score ? rows[i - 1].place : i + 1; });
  return rows;
}
// Keep the screen on during the game (browsers want a tap first, and drop it when the tab is hidden).
export function keepAwake() {
  let lock = null, busy = false;
  const ask = async () => {
    if (busy || !navigator.wakeLock || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
    busy = true;
    try { lock = await navigator.wakeLock.request('screen'); } catch { /* low battery or unsupported: the game still works */ }
    busy = false;
  };
  document.addEventListener('click', ask);
  document.addEventListener('visibilitychange', ask);
}
// A banner when the connection has been gone for a few seconds.
export function watchConnection(net) {
  const el = document.createElement('div');
  el.className = 'offline'; el.hidden = true; el.setAttribute('role', 'status'); el.textContent = 'No connection. Check the Wi-Fi…';
  document.body.appendChild(el);
  let t = 0;
  net.onConn((ok) => { clearTimeout(t); if (ok) el.hidden = true; else t = setTimeout(() => { el.hidden = false; }, 4000); });
}
// The games on the picker, in the order of the list above.
export const gamesOf = (steps) => steps.map((x, i) => ({ x, i })).filter(({ x }) => x.type === 'intro')
  .map(({ x, i }) => ({ id: x.game, title: x.title, emoji: x.emoji, line: x.line, intro: i, rounds: steps.map((y, n) => ({ key: y.key, n, game: y.game, type: y.type })).filter((y) => y.game === x.game && y.type !== 'intro' && y.type !== 'board') }));
export const fmt = (n) => (+n || 0).toLocaleString('en-US');
/* ---------- Categories: same answer = no points ---------- */
// "The Jollibee!" -> "jollibee"; "Candy Canes" -> "candy cane"
export function norm(t) {
  let s = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’']/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(the|a|an) /, '');
  return s.split(' ').map((w) => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w)).join(' ');
}
// Group everyone's answers. fix = host corrections: { reject:{pid:true}, allow:{pid:true}, merge:{pid:groupKey} }
export function catGroups(answers, letter, fix) {
  fix = fix || {};
  const L = String(letter || '').toLowerCase(), groups = {};
  Object.entries(answers || {}).forEach(([pid, v]) => {
    const text = v && typeof v.c === 'string' ? v.c.trim() : '';
    if (!text) return;
    const n = norm(text);
    const fits = !!n && n[0] === L;
    const bad = (fix.reject || {})[pid] || (!fits && !(fix.allow || {})[pid]);
    const key = bad ? `x:${pid}` : ((fix.merge || {})[pid] || n);
    (groups[key] = groups[key] || { key, items: [], bad }).items.push({ pid, text, fits });
  });
  return Object.values(groups).map((g) => Object.assign(g, { status: g.bad ? 'x' : g.items.length === 1 ? 'u' : 'd' }))
    .sort((a, b) => ({ u: 0, d: 1, x: 2 })[a.status] - ({ u: 0, d: 1, x: 2 })[b.status] || b.items.length - a.items.length || a.items[0].text.localeCompare(b.items[0].text));
}

/* ---------- Spy: drawings are strokes on a 200 x 200 page, "x,y x,y;x,y x,y" ---------- */
export function drawingSVG(d) {
  const ok = typeof d === 'string' && /^[\d, ;]*$/.test(d) ? d : '';
  const lines = ok.split(';').filter(Boolean).map((l) => `<polyline points="${l.includes(' ') ? l : `${l} ${l}`}"/>`).join('');
  return `<svg class="drawing" viewBox="0 0 200 200" aria-hidden="true">${lines}</svg>`;
}
export const av = (p) => esc((p && p.av) || '🎄');
