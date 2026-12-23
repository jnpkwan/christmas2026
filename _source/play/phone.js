// Phone screen. Everyone types a name and picks an avatar, then the phone follows the projector.
import { net } from './net.js';
import { makeBoard, inkOf, readPiece, PAGE } from './board.js';
import { G, esc, buildSteps, totals, ranking, fmt, keepAwake, watchConnection, av } from './common.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps();
const forced = new URLSearchParams(location.search).get('as'); // testing: several players in one browser
const me = forced ? 'p' + forced : (() => { try { let id = localStorage.getItem('gamenight-me'); if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); localStorage.setItem('gamenight-me', id); } return id; } catch { return 'p' + Math.random().toString(36).slice(2, 10); } })();

let st = null, myself = null, points = {}, players = {}, myAns = null, draws = null;
let joinName = null, builtKey = '', offs = [], myRes = null;
let taps = 0, sentTaps = 0, tapsReady = false;
let board = null, pen = null, pickedSpy = null; // Spy: the shared canvas, my line in progress, and who I'm about to vote for


const cur = () => (st ? steps[st.step] || steps[0] : steps[0]);
const ansKey = () => cur().key;
const drawn = () => !!(((draws || {})[me] || {}).done);

// Follow my own answer for the current question, so a refresh keeps it.
let watched = '';
function watchKeys() {
  if (!st) return;
  const s = cur(), k = s.key, w = `${st.run}|${k}|${st.at || 0}`;
  if (w === watched) return;
  watched = w; offs.forEach((f) => f && f()); offs = [];
  myAns = null; myRes = null; draws = null; pickedSpy = null; pen = null; board = null;
  taps = 0; sentTaps = 0; tapsReady = false;
  if (['cat', 'mlt', 'spy'].includes(s.type)) offs.push(net.on(`ans/${k}/${me}`, (v) => { myAns = v; render(); }));
  if (s.type === 'cat') offs.push(net.on(`catres/${k}/${me}`, (v) => { myRes = v; render(); }));
  // A refresh mid-race keeps the count.
  if (s.type === 'tap') offs.push(net.on(`tap/${k}/${me}`, (v) => { if (!tapsReady) { tapsReady = true; taps += +v || 0; render(); if ($('tapN')) $('tapN').textContent = taps; } }));
  if (s.type === 'spy') offs.push(net.slow(`draw/${k}`, (v) => { draws = v || {}; render(); if (board) board.sync(draws, players); }, 120));
}

/* ---------- screens ---------- */
function render() {
  const s = cur();
  const joined = !!(myself && myself.name);
  const myPts = st ? (points[ansKey()] || {})[me] || 0 : 0;
  const key = !joined ? `join|${joinName || ''}|${joinName ? takenAvatars().join('') : ''}` : `${st && st.run}|${st && st.step}|${st && st.phase}|${st && st.at}|${!!myAns}|${drawn()}|${!!draws}|${myPts}|${myRes || ''}`;
  const theme = (joined && s.type !== 'board' && s.game) || 'home';
  if (document.body.dataset.theme !== theme) { document.body.dataset.theme = theme; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.body).getPropertyValue('--dark').trim(); }
  if (key !== builtKey) { builtKey = key; joined ? build(s) : buildJoin(); }
  live();
}

function header() {
  const tot = totals(points)[me] || 0;
  return `<header class="me"><span class="nm">${av(myself)} ${esc(myself.name)}</span><span class="pts" id="myPts">${fmt(tot)}</span></header>`;
}

