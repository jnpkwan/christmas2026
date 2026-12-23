// Shared by the projector and the phones: the run of show, scoring.
export const G = window.GAME;
// What each game is called on screen.
export const NAMES = { cat: 'No Two Snowflakes', tap: 'Santa Smash', relay: 'Dashing Through the Snow', mlt: 'Naughty or Nice?', spy: 'Undercover Elf' };
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// The whole night as a list of steps. Projector and phones build the same list.
export function buildSteps() {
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
  s.push({ type: 'intro', key: 'i-rel', title: NAMES.relay, emoji: '🛷', line: 'Teams! One sleigh each, and only one of you can move it at a time. When your phone says GO, finish your challenge to pass the baton. Three races: easy, medium, hard.' });
  const Q = G.relay.levels; Q.forEach((v, i) => s.push({ type: 'relay', key: `relay${i + 1}`, n: i + 1, of: Q.length, level: v }));
  s.push({ type: 'board', key: 'b4', title: `After ${NAMES.relay}` });
  s.push({ type: 'intro', key: 'i-mlt', title: NAMES.mlt, emoji: '😇', line: 'Tap a name on your phone. If you pick the same person as most people, you get points!' });
  G.mostLikely.prompts.forEach((p, i) => s.push({ type: 'mlt', key: `m${i}`, prompt: p, n: i + 1, of: G.mostLikely.prompts.length }));
  s.push({ type: 'board', key: 'b2', title: 'After Naughty or Nice' });
  s.push({ type: 'intro', key: 'i-spy', title: NAMES.spy, emoji: '🧝', line: 'Everyone draws the same word, except the undercover elf, who has a different one. Find the elf. If it’s you, don’t get caught!' });
  for (let i = 0; i < G.spy.rounds; i++) s.push({ type: 'spy', key: `s${i}`, n: i + 1, of: G.spy.rounds });
  s.push({ type: 'board', key: 'b3', title: `After ${NAMES.spy}` });
  s.push({ type: 'tap', key: 'tie', tie: true, n: 1, of: 1, level: V[V.length - 1] }); // only when first place is tied
  s.push({ type: 'final', key: 'final' });
  // Each intro starts a game; everything up to its leaderboard belongs to it.
  let g = null;
  s.forEach((x) => { if (x.type === 'intro') g = x.key.slice(2); if (x.tie || x.type === 'final') g = null; if (g) x.game = g; });
  return s;
}

// The drumroll: how long the big screen holds a result back. Phones wait just as long, so they never give it away.
export const SUSPENSE = { cat: 1200, mlt: 1900, spy: 3200, final: 8200 };
export function holdLeft(s, st, now) {
  if (!st || st.cut || !SUSPENSE[s.type]) return 0;
  const from = s.type === 'final' ? st.at : st.phase === 'reveal' ? st.end : 0, left = from ? from + SUSPENSE[s.type] - now : 0;
  return left > 0 && left <= SUSPENSE[s.type] + 1500 ? left : 0;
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
// Everyone sharing first place, once there are points.
export const leaders = (players, points) => ranking(players, points).filter((r) => r.place === 1 && r.score);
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

/* ---------- names as people type them: a returning player, a relay team ---------- */
const squash = (t) => norm(t).replace(/ /g, '');
// Spellings that sound the same: Cathy and Kathy, Jhoan and Joan, Yzzie and Izzy.
const sound = (t) => squash(t).replace(/ph/g, 'f').replace(/ck|c|q/g, 'k').replace(/z/g, 's').replace(/(ie|ey|y)/g, 'i').replace(/h/g, '').replace(/(.)\1+/g, '$1');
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
const slack = (n) => (n < 4 ? 0 : n < 6 ? 1 : n < 9 ? 2 : 3);
// The one name that fits a typed word, or null when none does or it could be two people.
export function whoIs(text, names, voter) {
  const t = squash(text), L = Object.entries(names).map(([pid, n]) => ({ pid, all: squash(n), first: squash(String(n).split(' ')[0]), words: norm(n).split(' ') }));
  if (!t) return null;
  const only = (f) => { const m = L.filter(f); return m.length === 1 ? m[0].pid : null; };
  const exact = only((x) => x.all === t); if (exact) return exact;
  if (voter && names[voter] && ['me', 'myself', 'ako', 'i'].includes(t)) return voter;
  // "Kuya Johann", "Tita Nida": the title isn't part of the name.
  const bare = norm(text).replace(/^(tito|tita|kuya|ate|lolo|lola|ninong|ninang|uncle|auntie|aunty|aunt|mommy|daddy|mama|papa|tatay|nanay) (?=.)/, '');
  if (bare !== norm(text)) return whoIs(bare, names, voter);
  const r = only((x) => x.first === t || x.words.includes(t)) || only((x) => norm(text).split(' ').some((w) => w.length > 2 && (w === x.first || w === x.all)))
    || (sound(text).length > 2 ? only((x) => sound(x.all) === sound(text) || sound(x.first) === sound(text)) : null);
  if (r) return r;
  if (t.length > 2) { const p = only((x) => x.all.startsWith(t)); if (p) return p; }
  if (/^(tito|tita|lolo|lola|kuya|ate|ninong|ninang)$/.test(t)) return null; // Lola isn't a misspelled Lolo
  const near = L.map((x) => ({ pid: x.pid, d: Math.min(slips(t, x.all), slips(t, x.first)) })).sort((a, b) => a.d - b.d);
  return near[0] && near[0].d <= slack(t.length) && !(near[1] && near[1].d === near[0].d) ? near[0].pid : null;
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
export const av = (p) => esc((p && p.av) || '🎄');

/* ---------- Reindeer Relay ---------- */
// A player's team: 0, 1, 2… or -1 (sitting out) or null (not picked yet). What they or the host picked wins over the list.
export function teamOf(p) {
  if (!p) return null;
  if (typeof p.rt === 'number') return p.rt;
  const L = {}; G.relay.teams.forEach((t, i) => t.who.forEach((n) => { L[`${i}|${n}`] = n; })); G.relay.sitOut.forEach((n) => { L[`-1|${n}`] = n; });
  const w = whoIs(p.name, L); return w ? +w.split('|')[0] : null;
}
// Progress travels as one number, 400 at most: leg * 33 + how far (0 to 32).
const STEPS = 32, scale = (leg) => Math.max(1, leg.need / STEPS);
export const packLeg = (legs, i, n) => i * (STEPS + 1) + Math.min(STEPS, Math.floor(n / scale(legs[i])));
export const legDone = (legs, v, i) => (Math.floor((+v || 0) / (STEPS + 1)) === i ? Math.min(legs[i].need, Math.ceil(((+v || 0) % (STEPS + 1)) * scale(legs[i]))) : 0);
