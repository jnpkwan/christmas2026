// Shared by the projector and the phones: the run of show, scoring.
export const G = window.GAME;
// What each game is called on screen.
export const NAMES = { cat: 'No Two Snowflakes', tap: 'Santa Smash', relay: 'Dashing Through the Snow', mlt: 'Naughty or Nice?', spy: 'Undercover Elf', list: 'Checking It Twice' };
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// The whole night as a list of steps. Projector and phones build the same list.
export function buildSteps() {
  // Games appear on the menu in this order.
  const s = [{ type: 'lobby' }, { type: 'menu', key: 'menu' }, { type: 'board', key: 'b-now', title: 'So far' }];
  const C = G.categories;
  if (C && C.prompts && C.prompts.length) {
    s.push({ type: 'intro', key: 'i-cat', title: NAMES.cat, emoji: '❄️', line: 'Type something that fits the category and starts with the letter on the screen. Only unique answers get points!' });
    C.prompts.forEach((p, i) => s.push({ type: 'cat', key: `c${i}`, prompt: p.prompt, letter: p.letter.toUpperCase(), n: i + 1, of: C.prompts.length }));
    s.push({ type: 'board', key: 'b0', title: `After ${NAMES.cat}` });
  }
  const V = G.tapRace.levels;
  s.push({ type: 'intro', key: 'i-tap', title: NAMES.tap, emoji: '🎅', line: 'Whack the Santas on your phone. The more you whack, the faster your avatar runs! Three races: easy, medium, hard.' });
  V.forEach((v, i) => s.push({ type: 'tap', key: `tap${i + 1}`, n: i + 1, of: V.length, level: v }));
  s.push({ type: 'board', key: 'b1', title: `After ${NAMES.tap}` });
  s.push({ type: 'intro', key: 'i-mlt', title: NAMES.mlt, emoji: '😇', line: 'Tap a name on your phone. If you pick the same person as most people, you get points!' });
  G.mostLikely.prompts.forEach((p, i) => s.push({ type: 'mlt', key: `m${i}`, prompt: p, n: i + 1, of: G.mostLikely.prompts.length }));
  s.push({ type: 'board', key: 'b2', title: 'After Naughty or Nice' });
  s.push({ type: 'intro', key: 'i-list', title: NAMES.list, emoji: '📜', line: 'Memorize the pictures on the big screen, then tap them in order on your phone. Miss one and you’re out! The list keeps growing until one of you is left.' });
  s.push({ type: 'list', key: 'list', label: 'Lists', n: 1, of: 1 });
  s.push({ type: 'board', key: 'b5', title: `After ${NAMES.list}` });
  s.push({ type: 'intro', key: 'i-spy', title: NAMES.spy, emoji: '🧝', line: 'Everyone draws the same word, except the undercover elf, who has a different one. Find the elf. If it’s you, don’t get caught!' });
  for (let i = 0; i < G.spy.rounds; i++) s.push({ type: 'spy', key: `s${i}`, n: i + 1, of: G.spy.rounds });
  s.push({ type: 'board', key: 'b3', title: `After ${NAMES.spy}` });
  s.push({ type: 'intro', key: 'i-rel', title: NAMES.relay, emoji: '🛷', line: 'Teams! One sleigh each, and only one of you can move it at a time. When your phone says GO, finish your challenge to pass the baton. Three races: easy, medium, hard.' });
  const Q = G.relay.levels; Q.forEach((v, i) => s.push({ type: 'relay', key: `relay${i + 1}`, n: i + 1, of: Q.length, level: v }));
  s.push({ type: 'board', key: 'b4', title: `After ${NAMES.relay}` });
  s.push({ type: 'tap', key: 'tie', tie: true, n: 1, of: 1, level: V[V.length - 1] }); // only when first, second or third place is tied
  s.push({ type: 'final', key: 'final' });
  // Each intro starts a game; everything up to its leaderboard belongs to it.
  let g = null;
  s.forEach((x) => { if (x.type === 'intro') g = x.key.slice(2); if (x.tie || x.type === 'final') g = null; if (g) x.game = g; });
  return s;
}

