// Projector screen. The host is the referee: it moves the game along and writes the scores.
import QRCode from 'qrcode';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged } from 'firebase/auth';
import { net } from './net.js';
import { makeArena, makeFx, snow, flyFrom, countUp } from './motion.js';
import { G, esc, buildSteps, gamesOf, ranking, fmt, catGroups, keepAwake, watchConnection, drawingSVG, av } from './common.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps(), games = gamesOf(steps);
const MENU = steps.findIndex((s) => s.type === 'menu'), FINAL = steps.length - 1;
const demo = !net.live || /[?&]demo\b/.test(location.search);

let st = null, players = {}, points = {}, ans = {}, taps = {}, draws = {}, catfix = {}, meta = {};
let picked = new Set(); // answer groups the host has selected to merge
let builtKey = '', user = null, bots = false, firstCheck = false, chipSig = '', menuSig = '';


const fx = makeFx($('fx')), arena = makeArena((x, y) => fx.burst(x, y));
snow($('snow'));
let showLive = G.showLive !== false, came = {}; // came = where the floating things were when the screen changed

let raf = 0;
function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }

const cur = () => steps[(st && st.step) || 0] || steps[0];
const joined = () => Object.entries(players).filter(([, p]) => p && p.name).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
const ansKey = () => cur().key;

/* ---------- moving the game along ---------- */
const played = (k) => [points[k], ans[k], taps[k]].some((o) => o && Object.keys(o).length);
const wipe = (k) => ['points', 'ans', 'tap', 'draw', 'catfix', 'catres', 'meta'].forEach((p) => net.remove(`${p}/${k}`));
// fresh = play it (again) from the top. Otherwise a round that was already played opens on its results.
function open(i, fresh) {
  const s = steps[i], k = s.key, now = net.now();
  const base = { step: i, run: (st && st.run) || newRun(), phase: 'show', t0: now, limit: 0, at: now };
  if (['tap', 'mlt', 'cat', 'spy'].includes(s.type)) {
    if (!fresh && played(k)) return net.set('state', Object.assign(base, { phase: s.type === 'tap' ? 'done' : 'reveal' }, meta[k] || {}));
    wipe(k);
  }
  let m = null;
  if (s.type === 'tap') Object.assign(base, { phase: 'ready' });
  if (s.type === 'mlt') Object.assign(base, { phase: 'open', limit: G.mostLikely.seconds * 1000 });
  if (s.type === 'cat') { m = { letter: s.letter }; Object.assign(base, { phase: 'open', limit: G.categories.seconds * 1000 }); }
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
  if (s.type === 'menu') { const g = games.find((x) => progress(x) < x.rounds.length); return g ? startGame(g) : open(FINAL); }
  if (s.type === 'board') return open(MENU); // a game is over: back to the picker
  if (st.step + 1 < steps.length) return open(st.step + 1);
}
function back() {
  if (!st || !st.step) return;
  const s = cur();
  open(s.type === 'menu' ? 0 : s.type === 'intro' || s.type === 'final' || s.key === 'b-now' ? MENU : st.step - 1);
}

