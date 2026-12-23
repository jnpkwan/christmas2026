// Phone screen. Everyone joins with their team and name, then the phone follows the projector.
import { net } from './net.js';
import { G, esc, buildSteps, teamById, teamName, roster, totals, teamScores, fmt, keepAwake, watchConnection, drawingSVG, av } from './common.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps();
const forced = new URLSearchParams(location.search).get('as'); // testing: several players in one browser
const me = forced ? 'p' + forced : (() => { try { let id = localStorage.getItem('gamenight-me'); if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); localStorage.setItem('gamenight-me', id); } return id; } catch { return 'p' + Math.random().toString(36).slice(2, 10); } })();

let st = null, myself = null, names = {}, points = {}, players = {}, myAns = null, myDraw = null, draws = null;
let joinTeam = null, joinName = null, builtKey = '', offs = [], myRes = null;
let taps = 0, sentTaps = 0, tapsReady = false;
let strokes = [], pickedSpy = null; // Spy: my drawing, and who I'm about to vote for


const cur = () => (st ? steps[st.step] || steps[0] : steps[0]);
const ansKey = () => cur().key;
const tn = (id) => teamName(id, names);

// Follow my own answer for the current question, so a refresh keeps it.
let watched = '';
function watchKeys() {
  if (!st) return;
  const s = cur(), k = s.key, w = `${st.run}|${k}|${st.at || 0}|${st.phase === 'vote'}`;
  if (w === watched) return;
  const same = watched.split('|').slice(0, 3).join('|') === w.split('|').slice(0, 3).join('|');
  watched = w; offs.forEach((f) => f && f()); offs = [];
  myAns = null; myRes = null; draws = null; pickedSpy = null;
  if (!same) { taps = 0; sentTaps = 0; tapsReady = false; myDraw = null; strokes = []; }
  if (['cat', 'mlt', 'spy'].includes(s.type)) offs.push(net.on(`ans/${k}/${me}`, (v) => { myAns = v; render(); }));
  if (s.type === 'cat') offs.push(net.on(`catres/${k}/${me}`, (v) => { myRes = v; render(); }));
  // A refresh mid-race keeps the count.
  if (s.type === 'tap') offs.push(net.on(`tap/${k}/${me}`, (v) => { if (!tapsReady) { tapsReady = true; taps += +v || 0; render(); if ($('tapN')) $('tapN').textContent = taps; } }));
  if (s.type === 'spy') {
    offs.push(net.on(`draw/${k}/${me}`, (v) => { const restore = !myDraw && v && v.d && !strokes.length; if (restore) strokes = v.d.split(';'); myDraw = v; if (restore) builtKey = ''; render(); }));
    if (st.phase === 'vote') offs.push(net.on(`draw/${k}`, (v) => { draws = v || {}; render(); }));
  }
}

/* ---------- screens ---------- */
function render() {
  const s = cur();
  const joined = !!(myself && teamById[myself.team]);
  const myPts = st ? (points[ansKey()] || {})[me] || 0 : 0;
  const key = !joined ? `join|${joinTeam || ''}|${joinTeam ? takenNames().join() : ''}|${joinName || ''}|${joinName ? takenAvatars().join('') : ''}` : `${st && st.run}|${st && st.step}|${st && st.phase}|${st && st.at}|${!!myAns}|${!!(myDraw && myDraw.done)}|${!!draws}|${myPts}|${myRes || ''}`;
  document.body.style.setProperty('--team', joined ? teamColor(myself.team) : 'var(--red)');
  const typing = !joined && document.activeElement && document.activeElement.id === 'otherName';
  if (key !== builtKey && !typing) { builtKey = key; joined ? build(s) : buildJoin(); }
  live();
}
const teamColor = (id) => ({ t1: '#94283A', t2: '#43735A', t3: '#6B7B3A', t4: '#7F5750', t5: '#A65A1E', judges: '#7D7365' })[id] || '#94283A';

function header() {
  const tot = totals(points)[me] || 0;
  return `<header class="me"><span class="tm">${teamById[myself.team].emoji} ${esc(tn(myself.team))}</span><span class="nm">${av(myself)} ${esc(myself.name)}</span><span class="pts" id="myPts">${fmt(tot)}</span></header>`;
}