function buildJoin() {
  const el = $('app');
  if (joinName) {
    const taken = takenAvatars();
    el.innerHTML = `<div class="pad"><button class="back" id="jb">‹ Name</button><p class="eyebrow">Hi, ${esc(joinName)}!</p><h1>Pick your avatar</h1>
      <div class="avatars">${G.avatars.map((a) => `<button data-a="${a}"${taken.includes(a) ? ' disabled' : ''}>${a}</button>`).join('')}</div></div>`;
    $('jb').onclick = () => { joinName = null; render(); };
    el.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { if (holder(joinName)) { joinName = null; render(); } else join(joinName, b.dataset.a); }));
    return;
  }
  el.innerHTML = `<div class="pad"><p class="eyebrow">Game night</p><h1>What’s your name?</h1>
    <form id="nameForm" class="write"><input id="nameIn" maxlength="24" placeholder="Your name" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${esc(lastName())}"><button id="nameGo">Next</button><p class="hint" id="nameMsg"></p></form></div>`;
  const inp = $('nameIn'), go = $('nameGo'), msg = $('nameMsg');
  let armed = '';
  inp.oninput = () => { armed = ''; go.textContent = 'Next'; msg.textContent = ''; };
  $('nameForm').onsubmit = (e) => {
    e.preventDefault();
    const name = inp.value.trim().replace(/\s+/g, ' '); if (!name) { msg.textContent = 'Type your name first.'; return; }
    const pid = holder(name);
    if (pid && !forced && armed === name) { try { localStorage.setItem('gamenight-me', pid); location.reload(); return; } catch { /* no storage: ask for another name below */ } }
    if (pid) { armed = name; go.textContent = `Yes, I’m ${name}`; msg.textContent = `${name} is already playing. If that’s you, tap the button to carry on with your points. If not, add an initial.`; return; }
    try { localStorage.setItem('gamenight-name', name); } catch { /* only used to fill the box in next time */ }
    inp.blur(); joinName = name; render();
  };
}
const lastName = () => { try { return localStorage.getItem('gamenight-name') || ''; } catch { return ''; } };
// Names are unique. Someone who comes back in another browser (or on another phone) picks up their old player
// and points, instead of adding a second copy of themselves.
const holder = (name) => { const n = name.toLowerCase(); return Object.keys(players).find((pid) => pid !== me && players[pid] && String(players[pid].name).toLowerCase() === n); };
const takenAvatars = () => Object.entries(players).filter(([pid, p]) => pid !== me && p && p.av).map(([, p]) => p.av);
function join(name, a) {
  // 'team' is only there because the published database rules ask for it. Everyone plays alone.
  net.set(`players/${me}`, { name, team: 'solo', av: a, at: net.now() });
  joinName = null;
}

function waiting(big, small) { return `<div class="wait"><div class="big">${big}</div><p>${small || 'Watch the big screen 👀'}</p></div>`; }

