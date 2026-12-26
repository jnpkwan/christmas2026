// Phone screen. Everyone types a name and picks an avatar, then the phone follows the projector.
import { net, isCode, joinRoom } from './net.js';
import { VERSION, stayFresh, noZoom } from './fresh.js';
import { goOutside } from './outside.js';
import { PUZZLES, seeded } from './puzzles.js';
import { santa, flyingHat } from './santa.js';
import { makePanel } from './breakdown.js';
import { makePad, linesOf, drawingSVG, readPiece, PAGE } from './draw.js';
import { PICS } from './list.js';
import { G, esc, buildSteps, holdLeft, NTH, elvesOf, drewIn, votedFor, ranking, themeOf, teamOf, packLeg, legDone, fmt, keepAwake, watchConnection } from './common.js';
import { av, tag, watchFaces, saveFace, dropFace, hasFace, shrink, initial } from './faces.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps();
const forced = new URLSearchParams(location.search).get('as'); // testing: several players in one browser
const me = forced ? 'p' + forced : (() => { try { let id = localStorage.getItem('gamenight-me'); if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); localStorage.setItem('gamenight-me', id); } return id; } catch { return 'p' + Math.random().toString(36).slice(2, 10); } })();

let st = null, myself = null, points = {}, players = {}, myAns = null, draws = null;
let lobbyless = true; // no game yet: still connecting, or asking for a code
let joinName = null, builtKey = '', offs = [], myRes = null;
let taps = 0, sentTaps = 0, tapsReady = false;
let relay = null, lap = null; // Relay: who has each baton, and my challenge { leg, n }
let pen = null, pickedSpy = null, everyone = false; // Spy: my line in progress, who I'm about to vote for (Most Likely To uses it too), and whether I have everyone's drawings


const cur = () => (st ? steps[st.step] || steps[0] : steps[0]);
const ansKey = () => cur().key;
// Checking It Twice asks again and again, so every list has its own answers.
const sendKey = () => (cur().type === 'list' ? `list-${(st.ls || {}).n || 0}` : cur().key);
let mem = ''; // the pictures I've tapped so far
const drawn = () => !!(((draws || {})[me] || {}).done);

// Follow my own answer for the current question, so a refresh keeps it.
let watched = '';
function watchKeys() {
  if (!st) return;
  const s = cur(), k = s.key, w = `${st.run}|${k}|${st.at || 0}`;
  if (w === watched) { getDrawings(); return; }
  watched = w; offs.forEach((f) => f && f()); offs = [];
  mem = ''; clearTimeout(memT);
  myAns = null; myRes = null; draws = null; pickedSpy = null; pen = null; everyone = false;
  taps = 0; sentTaps = 0; tapsReady = false;
  if (['cat', 'mlt', 'spy', 'list'].includes(s.type)) offs.push(net.on(`ans/${sendKey()}/${me}`, (v) => { myAns = v; render(); }));
  if (s.type === 'cat') offs.push(net.on(`catres/${k}/${me}`, (v) => { myRes = v; render(); }));
  // A refresh mid-race keeps the count.
  if (s.type === 'tap') offs.push(net.on(`tap/${k}/${me}`, (v) => { if (!tapsReady) { tapsReady = true; taps += +v || 0; render(); if ($('tapN')) $('tapN').textContent = taps; } }));
  lap = null; saved = null;
  if (s.type === 'relay') { offs.push(net.on('relay', (v) => { relay = v; render(); })); offs.push(net.on(`tap/${k}/${me}`, (v) => { const first = saved === null; saved = +v || 0; if (first) { builtKey = ''; render(); } })); }
  // While people draw, a phone only ever gets its own drawing. The rest arrive with the vote.
  if (s.type === 'spy') offs.push(net.on(`draw/${k}/${me}`, (v) => { draws = Object.assign({}, draws, { [me]: v }); render(); }));
  getDrawings();
}

function getDrawings() {
  const s = cur(); if (everyone || s.type !== 'spy' || st.phase !== 'vote') return;
  everyone = true;
  offs.push(net.slow(`draw/${s.key}`, (v) => { draws = v || {}; render(); fillPics(); }, 150));
}
// A drawing that arrives late still shows up on its card.
function fillPics() { document.querySelectorAll('.pic .card').forEach((c) => { const h = drawingSVG(linesOf((draws || {})[c.dataset.d])); if (c._h !== h) { c._h = h; c.innerHTML = h; } }); }

/* ---------- screens ---------- */
const roundPts = () => (st ? (points[ansKey()] || {})[me] || 0 : 0); // what this round just gave me
function render() {
  if (lobbyless) return;
  const s = cur();
  const joined = !!(myself && myself.name);
  const myPts = roundPts();
  // The big screen is still holding the result back: so do I.
  const wait = drum(); if (wait) { clearTimeout(drumT); drumT = setTimeout(render, wait + 40); }
  const posing = joined && (shot || camNote) && !playing(); // a new photo, waiting for a yes
  const key = posing ? `shot|${shot.length}|${camNote}` : !joined ? `join|${joinName || ''}|${shot.length}|${camNote}|${noCam ? 1 : ''}` : `${st && st.run}|${st && st.step}|${st && st.phase}|${st && st.at}|${!!myAns}|${drawn()}|${s.type === 'relay' ? relayKey() : ((s.type === 'mlt' && st.phase === 'open') || (s.type === 'spy' && st.phase === 'vote')) && !myAns ? (s.type === 'spy' ? artists() : roster()).map(([pid, p]) => pid + p.name).join() : ''}|${!!draws}|${myPts}|${myRes || ''}|${wait ? 1 : 0}|${st && st.cut ? 1 : 0}|${(st && st.got) || ''}`;
  const theme = joined ? themeOf(s) : 'home';
  if (document.body.dataset.theme !== theme) { document.body.dataset.theme = theme; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.body).getPropertyValue('--dark').trim(); }
  if (key !== builtKey) { builtKey = key; const y = scrollY, at = st && st.phase === 'vote' ? `${st.run}|${st.step}` : ''; if (posing) buildPhoto(); else if (joined) build(s); else buildJoin(); refit();
    if (posing) scrollTo(0, 0); else if (at && !myAns) scrollTo(0, at === votingAt ? y : 0); votingAt = at; } // someone joining mid-vote doesn't lose your place
  live(); cheer(s, wait, myPts);
  if (panel.on) { if (playing() || !joined) panel.close(); else panel.draw(); }
}

