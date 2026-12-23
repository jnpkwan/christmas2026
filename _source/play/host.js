// Projector screen. The host is the referee: it moves the game along and writes the scores.
import QRCode from 'qrcode';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged } from 'firebase/auth';
import { net } from './net.js';
import { G, esc, COLORS, SHAPES, buildSteps, teamById, teamName, roster, totals, teamScores, fmt, catGroups } from './common.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps();
const demo = !net.live || /[?&]demo\b/.test(location.search);

let st = null, players = {}, names = {}, points = {}, ans = {}, taps = {}, subs = {}, catfix = {};
let picked = new Set(); // answer groups the host has selected to merge
let builtKey = '', user = null, bots = false, firstCheck = false, chipSig = '';


let raf = 0;
function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }

const cur = () => steps[(st && st.step) || 0] || steps[0];
const joined = () => Object.entries(players).filter(([, p]) => p && teamById[p.team]);
const ansKey = () => { const s = cur(); return s.type === 'gw' ? `${s.key}-${st.sub || 0}` : s.key; };
const tn = (id) => teamName(id, names);

/* ---------- moving the game along ---------- */
function open(i, extra) {
  const s = steps[i];
  const now = net.now();
  const base = { step: i, run: (st && st.run) || newRun(), phase: 'show', t0: now, limit: 0, sub: 0, order: null };
  if (s.type === 'tap') Object.assign(base, { phase: 'ready' });
  if (s.type === 'mlt') Object.assign(base, { phase: 'open', limit: G.mostLikely.seconds * 1000 });
  if (s.type === 'cat') { const L = G.categories.letters; Object.assign(base, { phase: 'open', limit: G.categories.seconds * 1000, letter: L[Math.floor(Math.random() * L.length)] }); }
  if (s.type === 'quiz') Object.assign(base, { phase: 'open', limit: s.secs * 1000 });
  if (s.type === 'gw') Object.assign(base, { phase: 'write', limit: G.guessWho.writeSeconds * 1000 });
  return net.set('state', Object.assign(base, extra || {}));
}
const newRun = () => 'r' + Date.now().toString(36);

function next() {
  if (!st) return open(0);
  const s = cur(), ph = st.phase, now = net.now();
  if (s.type === 'tap' && ph === 'ready') return net.update('state', { phase: 'go', t0: now + 3500, limit: G.tapRace.seconds * 1000 });
  if (s.type === 'tap' && ph === 'go') return finishTap();
  if ((s.type === 'mlt' || s.type === 'quiz') && ph === 'open') return reveal();
  if (s.type === 'cat' && ph === 'open') return revealCat();
  if (s.type === 'gw' && ph === 'write') return startGuessing();
  if (s.type === 'gw' && ph === 'guess') return reveal();
  if (s.type === 'gw' && ph === 'greveal' && (st.sub || 0) + 1 < (st.order || []).length) return net.update('state', { phase: 'guess', sub: (st.sub || 0) + 1, t0: now, limit: G.guessWho.guessSeconds * 1000 });
  if (st.step + 1 < steps.length) return open(st.step + 1);
}
function back() { if (st && st.step > 0) open(st.step - 1); }

function reveal() {
  const s = cur(), k = ansKey(), a = ans[k] || {}, pts = {};
  if (s.type === 'quiz') {
    Object.entries(a).forEach(([pid, v]) => {
      if (v && v.c === s.answer) pts[pid] = Math.round(500 + 500 * Math.max(0, 1 - ((v.t || 0) - st.t0) / st.limit));
    });
  } else if (s.type === 'mlt') {
    const tally = {}; Object.values(a).forEach((v) => { if (v && v.c) tally[v.c] = (tally[v.c] || 0) + 1; });
    const top = Math.max(0, ...Object.values(tally));
    Object.entries(a).forEach(([pid, v]) => { if (top && v && tally[v.c] === top) pts[pid] = 200; });
  } else if (s.type === 'gw') {
    const author = (st.order || [])[st.sub || 0];
    let fooled = 0;
    Object.entries(a).forEach(([pid, v]) => { if (pid === author || !v) return; if (v.c === author) pts[pid] = 300; else fooled++; });
    if (author) pts[author] = (pts[author] || 0) + Math.min(500, fooled * 100);
  }
  net.set(`points/${k}`, Object.keys(pts).length ? pts : null);
  net.update('state', { phase: s.type === 'gw' ? 'greveal' : 'reveal' });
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
  const s = cur(), t = taps[s.key] || {}, pts = {};
  const race = raceStandings(t);
  const scale = s.final ? 2 : 1, ladder = [600, 450, 320, 220, 140, 80];
  race.forEach((r, i) => joined().forEach(([pid, p]) => { if (p.team === r.id) pts[pid] = ladder[i] * scale; }));
  net.set(`points/${s.key}`, Object.keys(pts).length ? pts : null);
  net.update('state', { phase: 'done' });
}
function raceStandings(t) {
  const acc = {};
  joined().forEach(([pid, p]) => { const a = (acc[p.team] = acc[p.team] || { sum: 0, n: 0 }); a.sum += +t[pid] || 0; a.n++; });
  return Object.entries(acc).map(([id, a]) => ({ id, avg: a.sum / a.n })).sort((x, y) => y.avg - x.avg);
}