/* ---------- the game picker ---------- */
const progress = (g) => g.rounds.filter((r) => played(r.key)).length;
// A new game opens on its intro. A half-played one carries on at the first round that's left.
function startGame(g) {
  const n = progress(g);
  if (n && n < g.rounds.length) return open(g.rounds.find((r) => !played(r.key)).n);
  g.rounds.forEach((r) => { if (played(r.key)) wipe(r.key); });
  return open(g.intro);
}
// End this game now: its leaderboard, or straight to the picker if nothing was played.
// Leaving in the middle of a round drops that round, so it can be played properly later.
function toMenu() {
  if (!st || cur().type === 'menu') return;
  const s = cur(), g = s.type !== 'board' && s.type !== 'intro' && games.find((x) => x.id === s.game);
  const cutShort = ['ready', 'go', 'open', 'draw', 'vote'].includes(st.phase);
  const n = g ? progress(g) - (cutShort && played(s.key) ? 1 : 0) : 0;
  if (cutShort) wipe(s.key);
  open(n > 0 ? steps.findIndex((x) => x.type === 'board' && x.game === g.id) : MENU);
}
let armedGame = '';
function pickGame(id) {
  const g = games.find((x) => x.id === id); if (!g || cur().type !== 'menu') return;
  if (progress(g) >= g.rounds.length && armedGame !== id) { armedGame = id; drawMenu(); setTimeout(() => { if (armedGame === id) { armedGame = ''; drawMenu(); } }, 4000); return; }
  armedGame = ''; startGame(g);
}
function drawMenu() {
  const box = $('picker'); if (!box) return;
  box.innerHTML = games.map((g, i) => {
    const n = progress(g), all = g.rounds.length, done = n >= all;
    const tag = armedGame === g.id ? 'Tap again to replay. This clears its scores.' : done ? '✓ Played' : n ? `${n} of ${all} rounds played. Carry on` : `${all} rounds`;
    return `<button class="game t-${g.id}${done ? ' done' : ''}${armedGame === g.id ? ' armed' : ''}" data-game="${g.id}" type="button"><span class="ge">${g.emoji}</span><span><b>${esc(g.title)}</b><small>${tag}</small></span><kbd>${i + 1}</kbd></button>`;
  }).join('');
}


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
  if (t) { t.textContent = Math.ceil(left / 1000); $('timerWrap').classList.toggle('hurry', left > 0 && left < 6000); }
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
  if (s.type === 'menu') return 'Pick a game';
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
  came = arena.where(); arena.clear();
  const ph = st ? st.phase : 'show';
  document.body.dataset.type = s.type;
  document.body.dataset.theme = (s.type !== 'board' && s.game) || 'home';
  if (s.type === 'lobby') {
    el.innerHTML = `<div class="lobby">
      <div class="join"><p class="eyebrow">Game night</p><h1>Grab your phone!</h1>
        <div class="qr" id="qr"></div><p class="url" id="url"></p>
        ${net.live ? '' : '<p class="demo-note">Demo mode: open this link in another tab to play along.</p>'}</div>
      <div class="crowd"><p class="count-all" id="joinCount"></p><div class="arena" id="arena"></div></div></div>`;
    const url = new URL('./', location.href).href;
    $('url').textContent = url.replace(/^https?:\/\//, '');
    QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#0A0B1E', light: '#FFFFFF' } }).then((svg) => { if ($('qr')) $('qr').innerHTML = svg; });
  } else if (s.type === 'menu') {
    armedGame = '';
    el.innerHTML = `<div class="menu"><p class="eyebrow">Game night</p><h1>What’s next?</h1><div class="picker" id="picker"></div>
      <div class="menu-row"><button type="button" data-go="board">📊 Leaderboard</button><button type="button" data-go="final">🏆 Crown the winner</button></div></div>`;
    drawMenu();
  } else if (s.type === 'intro') {
    el.innerHTML = `<div class="intro"><div class="big-emoji">${s.emoji}</div><h1>${esc(s.title)}</h1><p class="lede">${esc(s.line)}</p></div>`;
  } else if (s.type === 'tap') {
    const rs = joined();
    const cols = rs.length > 12 ? 2 : 1;
    el.innerHTML = `<div class="race"><div class="race-head"><h2>Tap Race${s.of > 1 ? ` <span>${s.n} of ${s.of}</span>` : ''}</h2><p class="race-msg" id="raceMsg">${ph === 'ready' ? 'Phones ready? Press Next to start.' : ''}</p><div class="count" id="count"></div></div>
      <div class="lanes" style="--rows:${Math.ceil(rs.length / cols) || 1};--cols:${cols}">${rs.map(([pid, p]) => `<div class="lane" id="lane-${esc(pid)}"><span class="ln">${esc(p.name)}</span><div class="track"><div class="run"><span class="racer" id="r-${esc(pid)}"><i>${av(p)}</i></span></div></div><span class="lt" id="lt-${esc(pid)}"></span></div>`).join('')}</div></div>`;
    if (ph === 'done') showRaceResult();
  } else if (s.type === 'mlt') {
    el.innerHTML = ph === 'open' ? `<div class="q live"><p class="eyebrow">Most Likely To · Round ${s.n} <span class="tally"><b id="inCount">0</b> voted</span></p><h1 class="prompt">${esc(s.prompt)}</h1><div class="arena" id="arena"></div></div>`
      : `<div class="q"><p class="eyebrow">Most Likely To · Round ${s.n}</p><h1 class="prompt">${esc(s.prompt)}</h1><div class="bars" id="bars"></div></div>`;
    if (ph === 'reveal') revealMlt();
  } else if (s.type === 'cat') {
    if (ph === 'open') {
      el.innerHTML = `<div class="q live"><p class="eyebrow">Categories · Round ${s.n} <span class="tally"><b id="inCount">0</b> answered</span></p>
        <div class="cat-row"><div class="letter">${esc(st.letter)}</div><div><h1 class="prompt">${esc(s.prompt)}</h1><p class="lede">Starts with <b>${esc(st.letter)}</b>. If anyone else says it too, it doesn’t count!</p></div></div>
        <div class="arena" id="arena"></div></div>`;
    } else {
      el.innerHTML = `<div class="q cat"><div class="cat-head"><p class="eyebrow">Categories · Round ${s.n}</p><div class="letter sm">${esc(st.letter)}</div></div>
        <h2 class="prompt sm">${esc(s.prompt)}</h2><div class="chips" id="chips"></div><p class="hint" id="catHint"></p></div>`;
      drawChips(s);
      flyFrom([...document.querySelectorAll('.chip')], (e) => came[e.dataset.p]);
    }
  } else if (s.type === 'spy') {
    const head = `<p class="eyebrow">Spy · Round ${s.n}</p>`;
    if (ph === 'draw') {
      el.innerHTML = `<div class="q live"><p class="eyebrow">Spy · Round ${s.n} <span class="tally"><b id="inCount">0</b> done</span></p><h1 class="prompt">Draw the word on your phone!</h1>
        <p class="lede">One of you has a different word. Keep your phone to yourself 🤫</p><div class="arena" id="arena"></div></div>`;
    } else if (ph === 'vote') {
      el.innerHTML = `<div class="q spy">${head}<h2 class="prompt sm">Who’s the spy?</h2><div class="gallery" id="gallery"></div><div class="answered"><span id="inCount">0</span> voted <span class="voters" id="voters"></span></div></div>`;
      gallery();
      flyFrom([...document.querySelectorAll('.gallery figure')], (e) => came[e.dataset.p]);
    } else {
      const sp = players[st.spy], w = words(), t = tally(ans[s.key]), caught = spyCaught(t);
      const rows = Object.entries(t).filter(([pid]) => players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([pid, v]) => ({ label: `${av(players[pid])} ${esc(players[pid].name)}${pid === st.spy ? ' 🕵️' : ''}`, v, valText: `${v} vote${v === 1 ? '' : 's'}`, color: pid === st.spy ? 'var(--barfill)' : 'var(--dim)' }));
      el.innerHTML = `<div class="unmask"><div class="card big">${drawingSVG(((draws[s.key] || {})[st.spy] || {}).d)}</div>
        <div>${head}<h1>${sp ? `${av(sp)} ${esc(sp.name)}` : 'Nobody'} was the spy!</h1>
        <p class="stamp">${caught ? 'Caught!' : 'Got away!'}</p>
        <p class="lede">Everyone drew <b>${esc(w.all)}</b>. The spy drew <b>${esc(w.spy)}</b>.</p><div class="bars" id="bars">${rows.length ? barsHTML(rows, rows[0].v) : ''}</div></div></div>`;
      race(); setTimeout(() => boom('.unmask .big', 70, 2), 1300);
    }
  } else if (s.type === 'board') {
    el.innerHTML = `<div class="board"><p class="eyebrow">${esc(s.title)}</p><h1>Leaderboard</h1><div class="bars two" id="bars"></div></div>`;
    boardBars();
  } else if (s.type === 'final') {
    const rk = ranking(players, points), top = rk[0] && rk[0].score ? rk.filter((r) => r.place === 1) : [];
    el.innerHTML = `<div class="final"><p class="eyebrow">Game night champion${top.length > 1 ? 's' : ''}</p>
      <div class="big-emoji">${top.length ? top.slice(0, 3).map((r) => av(r.p)).join('') : '🏆'}</div><h1>${top.length ? top.slice(0, 3).map((r) => esc(r.p.name)).join(' & ') + (top.length > 3 ? ` + ${top.length - 3} more` : '') : 'Nobody scored!'}</h1>
      <p class="lede">${top.length ? `${fmt(top[0].score)} points` : ''}</p><div class="bars two" id="bars"></div></div>`;
    boardBars(); fx.rain(true); setTimeout(() => boom('.final h1', 120, 2), 300);
  }
  if (s.type !== 'final') fx.rain(false);
  $('timerWrap').hidden = !(st && st.limit && ['open', 'draw', 'vote'].includes(st.phase));
  if (!(s.type === 'cat' && ph === 'reveal')) $('merge').hidden = true;
}