let votingAt = '', drumT = 0, lastStand = '', wasIn = '';
const drum = () => holdLeft(cur(), st, net.now());
// Points can land a moment before the big screen shows them. The score up top waits too.
const early = () => !!drum() || !!(st && ['open', 'vote', 'look'].includes(st.phase) && points[ansKey()]);
// Scored? A little party, once, and only if I was here for the round.
function cheer(s, wait, myPts) {
  if (!st || !myself) return;
  const id = `${st.run}|${s.key}|${st.at}`;
  if (wait || playing()) { wasIn = id; return; }
  if (wasIn !== id) return;
  const r = s.type === 'final' && mine();
  if (s.type === 'list' && !(((st.ls || {}).res || {})[me] && (st.ls.was || []).includes(me))) { wasIn = ''; return; }
  if (r ? r.place === 1 && r.score : myPts > 0) { wasIn = ''; confetti(r ? 60 : 26); }
}
function confetti(n) {
  if (!document.body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'party'; document.body.appendChild(box);
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 240, x = Math.cos(a) * d, y = Math.sin(a) * d - 60;
    if (i % 4) e.style.background = ['#E2B86B', '#F3EEE3', '#C8203A', '#8FA052'][i % 4]; else { e.textContent = '❄️'; e.className = 'fl'; }
    box.appendChild(e);
    e.animate([{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .45 }, { transform: `translate(${x * 1.15}px,${y + 320}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.5,1)', fill: 'both' });
  }
  setTimeout(() => box.remove(), 2100);
}
// Always on: my place and my running score.
function standing() {
  if (lastStand && early()) return lastStand;
  const rk = ranking(players, points), r = rk.find((q) => q.pid === me); if (!r) return '';
  const any = rk.some((q) => q.score), tied = any && rk.filter((q) => q.place === r.place).length > 1;
  return lastStand = `<b>${any ? `#${r.place}` : '#–'}</b>${tied ? '<small>tied</small>' : ''}<i>${fmt(r.score)} pts</i><em>›</em>`;
}
function header() { return `<header class="me"><span class="nm">${av(myself)} ${esc(myself.name)}</span><button class="pts" id="myPts" aria-label="See where my points came from">${standing()}</button></header>`; }
/* ---------- where my points came from ---------- */
// Only between rounds, so it never covers a round that's being played.
const playing = () => !!(st && (['ready', 'go', 'open', 'draw', 'vote', 'look'].includes(st.phase) || drum()));
let extra = { ans: {}, catfix: {}, meta: {}, tap: {} }, extraOffs = [];
const panel = makePanel(() => ({ steps, st, players, points, ans: extra.ans, catfix: extra.catfix, meta: extra.meta, taps: extra.tap }), false, () => { extraOffs.forEach((f) => f && f()); extraOffs = []; });
function openPanel() {
  if (playing()) { const e = $('myPts'); if (e && !e.dataset.wait) { e.dataset.wait = 1; e.innerHTML = '<i>After this round</i>'; setTimeout(() => { delete e.dataset.wait; e.innerHTML = standing(); }, 1500); } return; }
  if (panel.on) return;
  extraOffs = Object.keys(extra).map((k) => net.on(k, (v) => { extra[k] = v || {}; panel.draw(); })); panel.open(me);
}
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#myPts,[data-mine]')) openPanel(); });

/* ---------- selfies ---------- */
// The phone's own camera, through a plain photo picker: that works in old Androids and inside Messenger too.
// The picker lives outside the page being redrawn, so somebody else joining can't lose my photo.
const CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 4 7.4 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.4L15 4z"/><circle cx="12" cy="12.8" r="4.3" fill="var(--hot)"/><circle cx="12" cy="12.8" r="2.3" fill="currentColor"/></svg>';
let noCam = false, camT = 0; // the camera was tried and no photo came back: now there's a way in without one
let shot = '', camNote = ''; // the photo I just took, and what went wrong if it didn't work
const cam = document.createElement('input'); cam.type = 'file'; cam.accept = 'image/*'; cam.setAttribute('capture', 'user'); cam.id = 'cam'; cam.tabIndex = -1; cam.setAttribute('aria-hidden', 'true'); document.body.appendChild(cam);
cam.onchange = async () => {
  const f = cam.files && cam.files[0]; if (!f) return;
  camNote = 'Getting your photo ready…'; render();
  try { shot = await shrink(f); camNote = ''; } catch { shot = ''; camNote = 'That photo didn’t work.'; noCam = true; }
  cam.value = ''; render();
};
document.addEventListener('click', (e) => {
  const t = e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('[data-cam]')) { cam.click(); clearTimeout(camT); camT = setTimeout(giveUp, 5000); }
});
function giveUp() { if (!noCam) { noCam = true; render(); } }
cam.addEventListener('cancel', () => giveUp());
function buildPhoto() {
  $('app').innerHTML = `<div class="pad mid photo">${shot ? `<img class="shot" src="${shot}" alt="Your selfie">` : ''}<h1>${shot ? 'Looking good!' : camNote}</h1>
    <div class="pick2">${shot ? '<button class="cam" id="useShot">Use this photo</button>' : ''}<button class="back" data-cam>${shot ? 'Take another' : 'Try again'}</button><button class="back" id="noShot">${myself && myself.name ? 'Cancel' : 'Back'}</button></div></div>`;
  if (shot) $('useShot').onclick = () => {
    const d = shot; shot = ''; camNote = '';
    // Join first. The photo follows on its own, so a slow upload never holds anybody up.
    if (!(myself && myself.name)) {
      if (holder(joinName)) { joinName = null; render(); return; }
      join(joinName);
    }
    saveFace(net, me, d); render();
  };
  $('noShot').onclick = () => { shot = ''; camNote = ''; render(); };
}
const faceBtn = () => `<div class="faces"><button class="back" data-cam>${hasFace(me) ? 'Retake my selfie' : 'Take a selfie'}</button></div>`;

function buildJoin() {
  const el = $('app');
  if (joinName) {
    if (shot) { buildPhoto(); return; }
    el.innerHTML = `<div class="pad mid join"><h1>Hi ${esc(joinName)}!</h1><p class="say">Your face races, votes and wins on the big screen.</p>
      <button class="cam" data-cam>${CAM}Take a selfie</button>${camNote ? `<p class="hint">${camNote}</p>` : ''}
      <button class="back" id="jb">‹ Change name</button>${noCam ? '<button class="plain" id="nocam">Camera not working? Join without a photo</button>' : ''}</div>`;
    $('jb').onclick = () => { joinName = null; camNote = ''; render(); };
    if ($('nocam')) $('nocam').onclick = () => { if (holder(joinName)) { joinName = null; render(); } else { camNote = ''; join(joinName); } };
    return;
  }
  el.innerHTML = `<div class="pad mid"><h1>What’s your name?</h1>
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
function join(name) {
  // 'team' is only there because the published database rules ask for it. Everyone plays alone.
  net.set(`players/${me}`, { name, team: 'solo', av: initial(name), at: net.now(), v: VERSION });
  joinName = null;
}

const mineBtn = (r) => (r && r.score ? '<button class="how" data-mine>See how I got my points</button>' : '');
// A picture on the first line gets drawn big.
function waiting(big, small) { return `<div class="wait"><div class="big">${big.replace(/^(<span class="av"[^>]*>.*?<\/span>|[^\w<&]{1,9})<br>/, '<span class="em">$1</span>')}</div><p>${small || 'Watch the big screen'}</p></div>`; }

// How much screen is really visible. Browser bars, Display Zoom and page zoom all eat into it, and 100vh ignores the bars.
const root = document.documentElement, vv = window.visualViewport;
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;bottom:0;width:0;visibility:hidden;pointer-events:none'; document.body.appendChild(probe);
let H = innerHeight, lastW = 0;
function room() {
  const zoomed = !!vv && vv.scale > 1.02, typing = document.activeElement && document.activeElement.tagName === 'INPUT';
  root.classList.toggle('zoomed', zoomed);
  const V = Math.floor(vv ? vv.height * vv.scale : innerHeight); root.style.setProperty('--V', `${V}px`); // shrinks with the keyboard too
  root.classList.toggle('tight', typing && V < 270);
  const W = root.clientWidth;
  if (typing && W === lastW) return; // the keyboard is up
  lastW = W; H = Math.floor(vv ? vv.height * vv.scale : innerHeight);
  const small = Math.min(1, W / 300, H / 462), floor = Math.min(1, W / 340); // a wide, short screen is a phone on its side: scroll, don't shrink
  root.style.fontSize = `${(16 * Math.max(small, floor)).toFixed(2)}px`;
  root.style.setProperty('--H', `${H}px`);
  root.style.setProperty('--bar', `${zoomed ? 0 : Math.min(120, Math.max(0, probe.clientHeight - H))}px`);
}
// Puzzles, holes and the drawing page take all the room there is, and give back whatever doesn't fit on this screen.
// If that still isn't enough, the page scrolls.
function fit() {
  let cut = 0; root.style.setProperty('--cut', '0px');
  const app = $('app'), over = () => Math.max(app.offsetHeight, app.scrollHeight) - H;
  if (document.querySelector('.whack,#pad,#mem')) for (let i = 0; i < 16 && over() > 0 && cut < H * .55; i++) { cut += over() * 1.3 + 1; root.style.setProperty('--cut', `${cut}px`); }
  root.classList.toggle('tall', over() > 1);
}
// The vote: two big drawings side by side, and scroll for the rest. A handful of players still fit on one screen.
function fitPics() {
  const box = document.querySelector('.grid.all'); if (!box) return;
  const rem = parseFloat(root.style.fontSize) || 16, n = box.children.length, W = box.clientWidth, gap = rem * .5, pad = rem * .5, name = rem * 1.6;
  const top = box.getBoundingClientRect().top + scrollY, room = H - top - $('cast').offsetHeight - rem * 1.6, row = (s) => s + pad + name + gap;
  let size = 0, cols = 2;
  for (let c = 1; c <= 4; c++) { const r = Math.ceil(n / c), s = Math.min((W - gap * (c - 1)) / c - pad, (room + gap) / r - gap - pad - name); if (s > size) { size = s; cols = c; } }
  const wide = Math.max(2, Math.floor(W / 230)), big = (W - gap * (wide - 1)) / wide - pad, scroll = size < big * .85;
  if (scroll) {
    cols = wide; size = big;
    // Always leave a row cut in half at the bottom, so it's plain there's more below.
    for (let s = big; s > big * .8; s -= 2) { const f = ((H - top - $('cast').offsetHeight - rem) / row(s)) % 1; if (f > .2 && f < .8) { size = s; break; } }
  }
  box.style.setProperty('--cols', cols); box.style.setProperty('--s', `${Math.floor(size)}px`);
  const more = $('more'); if (more) more.textContent = scroll ? ` Scroll to see all ${n}.` : '';
}
const refit = () => { room(); fitPics(); fit(); requestAnimationFrame(fit); };
if (vv) vv.addEventListener('resize', () => { refit(); if (document.querySelector('.pad.mid') && $('app').offsetHeight <= H + 2) scrollTo(0, 0); });
document.addEventListener('focusout', () => setTimeout(refit, 350)); // keyboard gone
addEventListener('resize', refit);

function build(s) {
  const el = $('app'), ph = st ? st.phase : 'show', k = ansKey();
  let body = '';
  if (!st || s.type === 'lobby') body = waiting(`${av(myself)}<br>You’re in, ${esc(myself.name)}!`, 'The games start soon. Watch the big screen') + faceBtn();
  else if (s.type === 'menu') { const r = mine(); body = waiting('🎮<br>Next game coming up', r && r.score ? `You’re #${r.place} with ${fmt(r.score)} points` : undefined) + mineBtn(r); }
  else if (s.type === 'intro') body = waiting(`${s.emoji}<br>${esc(s.title)}`, esc(s.line));
  else if (s.type === 'board') { const r = mine(); body = waiting(r ? `📊<br>You’re #${r.place}` : '📊', r ? `${fmt(r.score)} points. Check the leaderboard on the big screen` : 'Check the leaderboard on the big screen') + mineBtn(r); }
  else if (drum()) body = waiting('<span class="drum">🥁</span>', 'Watch the big screen');
  else if (s.type === 'final') {
    const r = mine(), w = ranking(players, points)[0], tied = w ? ranking(players, points).filter((q) => q.place === 1).length - 1 : 0;
    body = r && r.score && [2, 3].includes(r.place) ? waiting(`${['🥈', '🥉'][r.place - 2]}<br>You’re ${NTH[r.place]}!`, `${fmt(r.score)} points. Merry Christmas! 🎄`)
      : r && r.place === 1 && r.score ? waiting('🏆<br>You won!', `${fmt(r.score)} points. Merry Christmas! 🎄`)
      : waiting(w && w.score ? `${av(w.p)}<br>${esc(w.p.name)}${tied ? ` and ${tied} more` : ''} won!` : '🎉<br>Game over', r ? `You finished #${r.place} with ${fmt(r.score)} points. Merry Christmas! 🎄` : 'Merry Christmas! 🎄');
    body += mineBtn(r);
  } else if (s.type === 'tap') {
    const v = s.level, out = s.tie && !((st.tied || []).includes(me)), n = v.across * v.across;
    if (out) body = ph === 'done' ? waiting('⚡<br>Tiebreaker over!', 'See who won on the big screen') : waiting('⚡<br>Tiebreaker!', `${(st.tied || []).map((pid) => esc((players[pid] || {}).name || '')).filter(Boolean).join(' vs ')}. Watch them play on the big screen, and cheer!`);
    else if (ph === 'ready') body = waiting(s.tie ? `⚡<br>You’re tied for ${NTH[st.tp || 1]}!` : `🎅<br>${esc(v.name)}`, `${s.tie ? 'One last race decides it. ' : ''}${esc(v.rule)}`) .replace('</div><p>', `</div>${v.bare ? `<div class="which"><span>${santa(true)}<b>Whack!</b></span><span class="no">${santa(false)}<b>Don’t!</b></span></div>` : ''}<p>`);
    else if (ph === 'go') body = `<div class="whack"><div class="wh"><span id="tapLbl">Get ready…</span><b id="tapN">${taps}</b></div>
      <div class="holes" id="holes" style="--across:${v.across}">${Array.from({ length: n }, (_, i) => `<button class="hole" data-h="${i}" aria-label="Hole ${i + 1}"><span class="santa">${santa(true)}</span></button>`).join('')}</div>${v.bare ? '<p class="hint mid">No hat? Don’t whack!</p>' : ''}</div>`;
    else body = waiting(`${av(myself)}<br>${taps} point${taps === 1 ? '' : 's'} in the race!`, roundPts() && !s.tie ? `+${fmt(roundPts())} to your score. See who won on the big screen` : 'See who won on the big screen');
  } else if (s.type === 'list') {
    body = listBody(ph);
  } else if (s.type === 'relay') {
    body = relayBody(ph);
  } else if (s.type === 'cat') {
    if (ph === 'open' && !myAns) body = `<div class="write"><div class="ask"><div class="letter">${esc(st.letter || '')}</div><p class="qtext">${esc(s.prompt)}</p></div>
      <form id="catf"><input id="catt" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" placeholder="Starts with ${esc(st.letter || '')}…" enterkeyhint="send"><button>Send</button></form>
      <p class="hint">Think of something nobody else will say!</p></div>`;
    else if (ph === 'open') body = waiting(`🔒<br>${esc(myAns.c)}`, 'Sent! Let’s hope nobody else thought of it.');
    else if (!myAns) body = waiting('💭<br>No answer this time', 'Watch the big screen');
    else if (myRes === 'u') body = waiting(`🎯<br>+${fmt((points[s.key] || {})[me] || G.categories.points)}<br><small>Nobody else said “${esc(myAns.c)}”!</small>`, 'Watch the big screen');
    else if (myRes === 'd') body = waiting('😅<br>Taken!', `Someone else said “${esc(myAns.c)}” too. No points.`);
    else if (myRes === 'x') body = waiting('❌<br>Doesn’t count', `“${esc(myAns.c)}” didn’t make the cut.`);
    else body = waiting('Checking answers…', 'Watch the big screen');
  } else if (s.type === 'mlt') {
    if (pickedSpy && !players[pickedSpy]) pickedSpy = null; // they left
    if (ph === 'open' && !myAns) body = `<div class="vote"><p class="qtext">${esc(s.prompt)}</p>
      <div class="grid names">${roster().map(([pid, p]) => `<button class="nm-btn voteme${pickedSpy === pid ? ' on' : ''}" data-p="${esc(pid)}"><i>${av(p)}</i><span style="--len:${Math.max(...p.name.split(/\s+/).map((w) => w.length))}">${esc(p.name)}</span></button>`).join('')}</div>
      <button class="cast" id="cast"${pickedSpy ? '' : ' disabled'}>${castLabel()}</button></div>`;
    else if (ph === 'open') body = waiting(`${av(players[myAns.c])}<br>You voted for ${esc(votedFor(myAns, players))}`);
    else { const p = (points[s.key] || {})[me]; body = waiting(p ? `🎉<br>+${p}<br><small>You picked with the crowd!</small>` : myAns ? '😅<br>Not this time!' : '🗳️<br>You didn’t vote', 'See the results on the big screen'); }
  } else if (s.type === 'spy') {
    const elves = elvesOf(st), two = elves.length === 2, spy = elves.includes(me), w = G.spy.words[st.pair] || ['?', '?'], word = w[(spy ? 1 : 0) ^ (st.flip ? 1 : 0)];
    // Both roles look alike, so a glance from the next seat gives nothing away.
    const role = two ? (spy ? '🧝 You’re an ELF' : '🎨 You’re not an elf') : spy ? '🧝 You’re the undercover ELF' : '🎨 You’re not the elf';
    const tip = two ? (spy ? 'One other elf has your word. Blend in!' : 'Two people have a different word. Find one!') : spy ? 'Everyone else has a different word. Blend in!' : 'One person has a different word. Find them!';
    if (ph === 'draw' && !drawn()) body = `<div class="sketch"><div class="word"><em>${role}</em><b>${esc(word)}</b>
        <small>${tip}</small></div>
      <div class="card" id="pad"></div>
      <div class="tools"><span class="modes"><button id="ink" class="on" aria-pressed="true">Draw</button><button id="rub" aria-pressed="false">Erase</button></span><button id="undo">Undo</button><button id="wipe">Clear</button></div>
      <button id="done" class="cast">Done</button></div>`;
    else if (ph === 'draw') body = waiting('🎨<br>Done!', 'Watch the big screen');
    else if (ph === 'vote' && !myAns) {
      const list = artists().filter(([pid]) => pid !== me);
      body = `<div class="vote elf"><p class="qtext">Who’s ${two ? 'an' : 'the'} undercover elf?</p><p class="hint">${spy ? (two ? 'You’re one! Vote for someone else.' : 'It’s you! Vote for someone else.') : `The word was “${esc(word)}”.`}<b id="more"></b></p>
        <div class="grid all">${list.map(([pid, p]) => `<button class="pic${pickedSpy === pid ? ' on' : ''}" data-p="${esc(pid)}"><span class="card" data-d="${esc(pid)}"></span><span class="who">${av(p)} ${esc(p.name)}</span></button>`).join('')}</div>
        <button class="cast" id="cast"${pickedSpy ? '' : ' disabled'}>${castLabel()}</button></div>`;
    } else if (ph === 'vote') body = waiting(`${av(players[myAns.c])}<br>You voted for ${esc(votedFor(myAns, players))}`, two ? 'The elves are about to be unmasked' : 'The elf is about to be unmasked');
    else {
      const p = (points[k] || {})[me], sp = players[st.spy] || { name: st.who || 'someone who left' };
      body = spy && !two && st.got === 'none' ? waiting('🤷<br>Nobody voted!', 'No points this time')
        : spy ? waiting((!two && st.got ? st.got === 'away' : p) ? `😎<br>${p ? `+${fmt(p)}<br>` : ''}<small>You got away with it!</small>` : '🚨<br>Caught!', 'See the votes on the big screen')
        : waiting(p ? `🎯<br>+${fmt(p)}<br><small>You found ${two ? 'an' : 'the'} elf!</small>` : myAns ? (two ? '😅<br>Not an elf!' : '😅<br>Not the elf!') : '🗳️<br>You didn’t vote', two ? `It was ${elves.map((e) => `${av(players[e] || {})} ${esc((players[e] || {}).name || '')}`).join(' and ')}` : `It was ${players[st.spy] ? `${av(sp)} ` : ''}${esc(sp.name || '')}`);
    }
  }
  el.innerHTML = header() + `<main class="body">${body}</main>`;
  const cf = $('catf'); if (cf) { const inp = $('catt'); setTimeout(() => inp && inp.focus(), 50); cf.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (v) answer(v.slice(0, 40)); }; }
  refit(); shown = $('myPts') ? standing() : '';
  if ($('mem')) bindMem();
  if ($('holes')) bindWhack($('holes'));
  if (s.type === 'relay') bindRelay();
  if ($('pad')) bindPad();
  fillPics();
  el.querySelectorAll('.pic,.voteme').forEach((b) => (b.onclick = () => {
    pickedSpy = b.dataset.p; el.querySelectorAll('.pic,.voteme').forEach((q) => q.classList.toggle('on', q === b));
    $('cast').disabled = false; $('cast').textContent = castLabel();
  }));
  if ($('cast')) $('cast').onclick = () => { if (pickedSpy && players[pickedSpy]) answer(pickedSpy, players[pickedSpy].name); };
}
const castLabel = () => (pickedSpy && players[pickedSpy] ? `Vote for ${players[pickedSpy].name}` : cur().type === 'mlt' ? 'Tap a name to vote' : 'Tap a drawing to vote');
// Everyone who has joined, A to Z.
const artists = () => drewIn(roster(), draws, elvesOf(st)); // whose drawings are up for the vote
const roster = () => Object.entries(players).filter(([, p]) => p && p.name).sort((a, b) => a[1].name.localeCompare(b[1].name));
const mine = () => ranking(players, points).find((r) => r.pid === me);
/* ---------- Checking It Twice ---------- */
let memT = 0;
const row = (seq, n) => `<div class="mrow" style="--n:${n}">${Array.from({ length: n }, (_, i) => `<span class="${seq[i] ? 'has' : ''}">${seq[i] ? PICS[seq[i]].svg : ''}</span>`).join('')}</div>`;
function listBody(ph) {
  const ls = st.ls || {}, isIn = (ls.in || []).includes(me), was = (ls.was || []).includes(me), L = ls.len || 0;
  const fun = 'You’re out, but keep playing for fun!';
  if (ph === 'look') return waiting(`👀<br>Look at the big screen!`, `Memorize ${L} pictures. ${isIn ? 'You’ll tap them here, in order.' : fun}`);
  if (ph === 'open' && !myAns) return `<div class="mem" id="mem"><p class="qtext">Tap them in order</p><div id="mrow"></div>
      <div class="mgrid">${PICS.map((p, i) => `<button data-m="${i}" aria-label="${p.name}">${p.svg}</button>`).join('')}</div>
      <div class="mgo"><button id="mundo">Undo</button><button id="msend" class="cast"></button></div></div>`;
  if (ph === 'open') return waiting('🔒<br>Sent!', isIn ? 'Let’s see who’s still in.' : fun) + row(myAns.c, L);
  const both = `${myAns ? `<p class="mlab">You tapped</p>${row(myAns.c, L)}` : ''}<p class="mlab">The list</p>${row(ls.seq || '', L)}`, right = !!(ls.res || {})[me];
  const won = (ls.win || []).includes(me), wins = (ls.win || []).filter((p) => players[p]);
  if (ls.over && won) return waiting(`🏆<br>${wins.length > 1 ? 'You share the win!' : 'Last one standing!'}`, `+${fmt(myListPts())} for this game`);
  if (ph === 'done' || (ls.over && !was)) { const n = (ls.got || {})[me] || 0; return waiting(wins.length === 1 ? `${av(players[wins[0]])}<br>${esc(players[wins[0]].name)} is the last one standing!` : '📜<br>That’s the end of the list!', n ? `You got ${n} list${n === 1 ? '' : 's'} right: +${fmt(myListPts())}` : 'See how far everyone got on the big screen'); }
  if (!was) return waiting(right ? '🎯<br>Right!' : '🙈<br>Not quite!', fun) + both;
  if (ls.all) return waiting('😅<br>Nobody got it!', 'You’re still in. New list coming up.') + both;
  if (right) return waiting('🎯<br>Right! You’re still in', `+${G.list.points}. The next list has ${L + 1} pictures.`);
  return waiting(myAns ? '🙈<br>Oh no, you’re out!' : '⏰<br>Time’s up. You’re out!', 'You can keep playing for fun.') + both;
}
const myListPts = () => (points.list || {})[me] || 0;
function drawMem() {
  const L = st.ls.len, left = L - mem.length, b = $('msend');
  $('mrow').innerHTML = row(mem, L); b.disabled = left > 0; b.textContent = left > 0 ? `${left} to go` : 'Send'; $('mundo').disabled = !mem.length;
  document.querySelectorAll('.mgrid button').forEach((q) => { q.disabled = left <= 0; });
}
function bindMem() {
  document.querySelectorAll('.mgrid button').forEach((b) => { b.onclick = () => {
    if (mem.length >= st.ls.len) return; mem += b.dataset.m; drawMem(); if (navigator.vibrate) navigator.vibrate(12);
    if (b.animate) b.animate([{ transform: 'scale(.88)' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
  }; });
  $('mundo').onclick = () => { mem = mem.slice(0, -1); drawMem(); };
  $('msend').onclick = () => { if (mem.length === st.ls.len) answer(mem); };
  // Tapped them all but forgot to press Send: it goes in by itself when time runs out.
  const late = () => { clearTimeout(memT); if (!st || cur().type !== 'list' || st.phase !== 'open' || myAns) return; const left = st.t0 + st.limit - net.now(); if (left > 60) memT = setTimeout(late, left); else if (mem.length === st.ls.len) answer(mem); };
  late(); drawMem();
}
function answer(c, n) {
  if (!st || myAns) return;
  myAns = Object.assign({ c, t: net.now() }, n ? { n } : {}); render();
  net.set(`ans/${sendKey()}/${me}`, myAns);
}

let shown = '';
// A runner who's wandered off can't hold the team up: after a while any teammate can move the baton along.
setInterval(() => {
  const b = $('passOn') && holding(); if (!b) return;
  $('passOn').hidden = net.now() - b.at < RL.passAfter * 1000;
  $('passOn').onclick = () => { net.set(`players/${me}/pass`, `${relay.id}|${b.leg}|${b.pid}`); $('passOn').textContent = 'Passing it on…'; };
}, 500);
function live() {
  document.querySelectorAll('[data-size]').forEach((e) => { const h = headcount(+e.dataset.size); if (e.textContent !== h) e.textContent = h; });
  const p = $('myPts'); if (!p || !myself) return;
  const h = standing(); if (h === shown) return;
  if (shown && p.animate) p.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  shown = h; p.innerHTML = h;
}

/* ---------- tap race: whack-a-Santa ---------- */
// Two Santas are up at a time. Whack one and the next pops up right away, so faster hands see more Santas.
// Tapping an empty hole costs a moment, so slapping the whole screen doesn't pay. Only that hole shows it: the board never dims.
// Just missed one that was ducking? That's free.
const STUN_MS = 450, LATE_MS = 300;
// The X is meant to distract: it's bigger than the hole and covers part of the ones around it. Taps go straight through it.
const missed = (h) => {
  h.classList.add('miss'); setTimeout(() => h.classList.remove('miss'), STUN_MS);
  const r = h.getBoundingClientRect(), w = r.width * 1.6, x = document.createElement('i');
  x.className = 'bigx'; x.style.cssText = `width:${w}px;height:${w}px;left:${r.left + r.width / 2 - w / 2}px;top:${r.top + r.height / 2 - w / 2}px`;
  document.body.appendChild(x); setTimeout(() => x.remove(), 750);
};
let left = {}; // hole -> when its last Santa went down
let ups = {}, stunned = 0, fakeNo = 0; // ups = hole -> { until, hat, flip }, fakeNo = how many fake-outs have popped up
const GRACE_MS = 220; // a whack that lands just after the hat comes off still counts: the finger was already on its way
const racing = (now) => st && cur().type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit;
function bindWhack(box) {
  acts = []; sentBoard = ''; ups = {}; rest = {}; left = {}; stunned = 0;
  fakeNo = fakeTimes().filter((t) => net.now() > t + 400).length;
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const h = e.target.closest('.hole'), now = net.now();
    if (!h || !racing(now) || now < stunned) return;
    const m = ups[h.dataset.h];
    if (m) {
      if (m.flip) m.hat = now < m.flip + GRACE_MS;
      const was = taps; taps = Math.max(0, taps + (m.hat ? 1 : -G.tapRace.penalty)); $('tapN').textContent = taps; delete ups[h.dataset.h]; left[h.dataset.h] = now; rest[h.dataset.h] = now + 160;
      h.classList.remove('up', 'fake'); const c = m.hat ? 'hit' : 'bad'; h.classList.add(c); setTimeout(() => h.classList.remove(c), m.hat ? 180 : 420); act(now, h.dataset.h, m.hat ? '+' : '-');
      if (!m.hat && was) $('tapN').animate([{ color: '#FF9C8A', transform: 'scale(1.4)' }, { transform: 'none' }], 400);
      popSantas(box, now, +h.dataset.h);
    } else if (now - (left[h.dataset.h] || 0) > LATE_MS) { stunned = now + STUN_MS; missed(h); act(now, h.dataset.h, 'x'); }
  });
}
// The tiebreaker shows on the big screen as it's played: what's in each hole, then my last few taps with when they landed.
// "h..b…|1840:3+,2310:7x": h = hat, b = no hat, f = just whipped it off; + a whack, - a wrong one, x an empty hole.
let acts = [], sentBoard = '';
const act = (now, h, what) => { acts.push(`${Math.round(now - st.t0)}:${h}${what}`); acts = acts.slice(-8); };
setInterval(() => {
  const box = $('holes'); if (!box || !st || !cur().tie || net.now() < st.t0) return;
  const d = `${[...box.children].map((_, h) => { const m = ups[h]; return !m ? '.' : m.off ? 'f' : m.hat ? 'h' : 'b'; }).join('')}|${acts.join()}`;
  if (d !== sentBoard) { sentBoard = d; net.set(`draw/tie/${me}`, { d }); }
}, 100);
// There are always enough hats up, so the Santas with no hat never slow a good player down.
function popSantas(box, now, justHit) {
  const v = cur().level; if (!v) return;
  Object.keys(ups).forEach((h) => { if (now > ups[h].until) { delete ups[h]; left[h] = now; box.children[h].classList.remove('up', 'fake'); } });
  Object.entries(ups).forEach(([h, m]) => { if (m.flip && !m.off && now >= m.flip) { m.off = true; box.children[h].firstElementChild.innerHTML = santa(false) + flyingHat; box.children[h].classList.add('bare', 'fake'); } });
  if (now >= (fakeTimes()[fakeNo] || Infinity) && pop(box, now, justHit, { hat: true, flip: now + 420 + Math.random() * 160 })) fakeNo++;
  [[true, v.hats], [false, v.bare]].forEach(([hat, want]) => {
    while (Object.values(ups).filter((m) => m.hat === hat && !m.flip).length < want) {
      if (!pop(box, now, justHit, { hat, until: now + v.upMs * (1 + Math.random() * .36) })) return;
    }
  });
}
const fakeTimes = () => ((cur().level || {}).fakes || []).map((f) => st.t0 + st.limit * f);
function pop(box, now, justHit, m) {
  // A hole rests until its last Santa is out of sight, so only a fake-out ever turns into no hat under your finger.
  const free = [...box.children].map((_, h) => h).filter((h) => !ups[h] && h !== justHit && now > (rest[h] || 0)); if (!free.length) return false;
  const h = free[Math.floor(Math.random() * free.length)], c = box.children[h];
  if (m.flip) m.until = m.flip + 950; // long enough with no hat to see what happened
  ups[h] = m; rest[h] = m.until + 160;
  c.firstElementChild.innerHTML = santa(m.hat); c.classList.remove('fake'); c.classList.toggle('bare', !m.hat); c.classList.add('up'); return true;
}
let rest = {};
setInterval(() => {
  const box = $('holes'); if (!box || !st) return;
  const now = net.now(), on = racing(now), toGo = st.t0 - now;
  $('tapLbl').textContent = toGo > 0 ? `Starts in ${Math.ceil(toGo / 1000)}…` : on ? `${Math.ceil((st.t0 + st.limit - now) / 1000)}s` : 'Time!';
  if (on) popSantas(box, now); else { ups = {}; [...box.children].forEach((c) => c.classList.remove('up', 'fake')); }
}, 80);
setInterval(() => {
  if (!st || cur().type !== 'tap' || st.phase !== 'go' || !tapsReady || taps === sentTaps) return;
  sentTaps = taps; net.set(`tap/${cur().key}/${me}`, taps);
}, 250);

/* ---------- reindeer relay ---------- */
const RL = G.relay, legsNow = () => cur().level.legs, words = () => cur().level.words;
let saved = null, relaySent = 0; // saved = my progress as the database has it; null until it arrives
const myTeam = () => teamOf(myself), holding = () => { const t = myTeam(), b = relay && relay.now && relay.now[t]; return b && !b.done ? b : null; };
// Finished the leg I'm holding? (Only that leg: an older one must not count, or the screen would be drawn twice.)
const passed = () => { const b = holding(); return !!(b && lap && lap.leg === b.leg && lap.id === relay.id && lap.n >= legsNow()[lap.leg].need); };
function relayKey() { const b = holding(); return `${myTeam()}|${b ? `${b.leg}|${b.pid}` : (relay && relay.now && relay.now[myTeam()] || {}).place || ''}|${passed()}|${(relay || {}).id || ''}`; }
const headcount = (t) => { const n = Object.values(players).filter((p) => teamOf(p) === t).length; return n ? `${n} player${n === 1 ? '' : 's'}` : 'Empty'; };
function relayBody(ph) {
  const t = myTeam(), T = RL.teams[t], nm = (pid) => `${av(players[pid])} ${esc((players[pid] || {}).name || '')}`;
  if (ph === 'teams') {
    return `<div class="vote"><p class="qtext">${T ? `You’re on ${esc(T.name)}!` : 'Pick your team!'}</p><p class="hint">${T ? 'Switch any time before the race.' : 'Tap one. Even teams race best.'}</p>
      <div class="teams">${RL.teams.map((x, i) => `<button class="team${i === t ? ' on' : ''}" data-t="${i}" style="--c:${x.color}"><b>${esc(x.name)}</b><small data-size="${i}">${headcount(i)}</small></button>`).join('')}</div></div>`;
  }
  if (ph === 'done') { const p = (((st.race || relay || {}).now || {})[t] || {}).place, v = (points[cur().key] || {})[me]; return T && p ? waiting(`${['🥇', '🥈', '🥉'][p - 1] || '🛷'}<br>${esc(T.name)} finished #${p}!`, v ? `+${fmt(v)} for everyone on your team` : undefined) : waiting('🛷<br>What a race!'); }
  const b = holding(), order = (relay && relay.order && relay.order[t]) || [];
  if (!T || !relay || !order.length) return waiting('🛷<br>The sleighs are off!', 'You’re in the next one. Cheer 📣');
  if (!b) return waiting(`🎉<br>${esc(T.name)} is home!`, 'Watch the others race for it');
  if (b.pid !== me || (lap && lap.leg === b.leg && passed())) {
    const next = order[b.leg + 1] === me && b.pid !== me;
    return waiting(next ? '⚠️<br>You’re next!' : b.pid === me ? '✅<br>Baton passed!' : `📣<br>Scream for ${nm(b.pid)}!`, next ? `Get ready: ${esc(legsNow()[b.leg + 1].say)}` : b.pid === me ? 'Now scream for your team!' : esc(legsNow()[b.leg].say)) + (b.pid === me ? '' : `<button class="how" id="passOn" hidden>${esc((players[b.pid] || {}).name || 'Runner')} missing? Pass the baton</button>`);
  }
  if (saved === null) return waiting('🛷');
  const leg = legsNow()[b.leg];
  if (!lap || lap.leg !== b.leg || lap.id !== relay.id) lap = { leg: b.leg, id: relay.id, n: legDone(legsNow(), saved, b.leg) };
  const dots = `<div class="wh"><span id="lapSay">${esc(leg.say)}</span><b id="lapN">${lap.n}/${leg.need}</b></div>`;
  if (leg.do === 'whack') return `<div class="whack go">${dots}<div class="holes" id="lapBox">${Array.from({ length: 9 }, () => `<button class="hole"><span class="santa">${santa(true)}</span></button>`).join('')}</div>${leg.bare ? '<p class="hint mid">No hat? Don’t whack!</p>' : ''}</div>`;
  const skip = '<button class="skip" id="skip" hidden></button>';
  if (PUZZLES[leg.do]) return `<div class="whack go">${dots}${PUZZLES[leg.do].html(puzzle(leg))}${skip}</div>`;
  if (leg.do === 'mash') return `<div class="whack go">${dots}<button class="mash" id="lapBox"><span>🦌</span><b>TAP!</b></button></div>`;
  if (leg.do === 'word') {
    const w = letters(leg), song = leg.list === 2; if (!lap.tiles) lap.tiles = shuffle(w);
    return `<div class="whack go${song ? ' song' : w.length > 6 ? ' long' : ''}" style="--n:${song ? 2 : w.length > 6 ? 4 : w.length};--rows:${song ? Math.ceil(w.length / 2) + 1.6 : w.length > 6 ? 4 : 2}">${dots}<div class="slots">${w.map((c, i) => `<i>${i < lap.n ? esc(c) : ''}</i>`).join('')}</div><p class="hint mid">${song ? 'A Christmas song. Tap the words in order.' : 'A Christmas word. Tap the letters in order.'}</p><div class="tiles" id="lapBox">${lap.tiles.map((x) => `<button data-c="${esc(x.c)}" data-i="${x.i}"${x.i < lap.n ? ' disabled' : ''}>${esc(x.c)}</button>`).join('')}</div>${skip}</div>`;
  }
  if (!lap.tiles) lap.tiles = mix([...Array(Math.max(12, leg.need)).keys()]);
  return `<div class="whack go">${dots}<div class="balls${leg.need > 12 ? ' four' : ''}" id="lapBox">${lap.tiles.map((x) => (x < leg.need ? `<button data-o="${x}" class="b${x % 4}${x < lap.n ? ' gone' : ''}">${x + 1}</button>` : '<span></span>')).join('')}</div></div>`;
}
const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// The word for my team, letter by letter (the song goes word by word).
function letters(leg) { const w = ((relay.words || {})[myTeam()] || [])[leg.list] || words()[leg.list][0]; return leg.list === 2 ? w.split(' ') : [...w]; }
// What a puzzle needs to know. Same seed for every team, so everybody gets the same maze and the same mix.
function puzzle(leg) {
  const mine = lap; return { lap: mine, leg, need: leg.need, n: mine.n, rnd: seeded(`${relay.id}|${mine.leg}`), on: () => net.now() >= st.t0 && mine.n < leg.need && !mine.skipping, start: () => mine.t0 || Date.now(), to: (n) => reach(mine, leg, n) };
}
function reach(l, leg, n) {
  if (n <= l.n) return; l.n = Math.min(leg.need, n); if ($('lapN')) $('lapN').textContent = `${l.n}/${leg.need}`;
  if (l.n >= leg.need || Date.now() - relaySent > 140) sendLap(l);
  if (l.n >= leg.need) render();
}
function shuffle(w) { const L = [...w].map((c, i) => ({ c, i })); let m; do m = mix(L.slice()); while (m.every((x, i) => x.c === w[i])); return m; }
function bindRelay() {
  document.querySelectorAll('.team').forEach((b) => (b.onclick = () => net.set(`players/${me}/rt`, +b.dataset.t)));
  const box = $('lapBox'); if (!box) return;
  const leg = legsNow()[lap.leg], mineNow = lap, started = () => net.now() >= st.t0 && !mineNow.skipping;
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(200);
  const forward = () => reach(mineNow, leg, mineNow.n + 1);
  const no = (e) => { e.classList.add('no'); setTimeout(() => e.classList.remove('no'), 350); };
  // Truly stuck? Skip it, for a few seconds' wait.
  const skip = $('skip'); if (skip) skip.onclick = () => { if (!mineNow.skipping) mineNow.skipping = Date.now() + RL.skipCosts * 1000; };
  if (PUZZLES[leg.do]) mineNow.pop = PUZZLES[leg.do].bind(box, puzzle(leg));
  else if (leg.do === 'whack') {
    const up = {}, gone = {}; let stun = 0; // up = hole -> { until, hat }
    const stop = () => { stun = Date.now() + STUN_MS; };
    mineNow.pop = (just) => {
      const now = Date.now(); Object.keys(up).forEach((h) => { if (now > up[h].until) { delete up[h]; gone[h] = now; box.children[h].classList.remove('up'); } });
      [[true, 2], [false, leg.bare]].forEach(([hat, want]) => {
        while (Object.values(up).filter((q) => q.hat === hat).length < want) {
          const f = [...box.children].map((_, h) => h).filter((h) => !up[h] && h !== just && now - (gone[h] || 0) > 160); if (!f.length) return;
          const h = f[Math.floor(Math.random() * f.length)]; up[h] = { until: now + leg.upMs * (1 + Math.random() * .36), hat }; box.children[h].firstElementChild.innerHTML = santa(hat); box.children[h].classList.toggle('bare', !hat); box.children[h].classList.add('up');
        }
      });
    };
    box.addEventListener('pointerdown', (e) => {
      e.preventDefault(); const h = e.target.closest('.hole'); if (!h || !started() || Date.now() < stun) return; const i = [...box.children].indexOf(h), q = up[i];
      if (q) {
        delete up[i]; gone[i] = Date.now(); h.classList.remove('up'); h.classList.add(q.hat ? 'hit' : 'bad'); setTimeout(() => h.classList.remove('hit', 'bad'), q.hat ? 180 : 420);
        if (q.hat) forward(); else stop(); // no hat: a moment's pause
        if (mineNow.n < leg.need) mineNow.pop(i);
      } else if (Date.now() - (gone[i] || 0) > LATE_MS) { stop(); missed(h); }
    });
  } else if (leg.do === 'mash') box.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!started() || mineNow.n >= leg.need) return; box.animate([{ transform: 'scale(.93)' }, { transform: 'none' }], 120); forward(); });
  else if (leg.do === 'word') {
    const w = letters(leg);
    box.addEventListener('pointerdown', (e) => { e.preventDefault(); const b = e.target.closest('button'); if (!b || b.disabled || !started()) return;
      if (b.dataset.c === w[mineNow.n]) { b.disabled = true; document.querySelectorAll('.slots i')[mineNow.n].textContent = b.dataset.c; mineNow.at = Date.now(); forward(); } else no(b); });
    // Nobody gets stuck: after a while the next letter lights up.
    mineNow.at = Date.now(); mineNow.pop = () => { if (Date.now() - mineNow.at > 7000 && started()) { const b = [...box.children].find((q) => !q.disabled && q.dataset.c === w[mineNow.n]); if (b) b.classList.add('tip'); } };
  } else box.addEventListener('pointerdown', (e) => { e.preventDefault(); const b = e.target.closest('button'); if (!b || !started() || b.classList.contains('gone')) return; if (+b.dataset.o === mineNow.n) { b.classList.add('gone'); forward(); } else no(b); });
}
function sendLap(l) { relaySent = Date.now(); l.sent = l.n; net.set(`tap/${cur().key}/${me}`, packLeg(legsNow(), l.leg, l.n)); }
setInterval(() => {
  if (!lap || !st || cur().type !== 'relay' || st.phase !== 'go' || !$('lapBox')) return;
  const wait = st.t0 - net.now(); $('lapSay').textContent = wait > 0 ? `Starts in ${Math.ceil(wait / 1000)}…` : legsNow()[lap.leg].say;
  if (wait > 0) return;
  if (!lap.t0) lap.t0 = Date.now();
  if (lap.pop) lap.pop();
  const skip = $('skip');
  if (skip) {
    const hide = Date.now() - lap.t0 < RL.skipAfter * 1000; if (skip.hidden !== hide) { skip.hidden = hide; fit(); }
    const t = lap.skipping ? `Skipping in ${Math.max(1, Math.ceil((lap.skipping - Date.now()) / 1000))}…` : `Stuck? Skip it (${RL.skipCosts} s wait)`; if (skip.textContent !== t) skip.textContent = t;
    if (lap.skipping && Date.now() > lap.skipping) { reach(lap, legsNow()[lap.leg], legsNow()[lap.leg].need); return; }
  }
  if (lap.n !== (lap.sent || 0) && Date.now() - relaySent > 140) sendLap(lap);
}, 100);

/* ---------- spy: my finger on my own page ---------- */
const MAX_PIECES = 900; // about three minutes of drawing without lifting a finger
let pieces = [], lineNo = 0, waitingPts = []; // pieces = [key, line] of everything I've sent this round
function bindPad() {
  const pad = $('pad'), B = makePad(pad); let id = null, last = null, loaded = false, rubbing = false;
  pieces = []; lineNo = 0; waitingPts = [];
  // A refresh picks my own lines up again.
  const load = () => {
    if (loaded || !draws) return; loaded = true;
    Object.entries((draws[me] || {}).s || {}).sort().forEach(([k, v]) => { const r = readPiece(v); pieces.push([k, r ? r.n : 0]); if (r) lineNo = Math.max(lineNo, r.n); });
    B.load(linesOf(draws[me]));
  };
  load();
  const at = (e) => { const r = pad.getBoundingClientRect(), f = (v) => Math.max(0, Math.min(PAGE, Math.round(v * PAGE))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  const mark = (p) => { last = p; waitingPts.push(p); B.put(lineNo, p, pen.rub); };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault(); load(); if (!loaded || id !== null || pieces.length > MAX_PIECES) return;
    id = e.pointerId; try { pad.setPointerCapture(id); } catch { /* the line still works inside the page */ }
    lineNo++; pen = { line: lineNo, rub: rubbing }; mark(at(e));
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const q = at(e); if (Math.hypot(q[0] - last[0], q[1] - last[1]) >= 9) mark(q); });
  const end = (e) => { if (e.pointerId !== id) return; id = null; flush(); pen = null; };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  // Browsers can swallow a click that comes right after a line, so these work the moment a finger lands.
  const press = (id, f) => { const b = $(id); b.addEventListener('pointerdown', f); b.onclick = (e) => { if (!e.detail) f(); }; };
  const mode = (r) => {
    rubbing = r; pad.classList.toggle('rubbing', r); $('ink').classList.toggle('on', !r); $('rub').classList.toggle('on', r);
    $('ink').setAttribute('aria-pressed', !r); $('rub').setAttribute('aria-pressed', r);
  };
  press('ink', () => mode(false)); press('rub', () => mode(true));
  // Clearing the page takes two taps, so nobody loses a drawing by accident.
  const wipe = $('wipe'); let sure = 0;
  const calm = () => { clearTimeout(sure); sure = 0; wipe.textContent = 'Clear'; wipe.classList.remove('sure'); };
  press('wipe', () => {
    if (id !== null || !B.lines.length) return;
    if (!sure) { wipe.textContent = 'Sure?'; wipe.classList.add('sure'); sure = setTimeout(calm, 3000); return; }
    calm(); B.load([]); pieceNo = Math.max(pieceNo, ...pieces.map(([k]) => +k.slice(1) + 1)); pieces = []; waitingPts = []; mode(false);
    net.update(`draw/${cur().key}/${me}`, { d: '', s: null });
  });
  press('undo', () => {
    if (id !== null || !lineNo || !B.lines.length) return;
    const l = B.undo(), gone = {};
    pieces = pieces.filter(([k, n]) => { if (n === l.n) gone[`s/${k}`] = null; return n !== l.n; });
    if (Object.keys(gone).length) net.update(`draw/${cur().key}/${me}`, gone);
  });
  press('done', () => { if (!B.inked) { $('done').textContent = 'Draw first!'; return; } flush(); net.update(`draw/${cur().key}/${me}`, { d: '', done: true }); });
}
// Send the new bit of my line. It starts where the last bit ended up, so nothing is sent twice.
let pieceNo = 0;
function flush() {
  if (!waitingPts.length || !pen || cur().type !== 'spy') return;
  const lastKey = pieces.length ? +pieces[pieces.length - 1][0].slice(1) : -1; pieceNo = Math.max(pieceNo, lastKey + 1);
  const k = `c${String(pieceNo++).padStart(5, '0')}`;
  pieces.push([k, pen.line]);
  // 'd' is only there because the published database rules ask for it.
  net.update(`draw/${cur().key}/${me}`, { d: '', [`s/${k}`]: `${pen.line}${pen.rub ? 'e' : ''}:${waitingPts.map((p) => p.join(',')).join(' ')}` });
  waitingPts = [];
}
setInterval(flush, 180);

// Leaving the game (e.g., wrong name) — long-press the name in the header.
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('.me .nm') && confirmLeave()) { net.remove(`players/${me}`); dropFace(net, me); joinName = null; }
});
let leaveArmed = 0;
function confirmLeave() { if (Date.now() - leaveArmed < 2500) return true; leaveArmed = Date.now(); const n = document.querySelector('.me .nm'); if (n) { const o = n.innerHTML; n.textContent = 'Tap again to switch'; setTimeout(() => { if (n.isConnected) n.innerHTML = o; }, 2500); } return false; }