function buildJoin() {
  const el = $('app');
  if (!joinTeam) {
    el.innerHTML = `<div class="pad"><p class="eyebrow">Game night</p><h1>Which team are you on?</h1>
      <div class="pick-team">${G.teams.map((t) => `<button class="team-btn" data-t="${t.id}" style="--c:${teamColor(t.id)}"><span class="te">${t.emoji}</span><span><b>${esc(tn(t.id))}</b><small>${t.members.map(esc).join(' · ')}</small></span></button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { joinTeam = b.dataset.t; render(); }));
  } else if (joinName) {
    const taken = takenAvatars();
    el.innerHTML = `<div class="pad"><button class="back" id="jb">‹ Names</button><p class="eyebrow">Hi, ${esc(joinName)}!</p><h1>Pick your avatar</h1>
      <div class="avatars">${G.avatars.map((a) => `<button data-a="${a}"${taken.includes(a) ? ' disabled' : ''}>${a}</button>`).join('')}</div></div>`;
    $('jb').onclick = () => { joinName = null; render(); };
    el.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { if (holder(joinName)) { joinName = null; render(); } else join(joinName, b.dataset.a); }));
  } else {
    const t = teamById[joinTeam];
    el.innerHTML = `<div class="pad"><button class="back" id="jb">‹ Teams</button><p class="eyebrow">${t.emoji} ${esc(tn(t.id))}</p><h1>Who are you?</h1>
      <div class="names">${t.members.map((m) => `<button class="name-btn" data-n="${esc(m)}">${esc(m)}${takenNames().includes(m) ? '<small>Already in</small>' : ''}</button>`).join('')}</div>
      <p class="or">Not on the list?</p><form id="other" class="other"><input id="otherName" maxlength="24" placeholder="Type your name" autocomplete="off"><button>Join</button></form></div>`;
    $('jb').onclick = () => { joinTeam = null; render(); };
    el.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => tryJoin(b.dataset.n, b)));
    $('other').onsubmit = (e) => { e.preventDefault(); const v = $('otherName').value.trim(); if (v) tryJoin(v, e.target.querySelector('button')); };
  }
}
// Someone who comes back in another browser (or on another phone) picks up their old player and points,
// instead of adding a second copy of themselves that drags down the team average.
const holder = (name) => { const n = name.toLowerCase(); return Object.keys(players).find((pid) => pid !== me && players[pid] && players[pid].team === joinTeam && String(players[pid].name).toLowerCase() === n); };
const takenNames = () => teamById[joinTeam].members.filter((m) => holder(m));
function tryJoin(name, btn) {
  const pid = holder(name);
  if (!pid || forced) { joinName = name.slice(0, 24); if (document.activeElement) document.activeElement.blur(); return render(); }
  if (!btn.dataset.armed) { btn.dataset.armed = '1'; btn.innerHTML = 'That’s me<small>Tap again to take over</small>'; return; }
  try { localStorage.setItem('gamenight-me', pid); } catch { joinName = name; return render(); }
  location.reload();
}
const takenAvatars = () => Object.entries(players).filter(([pid, p]) => pid !== me && p && p.av).map(([, p]) => p.av);
function join(name, a) {
  net.set(`players/${me}`, { name, team: joinTeam, av: a, at: net.now() });
  joinName = null;
}

function waiting(big, small) { return `<div class="wait"><div class="big">${big}</div><p>${small || 'Watch the big screen 👀'}</p></div>`; }