// The drumroll: how long the big screen holds a result back. Phones wait just as long, so they never give it away.
export const SUSPENSE = { cat: 1200, mlt: 1900, spy: 3200, list: 2600, final: 8200 };
// The undercover elves of a round: one, or two when the host picks Two elves.
// Undercover Elf's drawings: from everyone who took part this round. The elves are always in, or they couldn't be caught.
export const drewIn = (list, d, elves) => { const some = list.filter(([pid]) => elves.includes(pid) || (d && d[pid] && (d[pid].ready || d[pid].s || d[pid].done))); return some.length > elves.length + 1 ? some : list; };
export const elvesOf = (x) => [x && x.spy, x && x.spy2].filter(Boolean);
export const introLine = (s, st) => (s.key === 'i-spy' && st && st.elves === 2 ? 'Everyone draws the same word, except two undercover elves, who have a different one. Find either elf. If you’re one of them, don’t get caught!' : s.line);
export function holdLeft(s, st, now) {
  if (!st || st.cut || !SUSPENSE[s.type]) return 0;
  const from = s.type === 'final' ? st.at : ['reveal', 'check'].includes(st.phase) ? st.end : 0, left = from ? from + SUSPENSE[s.type] - now : 0;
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
// n people sharing a place split what those places are worth.
export function prize(place, n) { const p = G.prizes.places, sum = p.slice(place - 1, place - 1 + n).reduce((a, b) => a + b, 0); return Math.floor(sum / Math.max(1, n)); }
export const money = (v) => `${G.prizes.sign}${fmt(v)}`;
export const NTH = ['', 'first', 'second', 'third'];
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
    const key = bad ? `x:${pid}` : ((fix.merge || {})[pid] || n.replace(/ /g, '')); // "Halo-halo" = "Halohalo"
    (groups[key] = groups[key] || { key, items: [], bad }).items.push({ pid, text, fits });
  });
  // A likely misspelling of someone else's answer: point it out and let the host decide.
  const live = Object.values(groups).filter((g) => !g.bad);
  live.forEach((g) => { const k = norm(g.items[0].text).replace(/ /g, ''), o = live.find((q) => { if (q === g) return false; const j = norm(q.items[0].text).replace(/ /g, ''), n = Math.min(j.length, k.length); return n > 3 && slips(j, k) <= (n > 8 ? 2 : 1); }); g.like = o ? o.items[0].text : ''; });
  return Object.values(groups).map((g) => Object.assign(g, { status: g.bad ? 'x' : g.items.length === 1 ? 'u' : 'd' }))
    .sort((a, b) => ({ u: 0, d: 1, x: 2 })[a.status] - ({ u: 0, d: 1, x: 2 })[b.status] || b.items.length - a.items.length || a.items[0].text.localeCompare(b.items[0].text));
}

// How many typing slips apart: a wrong, missing, extra or swapped letter counts as one.
function slips(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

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

/* ---------- Reindeer Relay ---------- */
// The team someone picked: 0, 1, 2… or null (not picked yet).
export const teamOf = (p) => (p && G.relay.teams[p.rt] ? p.rt : null);
// Progress travels as one number, 400 at most: leg * 33 + how far (0 to 32).
const STEPS = 32, scale = (leg) => Math.max(1, leg.need / STEPS);
export const packLeg = (legs, i, n) => i * (STEPS + 1) + Math.min(STEPS, Math.floor(n / scale(legs[i])));
export const legDone = (legs, v, i) => (Math.floor((+v || 0) / (STEPS + 1)) === i ? Math.min(legs[i].need, Math.ceil(((+v || 0) % (STEPS + 1)) * scale(legs[i]))) : 0);