function startGuessing() {
  const s = cur(), all = Object.entries(subs[s.key] || {}).filter(([pid, v]) => v && v.text && players[pid]);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const order = all.slice(0, G.guessWho.show).map(([pid]) => pid);
  if (!order.length) return st.step + 1 < steps.length ? open(st.step + 1) : null;
  return net.update('state', { phase: 'guess', sub: 0, order, t0: net.now(), limit: G.guessWho.guessSeconds * 1000 });
}

async function reset() {
  await net.remove('');
  await net.set('state', { step: 0, phase: 'show', run: newRun(), t0: net.now(), limit: 0, sub: 0 });
}

/* ---------- timer: auto-advance when time is up or everyone is in ---------- */
setInterval(() => {
  if (!st) return;
  const s = cur(), now = net.now(), left = st.limit ? Math.max(0, st.t0 + st.limit - now) : 0;
  const t = $('timer');
  if (t) t.textContent = Math.ceil(left / 1000);
  if (s.type === 'tap' && st.phase === 'go') { tickRace(now); if (now > st.t0 + st.limit + 700) finishTap(); }
  const n = joined().length, k = ansKey();
  const inCount = Object.keys(ans[k] || {}).length;
  const gwAuthor = s.type === 'gw' && st.order ? st.order[st.sub || 0] : null;
  const needed = gwAuthor ? Math.max(0, n - 1) : n;
  if ((s.type === 'mlt' || s.type === 'quiz') && st.phase === 'open' && (left <= 0 || (n && inCount >= needed))) reveal();
  if (s.type === 'cat' && st.phase === 'open' && (left <= 0 || (n && inCount >= needed))) revealCat();
  if (s.type === 'gw' && st.phase === 'guess' && (left <= 0 || (needed && inCount >= needed))) reveal();
  if (s.type === 'gw' && st.phase === 'write' && (left <= 0 || (n && Object.keys(subs[s.key] || {}).length >= n))) startGuessing();
  if (bots) botTick(s, now);
}, 250);

/* ---------- screens ---------- */
function render() {
  if (!user) return;
  const s = cur();
  const key = st ? `${st.run}|${st.step}|${st.phase}|${st.sub || 0}` : 'none';
  if (key !== builtKey) { builtKey = key; build(s); }
  live(s);
  $('where').textContent = where(s);
  const j = $('jump'); if (st && document.activeElement !== j) j.value = String(st.step);
}