function build(s) {
  const el = $('app'), ph = st ? st.phase : 'show', k = ansKey();
  let body = '';
  if (!st || s.type === 'lobby') body = waiting(`You’re in, ${esc(myself.name)}! 🎉`, 'The games start soon. Watch the big screen 👀');
  else if (s.type === 'intro') body = waiting(`${s.emoji}<br>${esc(s.title)}`, esc(s.line));
  else if (s.type === 'board') body = waiting('📊', 'Check the leaderboard on the big screen');
  else if (s.type === 'final') {
    const ts = teamScores(players, totals(points)), w = ts[0], mine = ts.findIndex((t) => t.id === myself.team);
    body = waiting(w && w.id === myself.team ? '🏆<br>Your team won!' : `${w ? teamById[w.id].emoji : '🎉'}<br>${w ? esc(tn(w.id)) + ' won!' : 'Game over'}`, mine >= 0 ? `Your team finished #${mine + 1}. Merry Christmas! 🎄` : 'Merry Christmas! 🎄');
  } else if (s.type === 'tap') {
    if (ph === 'ready') body = waiting('🔨<br>Get ready to whack!', 'Moles will pop up on your phone. Hit them fast, and don’t hit empty holes.');
    else if (ph === 'go') body = `<div class="whack"><div class="wh"><span id="tapLbl">Get ready…</span><b id="tapN">${taps}</b></div>
      <div class="holes" id="holes">${Array.from({ length: 9 }, (_, i) => `<button class="hole" data-h="${i}" aria-label="Hole ${i + 1}"><span class="mole">${MOLE}</span></button>`).join('')}</div></div>`;
    else body = waiting(`${av(myself)}<br>${taps} mole${taps === 1 ? '' : 's'} whacked!`, myPts ? `+${fmt(myPts)} points. See who won on the big screen 👀` : 'See who won on the big screen 👀');
  } else if (s.type === 'cat') {
    if (ph === 'open' && !myAns) body = `<div class="write cat"><p class="qtext">${esc(s.prompt)}</p><div class="letter">${esc(st.letter || '')}</div>
      <form id="catf"><input id="catt" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" placeholder="Starts with ${esc(st.letter || '')}…" enterkeyhint="send"><button>Send</button></form>
      <p class="hint">Think of something nobody else will say!</p></div>`;
    else if (ph === 'open') body = waiting(`Locked in!<br><b>${esc(myAns.c)}</b>`, 'Hope nobody else thought of it… 🤞');
    else if (!myAns) body = waiting('No answer this time', 'Watch the big screen 👀');
    else if (myRes === 'u') body = waiting(`🎯 +${fmt((points[s.key] || {})[me] || G.categories.points)}<br><small>Nobody else said “${esc(myAns.c)}”!</small>`, 'Watch the big screen 👀');
    else if (myRes === 'd') body = waiting('😅 Taken!', `Someone else said “${esc(myAns.c)}” too. No points.`);
    else if (myRes === 'x') body = waiting('❌ Doesn’t count', `“${esc(myAns.c)}” didn’t make the cut.`);
    else body = waiting('Checking answers…', 'Watch the big screen 👀');
  } else if (s.type === 'mlt') {
    if (ph === 'open' && !myAns) body = `<div class="vote"><p class="qtext">${esc(s.prompt)}</p><div class="grid">${voteNames().map((n) => `<button class="nm-btn" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`;
    else if (ph === 'open') body = waiting(`You voted<br><b>${esc(myAns.c)}</b>`, 'Results on the big screen soon 👀');
    else { const p = (points[s.key] || {})[me]; body = waiting(p ? `+${p}<br><small>You picked with the family!</small>` : myAns ? 'Not this time!' : 'You didn’t vote', 'See the results on the big screen 👀'); }
  } else if (s.type === 'spy') {
    const spy = st.spy === me, w = G.spy.words[st.pair] || ['?', '?'], word = w[(spy ? 1 : 0) ^ (st.flip ? 1 : 0)];
    if (ph === 'draw' && !(myDraw && myDraw.done)) body = `<div class="sketch"><div class="word${spy ? ' spy' : ''}"><small>${spy ? '🕵️ You’re the spy! Your word:' : 'Your word:'}</small><b>${esc(word)}</b>
        <small>${spy ? 'Everyone else has a different word. Blend in!' : 'One person has a different word.'}</small></div>
      <div class="card" id="pad">${drawingSVG(strokes.join(';'))}</div>
      <div class="tools"><button id="undo">Undo</button><button id="clear">Clear</button><button id="done" class="go">Done</button></div></div>`;
    else if (ph === 'draw') body = waiting('Drawing sent! 🎨', spy ? 'Act natural, spy…' : 'Now watch for the spy 👀');
    else if (ph === 'vote' && !myAns) {
      const list = Object.entries(players).filter(([pid, p]) => p && teamById[p.team] && pid !== me);
      body = `<div class="vote"><p class="qtext">${spy ? 'You’re the spy! Vote for someone else 😇' : `Who’s the spy? The word was “${esc(word)}”.`}</p>
        <div class="grid pics">${list.map(([pid, p]) => `<button class="pic${pickedSpy === pid ? ' on' : ''}" data-p="${esc(pid)}"><span class="card">${drawingSVG(((draws || {})[pid] || {}).d)}</span><span>${av(p)} ${esc(p.name)}</span></button>`).join('')}</div>
        <button class="cast" id="cast"${pickedSpy ? '' : ' disabled'}>${castLabel()}</button></div>`;
    } else if (ph === 'vote') body = waiting(`You voted<br><b>${av(players[myAns.c])} ${esc((players[myAns.c] || {}).name || '')}</b>`, 'The spy is about to be unmasked 👀');
    else {
      const p = (points[k] || {})[me], sp = players[st.spy] || {};
      body = spy ? waiting(p ? `😎 +${fmt(p)}<br><small>You got away with it!</small>` : '🚨 Caught!', 'See the votes on the big screen 👀')
        : waiting(p ? `🎯 +${fmt(p)}<br><small>You found the spy!</small>` : myAns ? 'Not the spy! 😅' : 'You didn’t vote', `It was ${av(sp)} ${esc(sp.name || '')}`);
    }
  }
  el.innerHTML = header() + `<main class="body">${body}</main>`;
  el.querySelectorAll('.nm-btn[data-v]').forEach((b) => (b.onclick = () => answer(b.dataset.v)));
  const cf = $('catf'); if (cf) { const inp = $('catt'); setTimeout(() => inp && inp.focus(), 50); cf.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (v) answer(v.slice(0, 40)); }; }
  if ($('holes')) bindWhack($('holes'));
  if ($('pad')) bindPad();
  el.querySelectorAll('.pic').forEach((b) => (b.onclick = () => {
    pickedSpy = b.dataset.p; el.querySelectorAll('.pic').forEach((q) => q.classList.toggle('on', q === b));
    $('cast').disabled = false; $('cast').textContent = castLabel();
  }));
  if ($('cast')) $('cast').onclick = () => { if (pickedSpy) answer(pickedSpy); };
}
const castLabel = () => (pickedSpy && players[pickedSpy] ? `Vote for ${players[pickedSpy].name}` : 'Tap a drawing to vote');
// The family list, plus anyone who typed their own name.
const voteNames = () => [...new Set([...roster.map((r) => r.name), ...Object.values(players).filter(Boolean).map((p) => p.name)])];
function answer(c) {
  if (!st || myAns) return;
  myAns = { c, t: net.now() }; render();
  net.set(`ans/${ansKey()}/${me}`, myAns);
}

function live() {
  const p = $('myPts'); if (p && myself) p.textContent = fmt(totals(points)[me] || 0);
}

/* ---------- tap race: whack-a-mole ---------- */
// Two moles are up at a time. Whack one and the next pops up right away, so faster hands see more moles.
const MOLE = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M16 104V62a34 34 0 0 1 68 0v42z" fill="#8A5A44"/><ellipse cx="50" cy="84" rx="21" ry="19" fill="#D9B48F"/><circle cx="37" cy="58" r="5" fill="#2A211D"/><circle cx="63" cy="58" r="5" fill="#2A211D"/><ellipse cx="50" cy="68" rx="8" ry="6" fill="#E98A86"/><path d="M45 77h10v8H45z" fill="#fff"/><path d="M18 45C22 20 48 6 80 14c-7 6-3 18 2 31z" fill="#B3283E"/><rect x="13" y="39" width="74" height="12" rx="6" fill="#F3EEE3"/><circle cx="82" cy="15" r="9" fill="#F3EEE3"/></svg>`;
const UP_MS = 1100, STUN_MS = 450;
let ups = {}, stunned = 0;
const racing = (now) => st && cur().type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit;
function bindWhack(box) {
  ups = {}; stunned = 0;
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const h = e.target.closest('.hole'), now = net.now();
    if (!h || !racing(now) || now < stunned) return;
    if (ups[h.dataset.h]) {
      taps++; $('tapN').textContent = taps; delete ups[h.dataset.h];
      h.classList.remove('up'); h.classList.add('hit'); setTimeout(() => h.classList.remove('hit'), 180);
      popMoles(box, now, +h.dataset.h);
    } else { stunned = now + STUN_MS; box.classList.add('stun'); setTimeout(() => box.classList.remove('stun'), STUN_MS); }
  });
}
function popMoles(box, now, justHit) {
  Object.keys(ups).forEach((h) => { if (now > ups[h]) { delete ups[h]; box.children[h].classList.remove('up'); } });
  while (Object.keys(ups).length < 2) {
    const free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((h) => !ups[h] && h !== justHit), h = free[Math.floor(Math.random() * free.length)];
    ups[h] = now + UP_MS + Math.random() * 400; box.children[h].classList.add('up');
  }
}
setInterval(() => {
  const box = $('holes'); if (!box || !st) return;
  const now = net.now(), on = racing(now), toGo = st.t0 - now;
  $('tapLbl').textContent = toGo > 0 ? `Starts in ${Math.ceil(toGo / 1000)}…` : on ? `${Math.ceil((st.t0 + st.limit - now) / 1000)}s` : 'Time!';
  if (on) popMoles(box, now); else { ups = {}; [...box.children].forEach((c) => c.classList.remove('up')); }
}, 80);
setInterval(() => {
  if (!st || cur().type !== 'tap' || st.phase !== 'go' || !tapsReady || taps === sentTaps) return;
  sentTaps = taps; net.set(`tap/${cur().key}/${me}`, taps);
}, 250);