// Everyone's drawing, as large as the screen allows.
function gallery() {
  const box = $('gallery'), d = draws[cur().key] || {}; if (!box) return;
  const list = joined(), n = list.length || 1;
  const W = Math.min(1600, innerWidth * .9), H = innerHeight - 56 - innerHeight * .3, label = Math.max(26, innerHeight * .034);
  let size = 0;
  for (let c = 1; c <= n; c++) size = Math.max(size, Math.min(W / c - 12, H / Math.ceil(n / c) - label - 12));
  box.style.setProperty('--s', `${Math.floor(size)}px`); box.style.setProperty('--l', `${Math.floor(label)}px`);
  box.innerHTML = list.map(([pid, p], i) => `<figure data-p="${esc(pid)}" style="--d:${(-(i * .37) % 3).toFixed(2)}s"><div class="card">${drawingSVG((d[pid] || {}).d)}</div><figcaption>${av(p)} ${esc(p.name)}</figcaption></figure>`).join('');
}
addEventListener('resize', () => { if (cur().type === 'spy') gallery(); });

// Parts that change while a screen is up: lobby names, answer counts.
function live(s) {
  if (s.type === 'lobby' && $('joinCount')) {
    const list = joined();
    $('joinCount').textContent = list.length ? `${list.length} joined` : 'Waiting for the first player…';
    arena.set($('arena'), list.map(([pid, p]) => ({ id: pid, cls: 'pill', html: `<i>${av(p)}</i><b>${esc(p.name)}</b>` })));
  }
  if (s.type === 'menu') { const sig = games.map(progress).join(); if (sig !== menuSig) { menuSig = sig; drawMenu(); } }
  const ic = $('inCount');
  if (ic) {
    ic.textContent = s.type === 'spy' && st.phase === 'draw' ? doneCount() : Object.keys(ans[s.key] || {}).length;
  }
  const hid = (pid) => ({ id: pid, cls: 'pill', html: `<i>${av(players[pid])}</i><b>…</b>` });
  if ($('arena') && s.type === 'cat') arena.set($('arena'), Object.entries(ans[s.key] || {}).filter(([pid, v]) => players[pid] && v && v.c)
    .map(([pid, v]) => (showLive ? { id: pid, cls: 'pill', html: `<i>${av(players[pid])}</i><b>${esc(v.c)}</b>` } : hid(pid))));
  if ($('arena') && s.type === 'mlt') {
    // One bubble per person, growing with every vote.
    const t = Object.entries(tally(ans[s.key])).filter(([pid]) => players[pid]);
    arena.set($('arena'), showLive ? t.map(([pid, n]) => ({ id: `v-${pid}`, cls: 'pill vote', size: Math.min(2.4, 1 + .3 * Math.sqrt(n - 1)).toFixed(2), html: `<i>${av(players[pid])}</i><b>${esc(players[pid].name)}</b><em>${n}</em>` }))
      : Object.keys(ans[s.key] || {}).filter((pid) => players[pid]).map(hid));
  }
  if ($('arena') && s.type === 'spy') arena.set($('arena'), Object.entries(draws[s.key] || {}).filter(([pid, v]) => players[pid] && v && v.done)
    .map(([pid, v]) => (showLive ? { id: pid, cls: 'snap', html: `<div class="card">${drawingSVG(v.d)}</div><b>${av(players[pid])} ${esc(players[pid].name)}</b>` } : { ...hid(pid), html: `<i>${av(players[pid])}</i><b>🎨</b>` })));
  if ($('voters')) {
    const have = new Set([...$('voters').children].map((e) => e.dataset.p));
    Object.keys(ans[s.key] || {}).forEach((pid) => { if (players[pid] && !have.has(pid)) { const e = document.createElement('i'); e.dataset.p = pid; e.textContent = players[pid].av || '🎄'; $('voters').appendChild(e); } });
  }
  $('games').textContent = s.game && s.type !== 'board' && s.type !== 'intro' ? '🏁 End game' : '🎮 Games';
  $('peek').hidden = !(st && ['cat', 'mlt', 'spy'].includes(s.type) && ['open', 'draw'].includes(st.phase));
  if (s.type === 'cat' && st.phase === 'reveal') { const sig = JSON.stringify([ans[s.key], catfix[s.key], [...picked]]); if (sig !== chipSig) { chipSig = sig; drawChips(s); } }
}

