// Projector screen. The host is the referee: it moves the game along and writes the scores.
import QRCode from 'qrcode';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged } from 'firebase/auth';
import { net } from './net.js';
import { G, esc, buildSteps, teamById, teamName, roster, totals, teamScores, fmt, catGroups, keepAwake, watchConnection, drawingSVG, av } from './common.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps();
const demo = !net.live || /[?&]demo\b/.test(location.search);

let st = null, players = {}, names = {}, points = {}, ans = {}, taps = {}, draws = {}, catfix = {}, meta = {};
let picked = new Set(); // answer groups the host has selected to merge
let builtKey = '', user = null, bots = false, firstCheck = false, chipSig = '';


let raf = 0;
function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }

const cur = () => steps[(st && st.step) || 0] || steps[0];
const joined = () => Object.entries(players).filter(([, p]) => p && teamById[p.team]);
const ansKey = () => cur().key;
const tn = (id) => teamName(id, names);

/* ---------- moving the game along ---------- */
const played = (k) => [points[k], ans[k], taps[k]].some((o) => o && Object.keys(o).length);
// fresh = play it (again) from the top. Otherwise a round that was already played opens on its results.
function open(i, fresh) {
  const s = steps[i], k = s.key, now = net.now();
  const base = { step: i, run: (st && st.run) || newRun(), phase: 'show', t0: now, limit: 0, at: now };
  if (['tap', 'mlt', 'cat', 'spy'].includes(s.type)) {
    if (!fresh && played(k)) return net.set('state', Object.assign(base, { phase: s.type === 'tap' ? 'done' : 'reveal' }, meta[k] || {}));
    ['points', 'ans', 'tap', 'draw', 'catfix', 'catres', 'meta'].forEach((p) => net.remove(`${p}/${k}`));
  }
  let m = null;
  if (s.type === 'tap') Object.assign(base, { phase: 'ready' });
  if (s.type === 'mlt') Object.assign(base, { phase: 'open', limit: G.mostLikely.seconds * 1000 });
  if (s.type === 'cat') { const L = G.categories.letters; m = { letter: L[Math.floor(Math.random() * L.length)] }; Object.assign(base, { phase: 'open', limit: G.categories.seconds * 1000 }); }
  if (s.type === 'spy') { m = pickSpy(k); Object.assign(base, { phase: 'draw', limit: G.spy.drawSeconds * 1000 }); }
  if (m) net.set(`meta/${k}`, m);
  return net.set('state', Object.assign(base, m || {}));
}
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
// A new spy and a new pair of words each round, until they run out.
function pickSpy(k) {
  const past = Object.entries(meta).filter(([q, v]) => q !== k && v && v.spy).map(([, v]) => v);
  const all = joined().map(([pid]) => pid), left = all.filter((pid) => !past.some((v) => v.spy === pid));
  const ws = G.spy.words.map((_, i) => i), wl = ws.filter((i) => !past.some((v) => v.pair === i));
  return { spy: pickOne(left.length ? left : all) || null, pair: pickOne(wl.length ? wl : ws), flip: Math.random() < .5 ? 1 : 0 };
}
const words = () => { const w = G.spy.words[st.pair] || ['?', '?']; return st.flip ? { all: w[1], spy: w[0] } : { all: w[0], spy: w[1] }; };
const newRun = () => 'r' + Date.now().toString(36);

function next() {
  if (!st) return open(0);
  const s = cur(), ph = st.phase, now = net.now();
  if (s.type === 'tap' && ph === 'ready') return net.update('state', { phase: 'go', t0: now + 3500, limit: G.tapRace.seconds * 1000 });
  if (s.type === 'tap' && ph === 'go') return finishTap();
  if (s.type === 'mlt' && ph === 'open') return reveal();
  if (s.type === 'cat' && ph === 'open') return revealCat();
  if (s.type === 'spy' && ph === 'draw') return startVote();
  if (s.type === 'spy' && ph === 'vote') return reveal();
  if (st.step + 1 < steps.length) return open(st.step + 1);
}
function back() { if (st && st.step > 0) open(st.step - 1); }

function startVote() { net.update('state', { phase: 'vote', t0: net.now(), limit: G.spy.voteSeconds * 1000 }); }
function tally(a) { const t = {}; Object.values(a || {}).forEach((v) => { if (v && v.c) t[v.c] = (t[v.c] || 0) + 1; }); return t; }
// Caught = the spy has more votes than anyone else. A tie lets the spy slip away.
function spyCaught(t) { const mine = t[st.spy] || 0; return mine > 0 && Object.entries(t).every(([pid, v]) => pid === st.spy || v < mine); }