/* ---------- spy: the drawing pad ---------- */
const MAX_INK = 19000; // characters; the database refuses drawings over 20,000
function saveDrawing(done) { return net.set(`draw/${cur().key}/${me}`, { d: strokes.join(';'), done: !!done }); }
function bindPad() {
  const pad = $('pad'), svg = pad.querySelector('svg'); let id = null, last = null, line = null;
  const at = (e) => { const r = svg.getBoundingClientRect(), f = (v) => Math.max(0, Math.min(200, Math.round(v * 200))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  const redraw = () => { svg.innerHTML = strokes.map((l) => `<polyline points="${l.includes(' ') ? l : `${l} ${l}`}"/>`).join(''); };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault(); if (id !== null || strokes.join(';').length > MAX_INK) return;
    id = e.pointerId; try { pad.setPointerCapture(id); } catch { /* the stroke still works inside the page */ }
    last = at(e); strokes.push(last.join(',')); redraw(); line = svg.lastElementChild;
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return; const q = at(e);
    if (Math.hypot(q[0] - last[0], q[1] - last[1]) < 2.5 || strokes[strokes.length - 1].length > MAX_INK / 2) return;
    last = q; strokes[strokes.length - 1] += ` ${q.join(',')}`; line.setAttribute('points', strokes[strokes.length - 1]);
  });
  const end = (e) => { if (e.pointerId !== id) return; id = null; while (strokes.length && strokes.join(';').length > MAX_INK) strokes.pop(); redraw(); saveDrawing(); };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  $('undo').onclick = () => { strokes.pop(); redraw(); saveDrawing(); };
  $('clear').onclick = () => { strokes = []; redraw(); saveDrawing(); };
  $('done').onclick = () => { if (strokes.length) saveDrawing(true); else $('done').textContent = 'Draw first!'; };
}

// Leaving the game (e.g., wrong name) — long-press the name in the header.
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('.me .nm') && confirmLeave()) { net.remove(`players/${me}`); joinTeam = null; }
});
let leaveArmed = 0;
function confirmLeave() { if (Date.now() - leaveArmed < 2500) return true; leaveArmed = Date.now(); const n = document.querySelector('.me .nm'); if (n) { const o = n.textContent; n.textContent = 'Tap again to switch'; setTimeout(() => { if (n.isConnected) n.textContent = o; }, 2500); } return false; }

/* ---------- data (subscribed last, so everything above is ready) ---------- */
keepAwake(); watchConnection(net);
net.on('state', (v) => { st = v; watchKeys(); render(); });
net.on(`players/${me}`, (v) => { myself = v; render(); });
net.on('players', (v) => { players = v || {}; render(); });
net.on('teamNames', (v) => { names = v || {}; render(); });
net.on('points', (v) => { points = v || {}; render(); });
render();