function drawChips(s) {
  const box = $('chips'); if (!box) return;
  const gs = catGroups(ans[s.key], st.letter, catfix[s.key]);
  const nu = gs.filter((g) => g.status === 'u').length;
  box.innerHTML = gs.length ? gs.map((g, i) => {
    const names = g.items.map((it) => esc((players[it.pid] || {}).name || '?')).join(', ');
    const label = g.status === 'u' ? `+${G.categories.points}` : g.status === 'd' ? `×${g.items.length}` : (g.items[0].fits ? 'Out' : `Not ${esc(st.letter)}`);
    return `<div class="chip ${g.status}${picked.has(g.key) ? ' sel' : ''}" style="--d:${(-(i * .37) % 3).toFixed(2)}s" data-p="${esc(g.items[0].pid)}" data-g="${esc(g.key)}"><b>${esc(g.items[0].text)}</b><span class="by">${names}</span><span class="tag">${label}</span><button class="x" data-x="${esc(g.key)}" title="${g.status === 'x' ? 'Allow it' : 'Throw it out'}">${g.status === 'x' ? '↺' : '✕'}</button></div>`;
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
  return rows.map((r, i) => `<div class="bar" style="--i:${i}"><div class="bl"><span>${r.label}</span><b>${r.count ? `<span data-n="${r.v}">0</span>` : r.valText}</b></div>
    <div class="bt"><i style="--w:${maxV ? (r.v / maxV) * 100 : 0}%;background:${r.color || 'var(--barfill)'}"></i></div></div>`).join('');
}
function revealMlt() {
  const t = tally(ans[cur().key]);
  const top = Math.max(0, ...Object.values(t));
  const rows = Object.entries(t).filter(([pid]) => players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([pid, v]) => ({ label: `${v === top ? '👑 ' : ''}${av(players[pid])} ${esc(players[pid].name)}`, v, valText: `${v} vote${v === 1 ? '' : 's'}` }));
  $('bars').innerHTML = rows.length ? barsHTML(rows, rows[0].v) : '<p class="lede">No votes!</p>';
  if (rows.length) setTimeout(() => boom('.bar .bl'), 900);
  race();
}
// Top ten, in two columns: 1 to 5, then 6 to 10.
function boardBars() {
  const rk = ranking(players, points).slice(0, 10), max = Math.max(1, ...rk.map((r) => r.score));
  $('bars').innerHTML = barsHTML(rk.map((r) => ({ label: `${(r.score && ['🥇', '🥈', '🥉'][r.place - 1]) || `${r.place}.`} ${av(r.p)} ${esc(r.p.name)}`, v: r.score, count: true })), max);
  race();
}
function race() { countUp(document.querySelectorAll('[data-n]')); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.bt i').forEach((i) => i.classList.add('go')))); }

// Tap race: every player's avatar moves with the moles they've whacked.
function placeRacers(rs) {
  const best = Math.max(12, rs.length ? rs[0].n : 0) * 1.06;
  rs.forEach((r) => { const e = $(`r-${r.pid}`), l = $(`lt-${r.pid}`); if (e) e.style.left = `${(r.n / best) * 100}%`; if (l) l.textContent = r.n; });
}
function tickRace(now) {
  const rs = raceStandings(), c = $('count'), m = $('raceMsg'), toGo = st.t0 - now;
  placeRacers(rs);
  const was = c && c.textContent;
  if (c) c.textContent = toGo > 0 ? Math.ceil(toGo / 1000) : Math.max(0, Math.ceil((st.t0 + st.limit - now) / 1000));
  if (c && was !== c.textContent && (toGo > 0 || +c.textContent <= 5)) c.animate([{ transform: 'scale(2)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  document.body.classList.toggle('racing', toGo <= 0 && now < st.t0 + st.limit);
  if (m) m.innerHTML = toGo > 0 ? 'Get ready…' : now >= st.t0 + st.limit ? 'Time!' : rs[0] && rs[0].n ? `${av(rs[0].p)} ${esc(rs[0].p.name)} leads` : 'Whack those moles!';
}
function showRaceResult() {
  document.body.classList.remove('racing');
  const rs = raceStandings(); placeRacers(rs);
  // People with the same count share a place.
  const marks = [...new Set(rs.map((r) => r.n))].filter(Boolean).slice(0, 3);
  setTimeout(() => document.querySelectorAll('.lane.won .racer').forEach((e) => { const q = e.getBoundingClientRect(); fx.burst(q.left + q.width / 2, q.top + q.height / 2, 60, 1.8); }), 350);
  rs.forEach((r) => { const i = marks.indexOf(r.n), l = $(`lt-${r.pid}`), q = $(`lane-${r.pid}`); if (i >= 0 && l) l.textContent = `${['🥇', '🥈', '🥉'][i]} ${r.n}`; if (i === 0 && q) q.classList.add('won'); });
  const w = rs.filter((r) => r.n && r.n === marks[0]);
  $('raceMsg').innerHTML = w.length ? `${w.slice(0, 3).map((r) => `${av(r.p)} <b>${esc(r.p.name)}</b>`).join(' & ')} win${w.length > 1 ? '' : 's'}!` : 'Nobody whacked a mole!';
}

// A burst from the middle of something on screen.
function boom(sel, n = 40, power = 1.5) { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, n, power); }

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
const BOT_NAMES = ['Ana', 'Ben', 'Carla', 'Dino', 'Ella', 'Franco', 'Gia', 'Hans', 'Iris', 'Jojo', 'Kaye', 'Leo', 'Mia', 'Nico', 'Olive', 'Paolo', 'Rica', 'Sam', 'Tina', 'Vince'];
function addBots() {
  const up = {}; BOT_NAMES.forEach((name, i) => { up[`bot-${i}`] = { name, team: 'solo', av: G.avatars[i % G.avatars.length], at: net.now() + i }; });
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
      const c = ids[(st.step * 3 + Math.floor(seed * seed * 6)) % ids.length];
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
$('next').onclick = () => { next(); $('next').blur(); };
$('games').onclick = () => toMenu();
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-game],[data-go]'); if (!b) return;
  if (b.dataset.game) return pickGame(b.dataset.game);
  open(b.dataset.go === 'final' ? FINAL : steps.findIndex((s) => s.key === 'b-now'));
});
$('peek').onclick = () => { showLive = !showLive; peekLabel(); $('peek').blur(); schedule(); };
const peekLabel = () => { $('peek').textContent = showLive ? '👁 Answers showing' : '🙈 Answers hidden'; };
peekLabel();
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
  if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; // the button handles it
  if (/^[1-9]$/.test(e.key) && cur().type === 'menu' && games[e.key - 1]) return pickGame(games[e.key - 1].id);
  if (e.key === 'g') return toMenu();
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') { e.preventDefault(); next(); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); back(); }
  if (e.key === 'f') document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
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
net.on('points', (v) => { points = v || {}; schedule(); });
net.on('ans', (v) => { ans = v || {}; schedule(); });
net.on('draw', (v) => { draws = v || {}; schedule(); });
net.on('meta', (v) => { meta = v || {}; });
net.on('tap', (v) => { taps = v || {}; });
net.on('catfix', (v) => { catfix = v || {}; schedule(); });