function build(s) {
  const el = $('app'), ph = st ? st.phase : 'show', k = ansKey();
  let body = '';
  if (!st || s.type === 'lobby') body = waiting(`You’re in, ${esc(myself.name)}! 🎉`, 'The games start soon. Watch the big screen 👀');
  else if (s.type === 'menu') { const r = mine(); body = waiting('🎮<br>Next game coming up', r && r.score ? `You’re #${r.place} with ${fmt(r.score)} points` : undefined); }
  else if (s.type === 'intro') body = waiting(`${s.emoji}<br>${esc(s.title)}`, esc(s.line));
  else if (s.type === 'board') { const r = mine(); body = waiting(r ? `📊<br>You’re #${r.place}` : '📊', r ? `${fmt(r.score)} points. Check the leaderboard on the big screen 👀` : 'Check the leaderboard on the big screen'); }
  else if (s.type === 'final') {
    const r = mine(), w = ranking(players, points)[0], tied = w ? ranking(players, points).filter((q) => q.place === 1).length - 1 : 0;
    body = r && r.place === 1 && r.score ? waiting('🏆<br>You won!', `${fmt(r.score)} points. Merry Christmas! 🎄`)
      : waiting(w && w.score ? `${av(w.p)}<br>${esc(w.p.name)}${tied ? ` and ${tied} more` : ''} won!` : '🎉<br>Game over', r ? `You finished #${r.place} with ${fmt(r.score)} points. Merry Christmas! 🎄` : 'Merry Christmas! 🎄');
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
    if (ph === 'open' && !myAns) body = `<div class="write"><p class="qtext">${esc(s.prompt)}</p>
      <form id="catf"><input id="catt" maxlength="30" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" placeholder="Type a name…" enterkeyhint="send"><button>Vote</button></form>
      <p class="hint">Spell it however you like.</p></div>`;
    else if (ph === 'open') body = waiting(`You voted<br><b>${esc(myAns.c)}</b>`, 'See every vote on the big screen 👀');
    else { const p = (points[s.key] || {})[me]; body = waiting(p ? `+${p}<br><small>You picked with the family!</small>` : myAns ? 'Not this time!' : 'You didn’t vote', 'See the results on the big screen 👀'); }
  } else if (s.type === 'spy') {
    const spy = st.spy === me, w = G.spy.words[st.pair] || ['?', '?'], word = w[(spy ? 1 : 0) ^ (st.flip ? 1 : 0)];
    if (ph === 'draw' && !drawn()) body = `<div class="sketch"><div class="word${spy ? ' spy' : ''}"><small>${spy ? '🕵️ You’re the spy! Your word:' : 'Your word:'}</small><b>${esc(word)}</b>
        <small>${spy ? 'Everyone else has a different word. Blend in!' : 'One person has a different word.'}</small></div>
      <div class="card" id="pad"></div>
      <p class="mine"><i style="background:${(inkOf(players)[me] || {}).c}"></i> Your color</p>
      <div class="tools"><button id="undo">Undo</button><button id="done" class="go">Done</button></div></div>`;
    else if (ph === 'draw') body = waiting('Done! 🎨', spy ? 'Act natural, spy…' : 'Now watch for the spy 👀');
    else if (ph === 'vote' && !myAns) {
      const look = inkOf(players), list = Object.keys(look).filter((pid) => pid !== me);
      body = `<div class="vote"><p class="qtext">${spy ? 'You’re the spy! Vote for someone else 😇' : `Who’s the spy? The word was “${esc(word)}”.`}</p>
        <div class="stick"><div class="card" id="view"></div></div><p class="hint">Tap a name to see what they drew.</p>
        <div class="grid">${list.map((pid) => `<button class="nm-btn pic${pickedSpy === pid ? ' on' : ''}" data-p="${esc(pid)}" style="--c:${look[pid].c}">${av(players[pid])} ${esc(players[pid].name)}</button>`).join('')}</div>
        <button class="cast" id="cast"${pickedSpy ? '' : ' disabled'}>${castLabel()}</button></div>`;
    } else if (ph === 'vote') body = waiting(`You voted<br><b>${av(players[myAns.c])} ${esc((players[myAns.c] || {}).name || '')}</b>`, 'The spy is about to be unmasked 👀');
    else {
      const p = (points[k] || {})[me], sp = players[st.spy] || {};
      body = spy ? waiting(p ? `😎 +${fmt(p)}<br><small>You got away with it!</small>` : '🚨 Caught!', 'See the votes on the big screen 👀')
        : waiting(p ? `🎯 +${fmt(p)}<br><small>You found the spy!</small>` : myAns ? 'Not the spy! 😅' : 'You didn’t vote', `It was ${av(sp)} ${esc(sp.name || '')}`);
    }
  }
  el.innerHTML = header() + `<main class="body">${body}</main>`;
  const cf = $('catf'); if (cf) { const inp = $('catt'); setTimeout(() => inp && inp.focus(), 50); cf.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (v) answer(v.slice(0, 40)); }; }
  if ($('holes')) bindWhack($('holes'));
  board = null;
  if ($('pad')) bindPad();
  if ($('view')) { board = makeBoard($('view'), { rider: 84 }); if (draws) board.sync(draws, players); board.show(pickedSpy); }
  el.querySelectorAll('.pic').forEach((b) => (b.onclick = () => {
    pickedSpy = b.dataset.p; el.querySelectorAll('.pic').forEach((q) => q.classList.toggle('on', q === b));
    if (board) board.show(pickedSpy);
    $('cast').disabled = false; $('cast').textContent = castLabel();
  }));
  if ($('cast')) $('cast').onclick = () => { if (pickedSpy) answer(pickedSpy); };
}
const castLabel = () => (pickedSpy && players[pickedSpy] ? `Vote for ${players[pickedSpy].name}` : 'Pick someone first');
const mine = () => ranking(players, points).find((r) => r.pid === me);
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