/* ---------- data (subscribed last, so everything above is ready) ---------- */
keepAwake(); watchConnection(net); noZoom();
stayFresh(() => !!st && ['tap', 'relay'].includes(cur().type) && st.phase === 'go');
// The projector is on another version for more than a moment: say so instead of playing half a game.
const old = document.createElement('div'); old.className = 'offline'; old.hidden = true; old.textContent = 'The big screen is out of date. Refresh it to keep playing.'; document.body.appendChild(old);
let oldSince = 0;
setInterval(() => { const off = !!st && st.v !== VERSION; if (!off) oldSince = 0; else oldSince = oldSince || Date.now(); old.hidden = !(off && Date.now() - oldSince > 20000); }, 1000);
function listen() {
  net.on('state', (v) => { st = v; watchKeys(); render(); });
  net.on(`players/${me}`, (v) => { myself = v; if (v) tag({ [me]: v }); if (v && v.name && v.v !== VERSION) net.set(`players/${me}/v`, VERSION); render(); });
  // Tell the big screen this phone is awake.
  const beat = () => { if (myself && myself.name && !document.hidden) net.set(`draw/here/${me}`, { d: '', t: net.now() }); };
  setInterval(beat, 8000); document.addEventListener('visibilitychange', beat);
  let beaten = false;
  net.on('players', (v) => { players = tag(v || {}); render(); if (!beaten && myself && myself.name) { beaten = true; beat(); } });
  let hadFace = false;
  watchFaces(net, () => { if (hasFace(me) !== hadFace) { hadFace = hasFace(me); if (cur().type === 'lobby') builtKey = ''; } render(); });
  net.on('points', (v) => { points = v || {}; render(); });
  if (net.live) net.on('host', (v) => { if (!v && !lobbyless) location.reload(); });
}
// The QR code carries the room's code. Without it, or when that game is over, the phone asks for the four letters.
const kept = { get: () => { try { return localStorage.getItem('gamenight-in') || ''; } catch { return ''; } }, set: (v) => { try { localStorage.setItem('gamenight-in', v); } catch { /* the address has it too */ } } };
function askCode(title, was, note) {
  lobbyless = true; builtKey = '';
  $('app').innerHTML = `<div class="pad mid"><h1>${title}</h1><form id="codeForm" class="write"><input id="codeIn" maxlength="4" placeholder="Code" aria-label="Code" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" value="${esc(was || '')}"><button id="codeGo">Join the game</button><p class="hint" id="codeMsg">${note || 'Scan the QR code on the big screen, or ask the host for the code.'}</p></form></div>`;
  const box = $('codeIn'), go = $('codeGo'), msg = $('codeMsg'); box.oninput = () => { box.value = box.value.toUpperCase().replace(/[^A-Z]/g, ''); };
  $('codeForm').onsubmit = async (e) => {
    e.preventDefault(); const c = box.value; if (!isCode(c)) { msg.textContent = 'The code has four letters.'; return; }
    go.disabled = true; let there = false;
    try { there = await joinRoom(c); } catch { msg.textContent = 'No connection. Try again.'; go.disabled = false; return; }
    if (there) enter(c); else { msg.textContent = `There’s no game called ${c}. Ask the host for the code.`; go.disabled = false; }
  };
}
// The room's code goes into the address, so a refresh or a reopened tab lands in the same game.
function enter(c) {
  kept.set(c); const u = new URL(location.href); if (net.live && u.searchParams.get('c') !== c) { u.searchParams.set('c', c); location.replace(u); return; }
  lobbyless = false; listen(); render();
}
async function begins() {
  const c = (new URLSearchParams(location.search).get('c') || '').toUpperCase(), old = kept.get();
  if (!net.live) { await joinRoom('DEMO'); enter('DEMO'); return; }
  if (!c) { if (isCode(old) && await joinRoom(old)) enter(old); else askCode('Join the game'); return; }
  if (await joinRoom(c)) enter(c); else askCode('That game is over', '', 'Got a new code? Type it here.');
}
const slow = setTimeout(() => { if (lobbyless && !$('codeForm')) $('app').innerHTML = '<div class="pad mid"><h1>Still connecting…</h1><p class="hint">Check your internet. This page keeps trying.</p></div>'; }, 6000);
// Out of Viber or Messenger first, into the real browser.
goOutside(() => begins().catch((e) => { console.error(e); askCode('Join the game', new URLSearchParams(location.search).get('c'), 'That didn’t work. Check your internet, then try again.'); }).then(() => clearTimeout(slow)));