function reveal() {
  const s = cur(), k = s.key, a = ans[k] || {}, pts = {}, t = tally(a);
  if (s.type === 'mlt') {
    const top = Math.max(0, ...Object.values(t));
    Object.entries(a).forEach(([pid, v]) => { if (top && v && t[v.c] === top) pts[pid] = G.mostLikely.points; });
  } else if (s.type === 'spy') {
    Object.entries(a).forEach(([pid, v]) => { if (v && pid !== st.spy && v.c === st.spy) pts[pid] = G.spy.catchPoints; });
    if (st.spy && !spyCaught(t)) pts[st.spy] = G.spy.escapePoints;
  }
  net.set(`points/${k}`, Object.keys(pts).length ? pts : null);
  net.update('state', { phase: 'reveal' });
}

// Unique answers score; shared answers and answers that don't fit score nothing.
function scoreCat() {
  const s = cur(), gs = catGroups(ans[s.key], st.letter, catfix[s.key]), pts = {}, res = {};
  gs.forEach((g) => g.items.forEach((it) => { res[it.pid] = g.status; if (g.status === 'u') pts[it.pid] = G.categories.points; }));
  net.set(`points/${s.key}`, Object.keys(pts).length ? pts : null);
  net.set(`catres/${s.key}`, Object.keys(res).length ? res : null);
}
function revealCat() { picked = new Set(); scoreCat(); net.update('state', { phase: 'reveal' }); }
function fixCat(mut) {
  const s = cur(), f = JSON.parse(JSON.stringify(catfix[s.key] || {}));
  mut(f); catfix[s.key] = f;
  net.set(`catfix/${s.key}`, f).then(() => { scoreCat(); });
  builtKey = ''; schedule();
}

function finishTap() {
  const s = cur(), race = raceStandings(), pts = {}, best = race.length ? race[0].n : 0;
  race.forEach((r) => { if (r.n > 0) pts[r.pid] = Math.round(G.tapRace.points * r.n / best / 10) * 10; });
  net.set(`points/${s.key}`, Object.keys(pts).length ? pts : null);
  net.update('state', { phase: 'done' });
}
function raceStandings() {
  const t = taps[cur().key] || {};
  return joined().map(([pid, p]) => ({ pid, p, n: +t[pid] || 0 })).sort((x, y) => y.n - x.n);
}

async function reset() {
  await net.remove('');
  await net.set('state', { step: 0, phase: 'show', run: newRun(), t0: net.now(), limit: 0 });
}

/* ---------- timer: auto-advance when time is up or everyone is in ---------- */
setInterval(() => {
  if (!st) return;
  const s = cur(), now = net.now(), left = st.limit ? Math.max(0, st.t0 + st.limit - now) : 0;
  const t = $('timer');
  if (t) t.textContent = Math.ceil(left / 1000);
  if (s.type === 'tap' && st.phase === 'go') { tickRace(now); if (now > st.t0 + st.limit + 700) finishTap(); }
  const n = joined().length, k = ansKey();
  const alive = Object.keys(ans[k] || {}).filter((pid) => players[pid]).length;
  if (s.type === 'mlt' && st.phase === 'open' && (left <= 0 || (n && alive >= n))) reveal();
  if (s.type === 'cat' && st.phase === 'open' && (left <= 0 || (n && alive >= n))) revealCat();
  // Phones save each stroke as it's drawn; the extra moment lets the last one arrive.
  if (s.type === 'spy' && st.phase === 'draw' && (now > st.t0 + st.limit + 1500 || (n && doneCount() >= n))) startVote();
  if (s.type === 'spy' && st.phase === 'vote' && (left <= 0 || (n && alive >= n))) reveal();
  if (bots) botTick(s, now);
}, 250);
const doneCount = () => Object.entries(draws[cur().key] || {}).filter(([pid, v]) => v && v.done && players[pid]).length;

/* ---------- screens ---------- */
function render() {
  if (!user) return;
  const s = cur();
  const key = st ? `${st.run}|${st.step}|${st.phase}|${st.at || 0}` : 'none';
  if (key !== builtKey) { builtKey = key; build(s); }
  live(s);
  $('where').textContent = where(s);
  const j = $('jump'); if (st && document.activeElement !== j) j.value = String(st.step);
}

