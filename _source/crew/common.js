// Shared by the projector and the phones: the run of show, scoring.
export const G = window.GAME;
// What each game is called on screen.
export const NAMES = { tap: 'Whack-a-Santa', mlt: 'Most Likely To', spy: 'Impostor Elf' };
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Everything people read comes in Taglish (t) and Bisaya (b). The Taglish goes first, the Bisaya sits under it.
export const duo = (b, t) => `${b}<span class="sub" lang="tl">${t}</span>`; // Bisaya first, the Tagalog smaller under it. Both are HTML.
export const bi = (x) => duo(esc(x.b), esc(x.t));
// The whole night as a list of steps. Projector and phones build the same list.
export function buildSteps() {
  // Games appear on the menu in this order.
  const s = [{ type: 'lobby' }, { type: 'menu', key: 'menu' }, { type: 'board', key: 'b-now', title: 'Score karon' }];
  const T = G.tapRace, V = T.rounds.map((n) => T.levels[n]), M = G.mostLikely.prompts.slice(0, G.mostLikely.rounds);
  s.push({ type: 'intro', key: 'i-tap', title: NAMES.tap, emoji: '🎅', line: G.intros.tap });
  V.forEach((v, i) => s.push({ type: 'tap', key: `tap${i + 1}`, n: i + 1, of: V.length, level: v }));
  s.push({ type: 'board', key: 'b1', title: `Human sa ${NAMES.tap}` });
  s.push({ type: 'intro', key: 'i-mlt', title: NAMES.mlt, emoji: '👉', line: G.intros.mlt });
  M.forEach((p, i) => s.push({ type: 'mlt', key: `m${i}`, prompt: p, n: i + 1, of: M.length }));
  s.push({ type: 'board', key: 'b2', title: `Human sa ${NAMES.mlt}` });
  s.push({ type: 'intro', key: 'i-spy', title: NAMES.spy, emoji: '🧝', line: G.intros.spy });
  for (let i = 0; i < G.spy.rounds; i++) s.push({ type: 'spy', key: `s${i}`, n: i + 1, of: G.spy.rounds });
  s.push({ type: 'board', key: 'b3', title: `Human sa ${NAMES.spy}` });
  s.push({ type: 'tap', key: 'tie', tie: true, n: 1, of: 1, level: V[V.length - 1] }); // only when first, second or third place is tied
  s.push({ type: 'final', key: 'final' });
  // Each intro starts a game; everything up to its leaderboard belongs to it.
  let g = null;
  s.forEach((x) => { if (x.type === 'intro') g = x.key.slice(2); if (x.tie || x.type === 'final') g = null; if (g) x.game = g; });
  return s;
}

// The drumroll: how long the big screen holds a result back. Phones wait just as long, so they never give it away.
export const SUSPENSE = { mlt: 1900, spy: 3200, final: 8200 };
// The undercover elves of a round: one, or two when the host picks Two elves.
// Undercover Elf's drawings: from everyone who took part this round. The elves are always in, or they couldn't be caught.
export const drewIn = (list, d, elves) => { const some = list.filter(([pid]) => elves.includes(pid) || (d && d[pid] && (d[pid].s || d[pid].done))); return some.length > elves.length + 1 ? some : list; };
export const elvesOf = (x) => [x && x.spy, x && x.spy2].filter(Boolean);
export const introLine = (s, st) => (s.key === 'i-spy' && st && st.elves === 2 ? G.intros.spy2 : s.line);
export function holdLeft(s, st, now) {
  if (!st || st.cut || !SUSPENSE[s.type]) return 0;
  const from = s.type === 'final' ? st.at : st.phase === 'reveal' ? st.end : 0, left = from ? from + SUSPENSE[s.type] - now : 0;
  return left > 0 && left <= SUSPENSE[s.type] + 1500 ? left : 0;
}

// Points: sum each player's points across every round.
export function totals(points) {
  const tot = {};
  // Tiebreakers only decide who's ahead. They never add points.
  Object.entries(points || {}).filter(([k]) => k !== 'tie').forEach(([, byPid]) => Object.entries(byPid || {}).forEach(([pid, v]) => { tot[pid] = (tot[pid] || 0) + (+v || 0); }));
  return tot;
}
// Everyone in order, best first. Equal scores share a place.
export function ranking(players, points) {
  const tot = totals(points), tb = (points && points.tie) || {};
  const rows = Object.entries(players || {}).filter(([, p]) => p && p.name).map(([pid, p]) => ({ pid, p, score: tot[pid] || 0, tb: +tb[pid] || 0 }))
    .sort((a, b) => b.score - a.score || b.tb - a.tb || (a.p.at || 0) - (b.p.at || 0));
  rows.forEach((r, i) => { r.place = i && rows[i - 1].score === r.score && rows[i - 1].tb === r.tb ? rows[i - 1].place : i + 1; });
  return rows;
}
// Everyone sharing first place, once there are points.
// The next tie that a prize depends on: third place first, so the winner stays a surprise. ok = places the host let people share.
export function openTie(players, points, ok = {}) {
  const rk = ranking(players, points);
  for (const place of [3, 2, 1]) { const g = rk.filter((r) => r.score && r.place === place); if (g.length > 1 && !ok[`p${place}`]) return { place, pids: g.map((r) => r.pid) }; }
  return null;
}
export const NTH = ['', '1st', '2nd', '3rd'];
export const themeOf = (s) => (s.tie ? 'tap' : (s.type !== 'board' && s.game) || 'home');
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
  el.className = 'offline'; el.hidden = true; el.setAttribute('role', 'status'); el.textContent = 'Walay signal. I-check ang Wi-Fi…';
  document.body.appendChild(el);
  let t = 0;
  net.onConn((ok) => { clearTimeout(t); if (ok) el.hidden = true; else t = setTimeout(() => { el.hidden = false; }, 4000); });
}
// The games on the picker, in the order of the list above.
export const gamesOf = (steps) => steps.map((x, i) => ({ x, i })).filter(({ x }) => x.type === 'intro')
  .map(({ x, i }) => ({ id: x.game, title: x.title, emoji: x.emoji, line: x.line, intro: i, rounds: steps.map((y, n) => ({ key: y.key, n, game: y.game, type: y.type })).filter((y) => y.game === x.game && y.type !== 'intro' && y.type !== 'board') }));
export const fmt = (n) => (+n || 0).toLocaleString('en-US');
/* ---------- Most Likely To: one pile per person ---------- */
// A vote is { c: player, n: their name when it was cast }, so a vote for someone who has left still counts.
export const votedFor = (v, players) => (players[v.c] || {}).name || v.n || String(v.c).slice(0, 40);
export function voteGroups(answers, players) {
  const groups = {};
  Object.entries(answers || {}).forEach(([pid, v]) => {
    if (!v || !v.c) return;
    (groups[v.c] = groups[v.c] || { key: v.c, who: players[v.c] ? v.c : null, name: votedFor(v, players), items: [] }).items.push({ pid });
  });
  const L = Object.values(groups).sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name)), top = L.length ? L[0].items.length : 0;
  L.forEach((g) => { g.top = g.items.length === top; });
  return L;
}