function where(s) {
  if (s.type === 'lobby') return 'Lobby';
  if (s.type === 'intro') return s.title;
  if (s.type === 'tap') return s.final ? 'Tap Race rematch' : 'Tap Race';
  if (s.type === 'mlt') return `Most Likely To · ${s.n} of ${s.of}`;
  if (s.type === 'cat') return `Categories · ${s.n} of ${s.of}`;
  if (s.type === 'quiz') return `${s.round} · ${s.n} of ${s.of}`;
  if (s.type === 'gw') return `Guess Who Said It · ${s.n} of ${s.of}`;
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
    el.innerHTML = `<div class="intro"><div class="big-emoji">${s.emoji}</div><h1>${esc(s.title)}</h1><p class="lede">${esc(s.line)}</p>
      ${s.key === 'i-tap2' ? '<p class="stamp">Double points!</p>' : ''}</div>`;
  } else if (s.type === 'tap') {
    el.innerHTML = `<div class="race"><div class="race-head"><h2>${s.final ? 'Tap Race: the rematch' : 'Tap Race'}</h2><div class="count" id="count"></div></div>
      <div class="lanes" id="lanes">${joinedTeams().map((t) => `<div class="lane" data-team="${t.id}"><span class="ln">${teamById[t.id].emoji} ${esc(tn(t.id))}</span><div class="track"><span class="sled" id="sled-${t.id}">🛷</span></div><span class="lt" id="lt-${t.id}"></span></div>`).join('')}</div>
      <p class="race-msg" id="raceMsg">${ph === 'ready' ? 'Phones ready? Press Next to start the countdown.' : ''}</p></div>`;
    if (ph === 'done') showRaceResult(s);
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
  } else if (s.type === 'quiz') {
    el.innerHTML = `<div class="q"><p class="eyebrow">${s.round} · ${s.n} of ${s.of}</p>
      ${s.emoji ? `<div class="emoji-q">${s.emoji}</div>` : `<h1 class="prompt">${esc(s.q)}</h1>`}
      <div class="opts">${s.options.map((o, i) => `<div class="opt${ph === 'reveal' ? (i === s.answer ? ' right' : ' wrong') : ''}" style="--c:${COLORS[i]}"><span class="sh">${SHAPES[i]}</span><span class="ot">${esc(o)}</span><span class="oc" id="oc-${i}"></span></div>`).join('')}</div>
      ${ph === 'open' ? `<div class="answered"><span id="inCount">0</span> answered</div>` : `<div class="answered" id="fastest"></div>`}</div>`;
  } else if (s.type === 'gw') {
    if (ph === 'write') {
      el.innerHTML = `<div class="q"><p class="eyebrow">Guess Who Said It · ${s.n} of ${s.of}</p><h1 class="prompt">${esc(s.prompt)}</h1><p class="lede">Type your answer on your phone. It stays anonymous… for now.</p><div class="answered"><span id="inCount">0</span> answers in</div></div>`;
    } else {
      const pid = (st.order || [])[st.sub || 0], sub = (subs[s.key] || {})[pid] || {}, au = players[pid] || {};
      el.innerHTML = `<div class="q"><p class="eyebrow">${esc(s.prompt)} · ${(st.sub || 0) + 1} of ${(st.order || []).length}</p>
        <blockquote class="quote">“${esc(sub.text)}”</blockquote>
        ${ph === 'guess' ? `<p class="lede">Who wrote this? Vote on your phone.</p><div class="answered"><span id="inCount">0</span> guessed</div>`
          : `<p class="who-wrote">It was <b>${esc(au.name)}</b>! <span>${teamById[au.team] ? teamById[au.team].emoji : ''}</span></p><div class="bars" id="bars"></div>`}</div>`;
      if (ph === 'greveal') revealGw(s);
    }
  } else if (s.type === 'board') {
    el.innerHTML = `<div class="board"><p class="eyebrow">${esc(s.title)}</p><h1>Leaderboard</h1><div class="bars" id="bars"></div><div class="tops" id="tops"></div></div>`;
    boardBars();
  } else if (s.type === 'final') {
    const ts = teamScores(players, totals(points)), w = ts[0];
    el.innerHTML = `<div class="final"><p class="eyebrow">Game night champions</p>
      <div class="big-emoji">${w ? teamById[w.id].emoji : '🏆'}</div><h1>${w ? esc(tn(w.id)) : 'Nobody played!'}</h1>
      <p class="lede">${w ? `${fmt(w.score)} points` : ''}</p><div class="bars" id="bars"></div></div>`;
    boardBars(true); confetti();
  }
  if (s.type !== 'final') stopConfetti();
  $('timerWrap').hidden = !(st && st.limit && ['open', 'write', 'guess'].includes(st.phase));
  if (!(s.type === 'cat' && ph === 'reveal')) $('merge').hidden = true;
}

function joinedTeams() {
  const seen = new Set(joined().map(([, p]) => p.team));
  return G.teams.filter((t) => seen.has(t.id));
}