function where(s) {
  if (s.type === 'lobby') return 'Lobby';
  if (s.type === 'intro') return s.title;
  if (s.type === 'tap') return `Tap Race · ${s.n} of ${s.of}`;
  if (s.type === 'spy') return `Spy · ${s.n} of ${s.of}`;
  if (s.type === 'mlt') return `Most Likely To · ${s.n} of ${s.of}`;
  if (s.type === 'cat') return `Categories · ${s.n} of ${s.of}`;
  if (s.type === 'board') return 'Leaderboard';
  return 'Final';
}

function build(s) {
  const el = $('stage');
  const ph = st ? st.phase : 'show';
  document.body.dataset.type = s.type;
  if (s.type === 'lobby') {
    el.innerHTML = `<div class="lobby">
      <div class="join"><p class="eyebrow">Game night</p><h1>Grab your phone!</h1>
        <div class="qr" id="qr"></div><p class="url" id="url"></p>
        ${net.live ? '' : '<p class="demo-note">Demo mode: open this link in another tab to play along.</p>'}</div>
      <div class="teams" id="lobbyTeams"></div></div>`;
    const url = new URL('./', location.href).href;
    $('url').textContent = url.replace(/^https?:\/\//, '');
    QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#0A0B1E', light: '#FFFFFF' } }).then((svg) => { if ($('qr')) $('qr').innerHTML = svg; });
  } else if (s.type === 'intro') {
    el.innerHTML = `<div class="intro"><div class="big-emoji">${s.emoji}</div><h1>${esc(s.title)}</h1><p class="lede">${esc(s.line)}</p></div>`;
  } else if (s.type === 'tap') {
    const rs = joined().sort((a, b) => G.teams.findIndex((t) => t.id === a[1].team) - G.teams.findIndex((t) => t.id === b[1].team));
    const cols = rs.length > 12 ? 2 : 1;
    el.innerHTML = `<div class="race"><div class="race-head"><h2>Tap Race${s.of > 1 ? ` <span>${s.n} of ${s.of}</span>` : ''}</h2><p class="race-msg" id="raceMsg">${ph === 'ready' ? 'Phones ready? Press Next to start.' : ''}</p><div class="count" id="count"></div></div>
      <div class="lanes" style="--rows:${Math.ceil(rs.length / cols) || 1};--cols:${cols}">${rs.map(([pid, p]) => `<div class="lane" id="lane-${esc(pid)}"><span class="ln">${esc(p.name)}</span><div class="track"><div class="run"><span class="racer" id="r-${esc(pid)}">${av(p)}</span></div></div><span class="lt" id="lt-${esc(pid)}"></span></div>`).join('')}</div></div>`;
    if (ph === 'done') showRaceResult();
  } else if (s.type === 'mlt') {
    el.innerHTML = `<div class="q"><p class="eyebrow">Most Likely To · ${s.n} of ${s.of}</p><h1 class="prompt">${esc(s.prompt)}</h1>
      ${ph === 'open' ? `<div class="answered"><span id="inCount">0</span> voted</div>` : `<div class="bars" id="bars"></div>`}</div>`;
    if (ph === 'reveal') revealMlt();
  } else if (s.type === 'cat') {
    if (ph === 'open') {
      el.innerHTML = `<div class="q cat"><p class="eyebrow">Categories · ${s.n} of ${s.of}</p>
        <div class="cat-row"><h1 class="prompt">${esc(s.prompt)}</h1><div class="letter">${esc(st.letter)}</div></div>
        <p class="lede">Type an answer that starts with <b>${esc(st.letter)}</b>. If anyone else says it too, it doesn’t count!</p>
        <div class="answered"><span id="inCount">0</span> answered</div></div>`;
    } else {
      el.innerHTML = `<div class="q cat"><div class="cat-head"><p class="eyebrow">Categories · ${s.n} of ${s.of}</p><div class="letter sm">${esc(st.letter)}</div></div>
        <h2 class="prompt sm">${esc(s.prompt)}</h2><div class="chips" id="chips"></div><p class="hint" id="catHint"></p></div>`;
      drawChips(s);
    }
  } else if (s.type === 'spy') {
    const head = `<p class="eyebrow">Spy · ${s.n} of ${s.of}</p>`;
    if (ph === 'draw') {
      el.innerHTML = `<div class="q spy">${head}<h1 class="prompt">Draw the word on your phone!</h1>
        <p class="lede">One of you has a different word. Keep your phone to yourself 🤫</p><div class="answered"><span id="inCount">0</span> done</div></div>`;
    } else if (ph === 'vote') {
      el.innerHTML = `<div class="q spy">${head}<h2 class="prompt sm">Who’s the spy?</h2><div class="gallery" id="gallery"></div><div class="answered"><span id="inCount">0</span> voted</div></div>`;
      gallery();
    } else {
      const sp = players[st.spy], w = words(), t = tally(ans[s.key]), caught = spyCaught(t);
      const rows = Object.entries(t).filter(([pid]) => players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([pid, v]) => ({ label: `${av(players[pid])} ${esc(players[pid].name)}${pid === st.spy ? ' 🕵️' : ''}`, v, valText: `${v} vote${v === 1 ? '' : 's'}`, color: pid === st.spy ? 'var(--barfill)' : 'rgba(243,238,227,.35)' }));
      el.innerHTML = `<div class="unmask"><div class="card big">${drawingSVG(((draws[s.key] || {})[st.spy] || {}).d)}</div>
        <div>${head}<h1>${sp ? `${av(sp)} ${esc(sp.name)}` : 'Nobody'} was the spy!</h1>
        <p class="stamp">${caught ? 'Caught!' : 'Got away!'}</p>
        <p class="lede">Everyone drew <b>${esc(w.all)}</b>. The spy drew <b>${esc(w.spy)}</b>.</p><div class="bars" id="bars">${rows.length ? barsHTML(rows, rows[0].v) : ''}</div></div></div>`;
      race();
    }
  } else if (s.type === 'board') {
    el.innerHTML = `<div class="board"><p class="eyebrow">${esc(s.title)}</p><h1>Leaderboard</h1><div class="bars" id="bars"></div><div class="tops" id="tops"></div></div>`;
    boardBars();
  } else if (s.type === 'final') {
    const ts = teamScores(players, totals(points)), w = ts[0];
    el.innerHTML = `<div class="final"><p class="eyebrow">Game night champions</p>
      <div class="big-emoji">${w ? teamById[w.id].emoji : '🏆'}</div><h1>${w ? esc(tn(w.id)) : 'Nobody played!'}</h1>
      <p class="lede">${w ? `${fmt(w.score)} points${topPlayer()}` : ''}</p><div class="bars" id="bars"></div></div>`;
    boardBars(true); confetti();
  }
  if (s.type !== 'final') stopConfetti();
  $('timerWrap').hidden = !(st && st.limit && ['open', 'draw', 'vote'].includes(st.phase));
  if (!(s.type === 'cat' && ph === 'reveal')) $('merge').hidden = true;
}

function topPlayer() {
  const b = Object.entries(totals(points)).filter(([pid]) => players[pid]).sort((x, y) => y[1] - x[1])[0];
  return b ? ` · Top player: ${av(players[b[0]])} ${esc(players[b[0]].name)}` : '';
}
// Everyone's drawing, as large as the screen allows.
function gallery() {
  const box = $('gallery'), d = draws[cur().key] || {}; if (!box) return;
  const list = joined(), n = list.length || 1;
  const W = Math.min(1600, innerWidth * .9), H = innerHeight - 56 - innerHeight * .3, label = Math.max(26, innerHeight * .034);
  let size = 0;
  for (let c = 1; c <= n; c++) size = Math.max(size, Math.min(W / c - 12, H / Math.ceil(n / c) - label - 12));
  box.style.setProperty('--s', `${Math.floor(size)}px`); box.style.setProperty('--l', `${Math.floor(label)}px`);
  box.innerHTML = list.map(([pid, p]) => `<figure><div class="card">${drawingSVG((d[pid] || {}).d)}</div><figcaption>${av(p)} ${esc(p.name)}</figcaption></figure>`).join('');
}
addEventListener('resize', () => { if (cur().type === 'spy') gallery(); });

// Parts that change while a screen is up: lobby names, answer counts.
function live(s) {
  if (s.type === 'lobby' && $('lobbyTeams')) {
    const by = {}; joined().forEach(([, p]) => { (by[p.team] = by[p.team] || []).push(`${(p.av || '')} ${p.name}`); });
    const box = $('lobbyTeams');
    const html = G.teams.map((t) => `<div class="lt-card"><label><span>${t.emoji}</span><input data-team="${t.id}" value="${esc(tn(t.id))}" aria-label="Team name for ${esc(t.name)}"></label>
      <p>${(by[t.id] || []).map(esc).join(' · ') || '<i>Waiting…</i>'}</p></div>`).join('');
    // Don't clobber a team name while it's being typed
    if (!box.contains(document.activeElement)) box.innerHTML = html + `<p class="count-all">${joined().length} joined</p>`;
  }
  const ic = $('inCount');
  if (ic) {
    ic.textContent = s.type === 'spy' && st.phase === 'draw' ? doneCount() : Object.keys(ans[s.key] || {}).length;
  }
  if (s.type === 'cat' && st.phase === 'reveal') { const sig = JSON.stringify([ans[s.key], catfix[s.key], [...picked]]); if (sig !== chipSig) { chipSig = sig; drawChips(s); } }
}

function drawChips(s) {
  const box = $('chips'); if (!box) return;
  const gs = catGroups(ans[s.key], st.letter, catfix[s.key]);
  const nu = gs.filter((g) => g.status === 'u').length;
  box.innerHTML = gs.length ? gs.map((g) => {
    const names = g.items.map((it) => esc((players[it.pid] || {}).name || '?')).join(', ');
    const label = g.status === 'u' ? `+${G.categories.points}` : g.status === 'd' ? `×${g.items.length}` : (g.items[0].fits ? 'Out' : `Not ${esc(st.letter)}`);
    return `<div class="chip ${g.status}${picked.has(g.key) ? ' sel' : ''}" data-g="${esc(g.key)}"><b>${esc(g.items[0].text)}</b><span class="by">${names}</span><span class="tag">${label}</span><button class="x" data-x="${esc(g.key)}" title="${g.status === 'x' ? 'Allow it' : 'Throw it out'}">${g.status === 'x' ? '↺' : '✕'}</button></div>`;
  }).join('') : '<p class="lede">No answers!</p>';
  $('catHint').textContent = `${nu} unique answer${nu === 1 ? '' : 's'} · Tap ✕ to throw an answer out · Select two to mark them the same`;
  $('merge').hidden = picked.size < 2;
}
document.addEventListener('click', (e) => {
  const s = cur(); if (!st || s.type !== 'cat' || st.phase !== 'reveal') return;
  const gs = catGroups(ans[s.key], st.letter, catfix[s.key]);
  const x = e.target.closest && e.target.closest('[data-x]');
  if (x) {
    const g = gs.find((q) => q.key === x.dataset.x); if (!g) return;
    fixCat((f) => { f.reject = f.reject || {}; f.allow = f.allow || {};
      g.items.forEach((it) => { if (g.status === 'x') { delete f.reject[it.pid]; if (!it.fits) f.allow[it.pid] = true; } else { f.reject[it.pid] = true; } }); });
    return;
  }
  const c = e.target.closest && e.target.closest('.chip[data-g]');
  if (c && !c.classList.contains('x')) { const k = c.dataset.g; picked.has(k) ? picked.delete(k) : picked.add(k); drawChips(s); }
});
function mergePicked() {
  const s = cur(), gs = catGroups(ans[s.key], st.letter, catfix[s.key]).filter((g) => picked.has(g.key) && g.status !== 'x');
  if (gs.length < 2) return;
  const into = gs[0].key;
  fixCat((f) => { f.merge = f.merge || {}; gs.forEach((g) => g.items.forEach((it) => { f.merge[it.pid] = into; })); });
  picked = new Set();
}

function barsHTML(rows, maxV) {
  return rows.map((r, i) => `<div class="bar" style="--i:${i}"><div class="bl"><span>${r.label}</span><b>${r.valText}</b></div>
    <div class="bt"><i style="--w:${maxV ? (r.v / maxV) * 100 : 0}%;background:${r.color || 'var(--barfill)'}"></i></div></div>`).join('');
}
function revealMlt() {
  const t = tally(ans[cur().key]);
  const rows = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v], i) => ({ label: `${i === 0 ? '👑 ' : ''}${esc(n)}`, v, valText: `${v} vote${v === 1 ? '' : 's'}` }));
  $('bars').innerHTML = rows.length ? barsHTML(rows, rows[0].v) : '<p class="lede">No votes!</p>';
  race();
}
function boardBars(final) {
  const tot = totals(points), ts = teamScores(players, tot);
  const max = Math.max(1, ...ts.map((t) => t.score));
  $('bars').innerHTML = barsHTML(ts.map((t, i) => ({ label: `${final && i === 0 ? '🏆 ' : `${i + 1}. `}${teamById[t.id].emoji} ${esc(tn(t.id))}`, v: t.score, valText: fmt(t.score) })), max);
  if ($('tops')) {
    const top = Object.entries(tot).filter(([pid]) => players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    $('tops').innerHTML = top.length ? `<p class="small">Top players</p>${top.map(([pid, v], i) => `<span>${['🥇', '🥈', '🥉'][i]} ${av(players[pid])} ${esc(players[pid].name)} <b>${fmt(v)}</b></span>`).join('')}` : '';
  }
  race();
}
function race() { requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.bt i').forEach((i) => i.classList.add('go')))); }

// Tap race: every player's avatar moves with the moles they've whacked.
function placeRacers(rs) {
  const best = Math.max(12, rs.length ? rs[0].n : 0) * 1.06;
  rs.forEach((r) => { const e = $(`r-${r.pid}`), l = $(`lt-${r.pid}`); if (e) e.style.left = `${(r.n / best) * 100}%`; if (l) l.textContent = r.n; });
}
function tickRace(now) {
  const rs = raceStandings(), c = $('count'), m = $('raceMsg'), toGo = st.t0 - now;
  placeRacers(rs);
  if (c) c.textContent = toGo > 0 ? Math.ceil(toGo / 1000) : Math.max(0, Math.ceil((st.t0 + st.limit - now) / 1000));
  if (m) m.innerHTML = toGo > 0 ? 'Get ready…' : now >= st.t0 + st.limit ? 'Time!' : rs[0] && rs[0].n ? `${av(rs[0].p)} ${esc(rs[0].p.name)} leads` : 'Whack those moles!';
}
function showRaceResult() {
  const rs = raceStandings(); placeRacers(rs);
  // People with the same count share a place.
  const marks = [...new Set(rs.map((r) => r.n))].filter(Boolean).slice(0, 3);
  rs.forEach((r) => { const i = marks.indexOf(r.n), l = $(`lt-${r.pid}`), q = $(`lane-${r.pid}`); if (i >= 0 && l) l.textContent = `${['🥇', '🥈', '🥉'][i]} ${r.n}`; if (i === 0 && q) q.classList.add('won'); });
  const w = rs.filter((r) => r.n && r.n === marks[0]);
  $('raceMsg').innerHTML = w.length ? `${w.slice(0, 3).map((r) => `${av(r.p)} <b>${esc(r.p.name)}</b>`).join(' & ')} win${w.length > 1 ? '' : 's'}!` : 'Nobody whacked a mole!';
}

/* ---------- confetti on the final screen ---------- */
let cf = null;
function confetti() {
  const c = $('fx'), x = c.getContext('2d'); let W, H;
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; size(); addEventListener('resize', size);
  const cols = ['#94283A', '#C48A4A', '#E3D8C3', '#F3EEE3', '#8FA052', '#E2B86B', '#A65A1E'];
  const P = Array.from({ length: 220 }, () => ({ x: Math.random() * W, y: -Math.random() * H, w: 7 + Math.random() * 7, h: 11 + Math.random() * 9, vy: 2 + Math.random() * 3, vx: Math.random() - .5, r: Math.random() * 6, vr: (Math.random() - .5) * .2, p: Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
  cancelAnimationFrame(cf);
  const loop = () => { x.clearRect(0, 0, W, H); P.forEach((q) => { q.p += .05; q.r += q.vr; q.y += q.vy; q.x += q.vx + Math.sin(q.p); if (q.y > H + 20) { q.y = -20; q.x = Math.random() * W; } x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.scale(1, Math.cos(q.p * 1.6)); x.fillStyle = q.c; x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); x.restore(); }); cf = requestAnimationFrame(loop); };
  loop();
}
function stopConfetti() { cancelAnimationFrame(cf); const c = $('fx'); c.getContext('2d').clearRect(0, 0, c.width, c.height); }

/* ---------- pretend players for demo mode ---------- */
const BOT_WORDS = {
  A: ['Adobo', 'Angel', 'Apple', 'Arroz caldo', 'Abraham', 'Anchovy', 'Aladdin', 'Ampalaya'], B: ['Bibingka', 'Bell', 'Bow', 'Barbecue', 'Bread', 'Boaz', 'Bear', 'Bilao'],
  C: ['Candy cane', 'Cake', 'Cheese', 'Chicken', 'Coco', 'Caleb', 'Cat', 'Cups'], D: ['Dinuguan', 'Doll', 'David', 'Dog', 'Dumbo', 'Daing', 'Drone', 'Dishes'],
  E: ['Ensaymada', 'Egg', 'Elf', 'Esther', 'Eagle', 'Elephant', 'Eggnog', 'E.T.'], F: ['Fruit salad', 'Frozen', 'Fan', 'Fork', 'Fish', 'Flan', 'Frog', 'Frosting'],
  G: ['Ginataan', 'Gift card', 'Goliath', 'Grinch', 'Ham', 'Garlic', 'Giraffe', 'Grater'], H: ['Ham', 'Hamonado', 'Home Alone', 'Horse', 'Halo-halo', 'Herod', 'Headphones', 'Hotdog'],
  I: ['Ice cream', 'Inihaw', 'Isaac', 'Iguana', 'iPad', 'Icicle', 'Inception', 'Iron'], K: ['Kakanin', 'Kare-kare', 'Knife', 'Kettle', 'Kangaroo', 'Kinilaw', 'Klaus', 'Keychain'],
  L: ['Lechon', 'Leche flan', 'Lights', 'Lumpia', 'Lion', 'Lazarus', 'Ladle', 'Lego'], M: ['Mango', 'Macaroni salad', 'Moses', 'Mary', 'Monkey', 'Mug', 'Mulan', 'Menudo'],
  N: ['Noche Buena', 'Nativity', 'Noah', 'Napkin', 'Nilaga', 'Nemo', 'Nintendo', 'Newt'], O: ['Ornament', 'Orange', 'Oven', 'Owl', 'Okoy', 'Onions', 'Obed', 'Oreo'],
  P: ['Puto', 'Pancit', 'Parol', 'Paul', 'Peter', 'Pig', 'Pan', 'Perfume'], R: ['Ribbon', 'Ruth', 'Rice', 'Rudolph', 'Rabbit', 'Relleno', 'Ratatouille', 'Ring'],
  S: ['Star', 'Sapin-sapin', 'Spaghetti', 'Samson', 'Snake', 'Spoon', 'Shrek', 'Socks'], T: ['Turon', 'Tinsel', 'Toy', 'Tiger', 'Timothy', 'Toaster', 'Titanic', 'Teddy bear'],
  W: ['Wreath', 'Watch', 'Wok', 'Whale', 'Wallet', 'Wall-E', 'Whisk', 'Wine']
};
const BOT_DRAWINGS = ['100,20 40,150 160,150 100,20;90,150 90,180 110,180 110,150', '100,30 120,80 175,85 132,118 148,172 100,140 52,172 68,118 25,85 80,80 100,30', '60,60 140,60 140,150 60,150 60,60;100,60 100,150;60,100 140,100', '100,40 130,60 130,90 100,110 70,90 70,60 100,40;100,110 145,135 145,170 100,190 55,170 55,135 100,110'];
function botIds() { return Object.keys(players).filter((p) => p.startsWith('bot-')); }
function addBots() {
  const real = new Set(joined().map(([, p]) => p.name));
  const pick = roster.filter((r) => !real.has(r.name)).slice(0, 20);
  const up = {}; pick.forEach((r, i) => { up[`bot-${i}`] = { name: r.name, team: r.team, av: G.avatars[i % G.avatars.length], at: net.now() }; });
  net.update('players', up); bots = true; $('bots').textContent = 'Pretend players: on';
}
const botMem = {};
function botTick(s, now) {
  const ids = botIds(); if (!ids.length || !st) return;
  const k = ansKey(), a = ans[k] || {};
  ids.forEach((pid, i) => {
    const seed = (i * 7919 + (st.step + 1) * 104729 ) % 1000 / 1000;
    if (s.type === 'cat' && st.phase === 'open' && !a[pid] && now - st.t0 > 2000 + seed * 14000) {
      const pool = BOT_WORDS[st.letter] || ['Something'];
      const c = seed < 0.12 ? 'Banana' : pool[Math.floor(seed * 97) % pool.length];
      net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'mlt' && st.phase === 'open' && !a[pid] && now - st.t0 > 1000 + seed * 8000) {
      const pool = roster.slice((st.step * 3) % roster.length).concat(roster); const c = pool[Math.floor(seed * seed * 6)].name;
      net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'spy' && st.phase === 'draw' && !(draws[k] || {})[pid] && now - st.t0 > 2000 + seed * 9000) {
      net.set(`draw/${k}/${pid}`, { d: BOT_DRAWINGS[(i + st.step) % BOT_DRAWINGS.length], done: true });
    }
    if (s.type === 'spy' && st.phase === 'vote' && !a[pid] && now - st.t0 > 1500 + seed * 9000) {
      const c = seed < 0.3 ? st.spy : ids[Math.floor(seed * 97) % ids.length];
      if (c && c !== pid) net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit) {
      const m = (botMem[s.key] = botMem[s.key] || {});
      m[pid] = (m[pid] || 0) + (seed * .35 + .2);
    }
  });
  if (s.type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit + 300) {
    const m = botMem[s.key] || {}; const up = {}; Object.entries(m).forEach(([pid, v]) => { up[pid] = Math.floor(v); }); net.update(`tap/${s.key}`, up);
  }
}

/* ---------- controls ---------- */
$('next').onclick = () => next();
$('merge').onclick = () => mergePicked();
$('back').onclick = () => back();
$('bots').onclick = () => (bots ? null : addBots());
let armed = false;
$('reset').onclick = () => {
  if (!armed) { armed = true; $('reset').textContent = 'Tap again to wipe everything'; setTimeout(() => { armed = false; $('reset').textContent = 'New game'; }, 3000); return; }
  armed = false; $('reset').textContent = 'New game'; bots = false; $('bots').textContent = 'Add pretend players'; reset();
};
$('jump').innerHTML = steps.map((s, i) => `<option value="${i}">${i + 1}. ${esc(where(s))}${s.type === 'intro' ? ' (intro)' : ''}</option>`).join('');
$('jump').onchange = (e) => { open(+e.target.value, true); e.target.blur(); };
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') { e.preventDefault(); next(); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); back(); }
  if (e.key === 'f') document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
});
document.addEventListener('change', (e) => {
  const t = e.target.dataset && e.target.dataset.team; if (!t) return;
  const v = e.target.value.trim().slice(0, 30); net.set(`teamNames/${t}`, v && v !== teamById[t].name ? v : null);
});
$('bots').hidden = !demo;
$('mode').textContent = net.live ? '' : 'Demo mode';

function hostAuth(cb) {
  if (!net.live) { cb({ email: 'demo' }); return async () => {}; }
  const a = getAuth(net.app);
  // Only the host account may write. Try one write, so a wrong account is told here and not mid-game.
  onAuthStateChanged(a, async (u) => {
    if (u) {
      try { await net.set('hostCheck', net.now()); } catch (e) {
        $('gateMsg').textContent = `${u.email} can’t run the game. Sign in with the host email from the database rules.`;
        await signOut(a); return;
      }
      $('gateMsg').textContent = '';
    }
    cb(u);
  });
  return async () => {
    const pr = new GoogleAuthProvider();
    try { await signInWithPopup(a, pr); } catch (e) { if (e.code === 'auth/popup-blocked') signInWithRedirect(a, pr); else throw e; }
  };
}
const signIn = hostAuth((u) => {
  user = u; $('gate').hidden = !!u;
  if (u && !firstCheck) { firstCheck = true; let seen = false; net.on('state', (v) => { if (seen) return; seen = true; if (!v) reset(); }); }
  builtKey = ''; schedule();
});
$('signin').onclick = () => signIn().catch((e) => { $('gateMsg').textContent = e.message; });

/* ---------- data (subscribed last, so everything above is ready) ---------- */
keepAwake(); watchConnection(net);
net.on('state', (v) => { st = v; schedule(); });
net.on('players', (v) => { players = v || {}; schedule(); });
net.on('teamNames', (v) => { names = v || {}; schedule(); });
net.on('points', (v) => { points = v || {}; schedule(); });
net.on('ans', (v) => { ans = v || {}; schedule(); });
net.on('draw', (v) => { draws = v || {}; schedule(); });
net.on('meta', (v) => { meta = v || {}; });
net.on('tap', (v) => { taps = v || {}; });
net.on('catfix', (v) => { catfix = v || {}; schedule(); });