/* ---------- spy: my finger on the shared canvas ---------- */
const MAX_PIECES = 900; // about three minutes of drawing without lifting a finger
let pieces = [], lineNo = 0, waitingPts = []; // pieces = [key, line] of everything I've sent this round
function bindPad() {
  const pad = $('pad'), B = board = makeBoard(pad, { own: me, rider: 64 }); let id = null, last = null, loaded = false;
  pieces = []; lineNo = 0; waitingPts = [];
  // A refresh picks my own lines up again.
  const load = () => {
    if (loaded || !draws) return; loaded = true;
    Object.entries((draws[me] || {}).s || {}).sort().forEach(([k, v]) => { const r = readPiece(v); pieces.push([k, r ? r.n : 0]); if (r) lineNo = Math.max(lineNo, r.n); });
    B.sync(draws, players);
  };
  load();
  const at = (e) => { const r = pad.getBoundingClientRect(), f = (v) => Math.max(0, Math.min(PAGE, Math.round(v * PAGE))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  const mark = (p) => { last = p; waitingPts.push(p); B.put(me, lineNo, p); };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault(); load(); if (!loaded || id !== null || pieces.length > MAX_PIECES) return;
    id = e.pointerId; try { pad.setPointerCapture(id); } catch { /* the line still works inside the page */ }
    lineNo++; pen = { line: lineNo }; mark(at(e));
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const q = at(e); if (Math.hypot(q[0] - last[0], q[1] - last[1]) >= 9) mark(q); });
  const end = (e) => { if (e.pointerId !== id) return; id = null; flush(); pen = null; };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  $('undo').onclick = () => {
    if (id !== null || !lineNo || !B.lines(me).length) return;
    const l = B.undo(me), gone = {};
    pieces = pieces.filter(([k, n]) => { if (n === l.n) gone[`s/${k}`] = null; return n !== l.n; });
    if (Object.keys(gone).length) net.update(`draw/${cur().key}/${me}`, gone);
  };
  $('done').onclick = () => { if (!B.lines(me).length) { $('done').textContent = 'Draw first!'; return; } flush(); net.update(`draw/${cur().key}/${me}`, { d: '', done: true }); };
}
// Send the new bit of my line. It starts where the last bit ended up, so nothing is sent twice.
let pieceNo = 0;
function flush() {
  if (!waitingPts.length || !pen || cur().type !== 'spy') return;
  const lastKey = pieces.length ? +pieces[pieces.length - 1][0].slice(1) : -1; pieceNo = Math.max(pieceNo, lastKey + 1);
  const k = `c${String(pieceNo++).padStart(5, '0')}`;
  pieces.push([k, pen.line]);
  // 'd' is only there because the published database rules ask for it.
  net.update(`draw/${cur().key}/${me}`, { d: '', [`s/${k}`]: `${pen.line}:${waitingPts.map((p) => p.join(',')).join(' ')}` });
  waitingPts = [];
}
setInterval(flush, 180);

// Leaving the game (e.g., wrong name) — long-press the name in the header.
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('.me .nm') && confirmLeave()) { net.remove(`players/${me}`); joinName = null; }
});
let leaveArmed = 0;
function confirmLeave() { if (Date.now() - leaveArmed < 2500) return true; leaveArmed = Date.now(); const n = document.querySelector('.me .nm'); if (n) { const o = n.textContent; n.textContent = 'Tap again to switch'; setTimeout(() => { if (n.isConnected) n.textContent = o; }, 2500); } return false; }

/* ---------- data (subscribed last, so everything above is ready) ---------- */
keepAwake(); watchConnection(net);
net.on('state', (v) => { st = v; watchKeys(); render(); });
net.on(`players/${me}`, (v) => { myself = v; render(); });
net.on('players', (v) => { players = v || {}; render(); });
net.on('points', (v) => { points = v || {}; render(); });
render();