// Parts that change while a screen is up: lobby names, answer counts.
function live(s) {
  if (s.type === 'lobby' && $('lobbyTeams')) {
    const by = {}; joined().forEach(([, p]) => { (by[p.team] = by[p.team] || []).push(p.name); });
    const box = $('lobbyTeams');
    const html = G.teams.map((t) => `<div class="lt-card"><label><span>${t.emoji}</span><input data-team="${t.id}" value="${esc(tn(t.id))}" aria-label="Team name for ${esc(t.name)}"></label>
      <p>${(by[t.id] || []).map(esc).join(' · ') || '<i>Waiting…</i>'}</p></div>`).join('');
    // Don't clobber a team name while it's being typed
    if (!box.contains(document.activeElement)) box.innerHTML = html + `<p class="count-all">${joined().length} joined</p>`;
  }
  const ic = $('inCount');
  if (ic) {
    const k = s.type === 'gw' && st.phase === 'write' ? null : ansKey();
    ic.textContent = k ? Object.keys(ans[k] || {}).length : Object.keys(subs[s.key] || {}).length;
  }
  if (s.type === 'cat' && st.phase === 'reveal') { const sig = JSON.stringify([ans[s.key], catfix[s.key], [...picked]]); if (sig !== chipSig) { chipSig = sig; drawChips(s); } }
  if (s.type === 'quiz' && st.phase === 'reveal') {
    const a = Object.values(ans[s.key] || {}); s.options.forEach((o, i) => { const e = $(`oc-${i}`); if (e) e.textContent = a.filter((v) => v && v.c === i).length; });
    const f = $('fastest');
    if (f) {
      const p = points[s.key] || {}; const best = Object.entries(p).sort((x, y) => y[1] - x[1])[0];
      f.innerHTML = best && players[best[0]] ? `⚡ Fastest: <b>${esc(players[best[0]].name)}</b> +${fmt(best[1])}` : `${a.filter((v) => v && v.c === s.answer).length} got it right`;
    }
  }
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
    <div class="bt"><i style="--w:${maxV ? (r.v / maxV) * 100 : 0}%;background:${r.color || 'var(--hot)'}"></i></div></div>`).join('');
}
function revealMlt() {
  const s = cur(), t = {}; Object.values(ans[s.key] || {}).forEach((v) => { if (v && v.c) t[v.c] = (t[v.c] || 0) + 1; });
  const rows = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v], i) => ({ label: `${i === 0 ? '👑 ' : ''}${esc(n)}`, v, valText: `${v} vote${v === 1 ? '' : 's'}` }));
  $('bars').innerHTML = rows.length ? barsHTML(rows, rows[0].v) : '<p class="lede">No votes!</p>';
  race();
}
function revealGw(s) {
  const k = ansKey(), t = {}; Object.values(ans[k] || {}).forEach((v) => { if (v && v.c) t[v.c] = (t[v.c] || 0) + 1; });
  const author = (st.order || [])[st.sub || 0];
  const rows = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([pid, v]) => ({ label: `${pid === author ? '✅ ' : ''}${esc((players[pid] || {}).name || '?')}`, v, valText: `${v}`, color: pid === author ? 'var(--mint)' : 'rgba(255,255,255,.35)' }));
  $('bars').innerHTML = rows.length ? `<p class="small">The family guessed</p>${barsHTML(rows, rows[0].v)}` : '';
  race();
}
function boardBars(final) {
  const tot = totals(points), ts = teamScores(players, tot);
  const max = Math.max(1, ...ts.map((t) => t.score));
  $('bars').innerHTML = barsHTML(ts.map((t, i) => ({ label: `${final && i === 0 ? '🏆 ' : `${i + 1}. `}${teamById[t.id].emoji} ${esc(tn(t.id))}`, v: t.score, valText: fmt(t.score) })), max);
  if ($('tops')) {
    const top = Object.entries(tot).filter(([pid]) => players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    $('tops').innerHTML = top.length ? `<p class="small">Top players</p>${top.map(([pid, v], i) => `<span>${['🥇', '🥈', '🥉'][i]} ${esc(players[pid].name)} <b>${fmt(v)}</b></span>`).join('')}` : '';
  }
  race();
}
function race() { requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.bt i').forEach((i) => i.classList.add('go')))); }

// Tap race lanes: sleds move with the team's average taps.
function tickRace(now) {
  const s = cur(), t = taps[s.key] || {}, standings = raceStandings(t);
  const best = Math.max(30, ...standings.map((r) => r.avg)) * 1.08;
  standings.forEach((r) => { const sl = $(`sled-${r.id}`), lt = $(`lt-${r.id}`); if (sl) sl.style.left = `calc(${Math.min(100, (r.avg / best) * 100)}% - ${(r.avg / best) * 60}px)`; if (lt) lt.textContent = Math.round(r.avg); });
  const c = $('count'), m = $('raceMsg');
  const toGo = st.t0 - now;
  if (c) c.textContent = toGo > 0 ? Math.ceil(toGo / 1000) : Math.max(0, Math.ceil((st.t0 + st.limit - now) / 1000));
  if (m) m.textContent = toGo > 0 ? 'Get ready…' : now < st.t0 + st.limit ? 'TAP TAP TAP!' : 'Time!';
  document.body.classList.toggle('racing', toGo <= 0 && now < st.t0 + st.limit);
}
function showRaceResult(s) {
  const t = taps[s.key] || {}, standings = raceStandings(t);
  const best = Math.max(30, ...standings.map((r) => r.avg)) * 1.08;
  standings.forEach((r, i) => { const sl = $(`sled-${r.id}`), lt = $(`lt-${r.id}`); if (sl) sl.style.left = `calc(${Math.min(100, (r.avg / best) * 100)}% - ${(r.avg / best) * 60}px)`; if (lt) lt.textContent = `${['🥇', '🥈', '🥉'][i] || ''} ${Math.round(r.avg)}`; });
  const w = standings[0];
  $('raceMsg').innerHTML = w ? `${teamById[w.id].emoji} <b>${esc(tn(w.id))}</b> wins the race!${s.final ? ' Double points!' : ''}` : 'Nobody tapped!';
  $('count').textContent = '';
}

/* ---------- confetti on the final screen ---------- */
let cf = null;
function confetti() {
  const c = $('fx'), x = c.getContext('2d'); let W, H;
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; size(); addEventListener('resize', size);
  const cols = ['#FF2D55', '#FF5FA2', '#19E6A0', '#FFE3B8', '#FFFFFF', '#7C5CFF', '#FF9E7A'];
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
const BOT_ANSWERS = ['A bike when I was 7', 'Lola’s handwritten letter', 'A puppy!!', 'Concert tickets', 'My first phone', 'Socks. I loved them.', 'I can juggle', 'I’m scared of butterflies', 'I once met a celebrity', 'I cried at Up'];
function botIds() { return Object.keys(players).filter((p) => p.startsWith('bot-')); }
function addBots() {
  const real = new Set(joined().map(([, p]) => p.name));
  const pick = roster.filter((r) => !real.has(r.name)).slice(0, 20);
  const up = {}; pick.forEach((r, i) => { up[`bot-${i}`] = { name: r.name, team: r.team, at: net.now() }; });
  net.update('players', up); bots = true; $('bots').textContent = 'Pretend players: on';
}
const botMem = {};
function botTick(s, now) {
  const ids = botIds(); if (!ids.length || !st) return;
  const k = ansKey(), a = ans[k] || {};
  ids.forEach((pid, i) => {
    const seed = (i * 7919 + (st.step + 1) * 104729 + (st.sub || 0) * 31) % 1000 / 1000;
    if (s.type === 'quiz' && st.phase === 'open' && !a[pid] && now - st.t0 > 1500 + seed * 9000) {
      const c = seed < 0.62 ? s.answer : Math.floor(seed * 4) % 4;
      net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'cat' && st.phase === 'open' && !a[pid] && now - st.t0 > 2000 + seed * 14000) {
      const pool = BOT_WORDS[st.letter] || ['Something'];
      const c = seed < 0.12 ? 'Banana' : pool[Math.floor(seed * 97) % pool.length];
      net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'mlt' && st.phase === 'open' && !a[pid] && now - st.t0 > 1000 + seed * 8000) {
      const pool = roster.slice((st.step * 3) % roster.length).concat(roster); const c = pool[Math.floor(seed * seed * 6)].name;
      net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'gw' && st.phase === 'write' && !(subs[s.key] || {})[pid] && now - st.t0 > 2000 + seed * 9000 && seed < 0.8) {
      net.set(`subs/${s.key}/${pid}`, { text: BOT_ANSWERS[(i + st.step) % BOT_ANSWERS.length], t: now });
    }
    if (s.type === 'gw' && st.phase === 'guess' && !a[pid] && st.order && st.order[st.sub || 0] !== pid && now - st.t0 > 1500 + seed * 7000) {
      const opts = Object.keys(subs[s.key] || {}); const c = seed < 0.35 ? st.order[st.sub || 0] : opts[Math.floor(seed * opts.length)];
      if (c && c !== pid) net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit) {
      const m = (botMem[s.key] = botMem[s.key] || {});
      m[pid] = (m[pid] || 0) + (seed * 2.2 + 0.6);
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
$('jump').onchange = (e) => { open(+e.target.value); e.target.blur(); };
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
  onAuthStateChanged(a, cb);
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
net.on('state', (v) => { st = v; schedule(); });
net.on('players', (v) => { players = v || {}; schedule(); });
net.on('teamNames', (v) => { names = v || {}; schedule(); });
net.on('points', (v) => { points = v || {}; schedule(); });
net.on('ans', (v) => { ans = v || {}; schedule(); });
net.on('subs', (v) => { subs = v || {}; schedule(); });
net.on('tap', (v) => { taps = v || {}; });
net.on('catfix', (v) => { catfix = v || {}; schedule(); });
