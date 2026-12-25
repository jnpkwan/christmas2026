// Phone screen. Everyone types a name and picks an avatar, then the phone follows the projector.
import { net } from './net.js';
import { VERSION, stayFresh, noZoom } from './fresh.js';
import { santa, flyingHat } from './santa.js';
import { makePanel } from './breakdown.js';
import { makePad, linesOf, drawingSVG, readPiece, PAGE } from './draw.js';
import { G, esc, bi, duo, buildSteps, holdLeft, NTH, elvesOf, drewIn, introLine, votedFor, ranking, themeOf, fmt, keepAwake, watchConnection } from './common.js';
import { av, tag, watchFaces, saveFace, dropFace, hasFace, shrink, initial } from './faces.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps();
const forced = new URLSearchParams(location.search).get('as'); // testing: several players in one browser
const me = forced ? 'p' + forced : (() => { try { let id = localStorage.getItem('crewgame-me'); if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); localStorage.setItem('crewgame-me', id); } return id; } catch { return 'p' + Math.random().toString(36).slice(2, 10); } })();

let st = null, myself = null, points = {}, players = {}, myAns = null, draws = null;
let joinName = null, builtKey = '', offs = [];
let taps = 0, sentTaps = 0, tapsReady = false;
let pen = null, pickedSpy = null, everyone = false; // Spy: my line in progress, who I'm about to vote for (Most Likely To uses it too), and whether I have everyone's drawings


const cur = () => (st ? steps[st.step] || steps[0] : steps[0]);
const ansKey = () => cur().key;
const drawn = () => !!(((draws || {})[me] || {}).done);

// Follow my own answer for the current question, so a refresh keeps it.
let watched = '';
function watchKeys() {
  if (!st) return;
  const s = cur(), k = s.key, w = `${st.run}|${k}|${st.at || 0}`;
  if (w === watched) { getDrawings(); return; }
  watched = w; offs.forEach((f) => f && f()); offs = [];
  myAns = null; draws = null; pickedSpy = null; pen = null; everyone = false;
  taps = 0; sentTaps = 0; tapsReady = false;
  if (['mlt', 'spy'].includes(s.type)) offs.push(net.on(`ans/${k}/${me}`, (v) => { myAns = v; render(); }));
  // A refresh mid-race keeps the count.
  if (s.type === 'tap') offs.push(net.on(`tap/${k}/${me}`, (v) => { if (!tapsReady) { tapsReady = true; taps += +v || 0; render(); if ($('tapN')) $('tapN').textContent = taps; } }));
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
  const s = cur();
  const joined = !!(myself && myself.name);
  const myPts = roundPts();
  // The big screen is still holding the result back: so do I.
  const wait = drum(); if (wait) { clearTimeout(drumT); drumT = setTimeout(render, wait + 40); }
  const posing = joined && (shot || camNote) && !playing(); // a new photo, waiting for a yes
  const key = posing ? `shot|${shot.length}|${camNote}` : !joined ? `join|${joinName || ''}|${shot.length}|${camNote}|${noCam ? 1 : ''}` : `${st && st.run}|${st && st.step}|${st && st.phase}|${st && st.at}|${(st && st.elves) || ""}|${!!myAns}|${drawn()}|${((s.type === 'mlt' && st.phase === 'open') || (s.type === 'spy' && st.phase === 'vote')) && !myAns ? (s.type === 'spy' ? artists() : roster()).map(([pid, p]) => pid + p.name).join() : ''}|${!!draws}|${myPts}|${wait ? 1 : 0}|${st && st.cut ? 1 : 0}`;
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
const early = () => !!drum() || !!(st && ['open', 'vote'].includes(st.phase) && points[ansKey()]);
// Scored? A little party, once, and only if I was here for the round.
function cheer(s, wait, myPts) {
  if (!st || !myself) return;
  const id = `${st.run}|${s.key}|${st.at}`;
  if (wait || playing()) { wasIn = id; return; }
  if (wasIn !== id) return;
  const r = s.type === 'final' && mine();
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
  return lastStand = `<b>${any ? `#${r.place}` : '#–'}</b>${tied ? '<small>tabla</small>' : ''}<i>${fmt(r.score)} pts</i><em>›</em>`;
}
function header() { return `<header class="me"><span class="nm">${av(myself)} ${esc(myself.name)}</span><button class="pts" id="myPts" aria-label="See where my points came from">${standing()}</button></header>`; }
/* ---------- where my points came from ---------- */
// Only between rounds, so it never covers a round that's being played.
const playing = () => !!(st && (['ready', 'go', 'open', 'draw', 'vote'].includes(st.phase) || drum()));
let extra = { ans: {}, meta: {}, tap: {} }, extraOffs = [];
const panel = makePanel(() => ({ steps, st, players, points, ans: extra.ans, meta: extra.meta, taps: extra.tap }), false, () => { extraOffs.forEach((f) => f && f()); extraOffs = []; });
function openPanel() {
  if (playing()) { const e = $('myPts'); if (e && !e.dataset.wait) { e.dataset.wait = 1; e.innerHTML = '<i>Human sa round</i>'; setTimeout(() => { delete e.dataset.wait; e.innerHTML = standing(); }, 1500); } return; }
  if (panel.on) return;
  extraOffs = Object.keys(extra).map((k) => net.on(k, (v) => { extra[k] = v || {}; panel.draw(); })); panel.open(me);
}
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#myPts,[data-mine]')) openPanel(); });

/* ---------- selfies ---------- */
// The phone's own camera, through a plain photo picker: that works in old Androids and inside Messenger too.
// The picker lives outside the page being redrawn, so somebody else joining can't lose my photo.
const CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 4 7.4 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.4L15 4z"/><circle cx="12" cy="12.8" r="4.3" fill="var(--hot)"/><circle cx="12" cy="12.8" r="2.3" fill="currentColor"/></svg>';
let noCam = false, camT = 0; // the camera was tried and no photo came back: now they can pick a photo from the phone instead. Nobody joins without one
let shot = '', camNote = ''; // the photo I just took, and what went wrong if it didn't work
const cam = document.createElement('input'); cam.type = 'file'; cam.accept = 'image/*'; cam.setAttribute('capture', 'user'); cam.id = 'cam'; cam.tabIndex = -1; cam.setAttribute('aria-hidden', 'true'); document.body.appendChild(cam);
// The same picker without the camera: the photo gallery.
const pick = document.createElement('input'); pick.type = 'file'; pick.accept = 'image/*'; pick.id = 'pick'; pick.tabIndex = -1; pick.style.display = 'none'; pick.setAttribute('aria-hidden', 'true'); document.body.appendChild(pick);
cam.onchange = pick.onchange = async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return; clearTimeout(camT);
  camNote = 'Giandam ang photo…'; render();
  try { shot = await shrink(f); camNote = ''; } catch { shot = ''; camNote = 'Wala mogana ang photo.'; noCam = true; }
  cam.value = pick.value = ''; render();
};
document.addEventListener('click', (e) => {
  const t = e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('[data-cam]')) { cam.click(); clearTimeout(camT); camT = setTimeout(giveUp, 5000); }
  if (t.closest('[data-pick]')) pick.click();
});
function giveUp() { if (!noCam) { noCam = true; render(); } }
cam.addEventListener('cancel', () => giveUp());
function buildPhoto() {
  $('app').innerHTML = `<div class="pad mid photo">${shot ? `<img class="shot" src="${shot}" alt="Your selfie">` : ''}<h1>${shot ? duo('Nindota sa photo!', 'Ang ganda ng kuha!') : camNote}</h1>
    <div class="pick2">${shot ? '<button class="cam" id="useShot">Gamita ni</button>' : ''}<button class="back" data-cam>${shot ? 'Usa pa' : 'Try again'}</button><button class="back" id="noShot">${myself && myself.name ? 'Cancel' : 'Balik'}</button></div></div>`;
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
const faceBtn = () => `<div class="faces"><button class="back" data-cam>${hasFace(me) ? 'Ilisi ang selfie' : 'Mag-selfie'}</button></div>`;

function buildJoin() {
  const el = $('app');
  if (joinName) {
    if (shot) { buildPhoto(); return; }
    el.innerHTML = `<div class="pad mid join"><h1>Hi ${esc(joinName)}!</h1><p class="say">${bi({ t: 'Lalabas ang mukha mo sa big screen. Smile!', b: 'Mogawas imong nawong sa big screen. Smile!' })}</p>
      <button class="cam" data-cam>${CAM}Mag-selfie</button>${camNote ? `<p class="hint">${camNote}</p>` : ''}
      <button class="back" id="jb">‹ Ilisi ang name</button>${noCam ? `<button class="back" data-pick>Pili og photo sa phone</button><p class="hint">${bi({ t: 'Kailangan ng photo para sumali. Ayaw pa rin? Buksan ang link sa Chrome o Safari.', b: 'Kinahanglan og photo para makaapil. Dili gihapon? Ablihi ang link sa Chrome o Safari.' })}</p>` : ''}</div>`;
    $('jb').onclick = () => { joinName = null; camNote = ''; render(); };
    return;
  }
  el.innerHTML = `<div class="pad mid"><p class="place">${esc(G.place.name)}</p><h1>${duo('Unsa’y ngalan nimo?', 'Ano’ng name mo?')}</h1>
    <form id="nameForm" class="write"><input id="nameIn" maxlength="24" placeholder="Imong name" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${esc(lastName())}"><button id="nameGo">Next</button><p class="hint" id="nameMsg"></p></form></div>`;
  const inp = $('nameIn'), go = $('nameGo'), msg = $('nameMsg');
  let armed = '';
  inp.oninput = () => { armed = ''; go.textContent = 'Next'; msg.textContent = ''; };
  $('nameForm').onsubmit = (e) => {
    e.preventDefault();
    const name = inp.value.trim().replace(/\s+/g, ' '); if (!name) { msg.textContent = 'I-type sa ang imong name.'; return; }
    const pid = holder(name);
    if (pid && !forced && armed === name) { try { localStorage.setItem('crewgame-me', pid); location.reload(); return; } catch { /* no storage: ask for another name below */ } }
    if (pid) { armed = name; go.textContent = `Oo, ako si ${name}`; msg.textContent = `Naa na’y ${name} sa game. Kung ikaw na, i-tap ang button para padayon ang imong points. Kung dili, dugangi og initial.`; return; }
    try { localStorage.setItem('crewgame-name', name); } catch { /* only used to fill the box in next time */ }
    inp.blur(); joinName = name; render();
  };
}
const lastName = () => { try { return localStorage.getItem('crewgame-name') || ''; } catch { return ''; } };
// Names are unique. Someone who comes back in another browser (or on another phone) picks up their old player
// and points, instead of adding a second copy of themselves.
const holder = (name) => { const n = name.toLowerCase(); return Object.keys(players).find((pid) => pid !== me && players[pid] && String(players[pid].name).toLowerCase() === n); };
function join(name) {
  // 'team' is only there because the published database rules ask for it. Everyone plays alone.
  net.set(`players/${me}`, { name, team: 'solo', av: initial(name), at: net.now(), v: VERSION });
  joinName = null;
}

const mineBtn = (r) => (r && r.score ? '<button class="how" data-mine>Tan-awa asa gikan ang akong points</button>' : '');
// A picture on the first line gets drawn big.
function waiting(big, small) { return `<div class="wait"><div class="big">${big.replace(/^(<span class="av"[^>]*>.*?<\/span>|[^\w<&]{1,9})<br>/, '<span class="em">$1</span>')}</div><p>${small || duo('Tan-aw sa big screen')}</p></div>`; }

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
  if (document.querySelector('.whack,#pad')) for (let i = 0; i < 16 && over() > 0 && cut < H * .55; i++) { cut += over() * 1.3 + 1; root.style.setProperty('--cut', `${cut}px`); }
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
  const more = $('more'); if (more) more.textContent = scroll ? ` I-scroll para makita tanan (${n}).` : '';
}
const refit = () => { room(); fitPics(); fit(); requestAnimationFrame(fit); };
if (vv) vv.addEventListener('resize', () => { refit(); if (document.querySelector('.pad.mid') && $('app').offsetHeight <= H + 2) scrollTo(0, 0); });
document.addEventListener('focusout', () => setTimeout(refit, 350)); // keyboard gone
addEventListener('resize', refit);

function build(s) {
  const el = $('app'), ph = st ? st.phase : 'show', k = ansKey();
  let body = '';
  if (!st || s.type === 'lobby') body = waiting(`${av(myself)}<br>Apil na ka, ${esc(myself.name)}!`, duo('Hapit na magsugod. Tan-aw sa big screen', 'Magsisimula na maya-maya. Tingin sa big screen')) + faceBtn();
  else if (s.type === 'menu') { const r = mine(); body = waiting('🎮<br>Next game na!', r && r.score ? `#${r.place} ka, ${fmt(r.score)} points` : undefined) + mineBtn(r); }
  else if (s.type === 'intro') body = waiting(`${s.emoji}<br>${esc(s.title)}`, bi(introLine(s, st)));
  else if (s.type === 'board') { const r = mine(); body = waiting(r ? `📊<br>#${r.place} ka!` : '📊', r ? `${fmt(r.score)} points. ${duo('Tan-awa ang ranking sa big screen', 'Tingnan ang ranking sa big screen')}` : duo('Tan-awa ang ranking sa big screen', 'Tingnan ang ranking sa big screen')) + mineBtn(r); }
  else if (drum()) body = waiting('<span class="drum">🥁</span>');
  else if (s.type === 'final') {
    const r = mine(), w = ranking(players, points)[0], tied = w ? ranking(players, points).filter((q) => q.place === 1).length - 1 : 0;
    const share = r ? ranking(players, points).filter((q) => q.place === r.place).length : 1, won = r && r.score && r.place <= 3;
    body = won && r.place > 1 ? waiting(`${['🥈', '🥉'][r.place - 2]}<br>${NTH[r.place]} place ka${share > 1 ? ', tabla' : ''}!`, `${fmt(r.score)} points. Malipayong Pasko! Maligayang Pasko! 🎄`)
      : r && r.place === 1 && r.score ? waiting('🏆<br>Ikaw ang champion!', `${fmt(r.score)} points. Malipayong Pasko! Maligayang Pasko! 🎄`)
      : waiting(w && w.score ? `${av(w.p)}<br>Daog si ${esc(w.p.name)}${tied ? ` ug ${tied} pa` : ''}!` : '🎉<br>Human na!', r ? `#${r.place} ka, ${fmt(r.score)} points. Malipayong Pasko! Maligayang Pasko! 🎄` : 'Malipayong Pasko! Maligayang Pasko! 🎄');
    body += mineBtn(r);
  } else if (s.type === 'tap') {
    const v = s.level, out = s.tie && !((st.tied || []).includes(me)), n = v.across * v.across;
    if (out) body = ph === 'done' ? waiting('⚡<br>Human na ang tiebreaker!', duo('Tan-awa sa big screen kung kinsa’y nakadaog', 'Tingnan sa big screen kung sino ang nanalo')) : waiting('⚡<br>Tiebreaker!', `${(st.tied || []).map((pid) => esc((players[pid] || {}).name || '')).filter(Boolean).join(' vs ')}. I-cheer ang imong bet!`);
    else if (ph === 'ready') body = waiting(s.tie ? `⚡<br>Tabla ka sa ${NTH[st.tp || 1]}!` : `🎅<br>Round ${s.n}: ${esc(v.name)}`, bi(v.rule)) .replace('</div><p>', `</div>${v.bare ? `<div class="which"><span>${santa(true)}<b>Hapak!</b></span><span class="no">${santa(false)}<b>Ayaw!</b></span></div>` : ''}<p>`);
    else if (ph === 'go') body = `<div class="whack"><div class="wh"><span id="tapLbl">Ready na…</span><b id="tapN">${taps}</b></div>
      <div class="holes" id="holes" style="--across:${v.across}">${Array.from({ length: n }, (_, i) => `<button class="hole" data-h="${i}" aria-label="Hole ${i + 1}"><span class="santa">${santa(true)}</span></button>`).join('')}</div>${v.bare ? '<p class="hint mid">Walay kalo? Ayaw hapaka!</p>' : ''}</div>`;
    else body = waiting(`${av(myself)}<br>${taps} ang imong score sa race!`, roundPts() && !s.tie ? `+${fmt(roundPts())} points. ${duo('Tan-awa sa big screen kung kinsa’y nakadaog', duo('Tan-awa sa big screen kung kinsa’y nakadaog', 'Tingnan sa big screen kung sino ang nanalo'))}` : duo('Tan-awa sa big screen kung kinsa’y nakadaog', 'Tingnan sa big screen kung sino ang nanalo'));
  } else if (s.type === 'mlt') {
    if (pickedSpy && !players[pickedSpy]) pickedSpy = null; // they left
    if (ph === 'open' && !myAns) body = `<div class="vote"><p class="qtext">${bi(s.prompt)}</p>
      <div class="grid names">${roster().map(([pid, p]) => `<button class="nm-btn voteme${pickedSpy === pid ? ' on' : ''}" data-p="${esc(pid)}"><i>${av(p)}</i><span style="--len:${Math.max(...p.name.split(/\s+/).map((w) => w.length))}">${esc(p.name)}</span></button>`).join('')}</div>
      <button class="cast" id="cast"${pickedSpy ? '' : ' disabled'}>${castLabel()}</button></div>`;
    else if (ph === 'open') body = waiting(`${av(players[myAns.c])}<br>Giboto nimo si ${esc(votedFor(myAns, players))}`);
    else { const p = (points[s.key] || {})[me]; body = waiting(p ? `🎉<br>+${p}<br><small>Pareho mo sa kadaghanan!</small>` : myAns ? '😅<br>Dili karon!' : '🗳️<br>Wala ka moboto', duo('Tan-awa ang resulta sa big screen', 'Tingnan ang resulta sa big screen')); }
  } else if (s.type === 'spy') {
    const elves = elvesOf(st), two = elves.length === 2, spy = elves.includes(me), w = G.spy.words[st.pair] || ['?', '?'], word = w[(spy ? 1 : 0) ^ (st.flip ? 1 : 0)];
    // Both roles look alike, so a glance from the next seat gives nothing away.
    const role = spy ? '🧝 IKAW ang IMPOSTOR' : '🎨 DILI ikaw ang impostor';
    const tip = two ? (spy ? { t: 'May isa ka pang kasamang impostor. Huwag pahuli!', b: 'Naa kay usa ka kauban nga impostor. Ayaw padakop!' } : { t: 'Dalawa ang iba ang word. Hanapin sila!', b: 'Duha ang lahi og word. Pangitaa sila!' }) : spy ? { t: 'Iba ang word ng lahat. Makibagay, huwag pahuli!', b: 'Lahi ang word sa tanan. Ayaw padakop!' } : { t: 'May isang iba ang word. Hanapin siya!', b: 'Naay usa nga lahi og word. Pangitaa siya!' };
    if (ph === 'draw' && !drawn()) body = `<div class="sketch"><div class="word"><em>${role}</em><b>${esc(word)}</b>
        <small>${bi(tip)}</small></div>
      <div class="card" id="pad"></div>
      <div class="tools"><span class="modes"><button id="ink" class="on" aria-pressed="true">Draw</button><button id="rub" aria-pressed="false">Erase</button></span><button id="undo">Undo</button><button id="wipe">Clear</button></div>
      <button id="done" class="cast">Human na</button></div>`;
    else if (ph === 'draw') body = waiting('🎨<br>Nice!');
    else if (ph === 'vote' && !myAns) {
      const list = artists().filter(([pid]) => pid !== me);
      body = `<div class="vote elf"><p class="qtext">${two ? duo('Kinsa’y usa sa mga impostor?', 'Sino ang isa sa mga impostor?') : duo('Kinsa ang impostor?', 'Sino ang impostor?')}</p><p class="hint">${spy ? 'Ikaw man! Lain ang iboto.' : `Imong word: “${esc(word)}”.`}<b id="more"></b></p>
        <div class="grid all">${list.map(([pid, p]) => `<button class="pic${pickedSpy === pid ? ' on' : ''}" data-p="${esc(pid)}"><span class="card" data-d="${esc(pid)}"></span><span class="who">${av(p)} ${esc(p.name)}</span></button>`).join('')}</div>
        <button class="cast" id="cast"${pickedSpy ? '' : ' disabled'}>${castLabel()}</button></div>`;
    } else if (ph === 'vote') body = waiting(`${av(players[myAns.c])}<br>Giboto nimo si ${esc((players[myAns.c] || {}).name || '')}`, duo('Hapit na mabuking ang impostor', 'Malapit nang mabuking ang impostor'));
    else {
      const p = (points[k] || {})[me], sp = players[st.spy] || {};
      body = spy ? waiting(p ? `😎<br>+${fmt(p)}<br><small>Nakalusot ka!</small>` : '🚨<br>Dakop ka!', duo('Tan-awa ang mga boto sa big screen', 'Tingnan ang mga boto sa big screen'))
        : waiting(p ? `🎯<br>+${fmt(p)}<br><small>Nadakpan nimo ang impostor!</small>` : myAns ? '😅<br>Dili siya ang impostor!' : '🗳️<br>Wala ka moboto', two ? `Sila ang impostor: ${elves.map((e) => `${av(players[e] || {})} ${esc((players[e] || {}).name || '')}`).join(' ug ')}` : `Si ${av(sp)} ${esc(sp.name || '')} ang impostor`);
    }
  }
  el.innerHTML = header() + `<main class="body">${body}</main>`;
  refit(); shown = $('myPts') ? standing() : '';
  if ($('holes')) bindWhack($('holes'));
  if ($('pad')) bindPad();
  fillPics();
  el.querySelectorAll('.pic,.voteme').forEach((b) => (b.onclick = () => {
    pickedSpy = b.dataset.p; el.querySelectorAll('.pic,.voteme').forEach((q) => q.classList.toggle('on', q === b));
    $('cast').disabled = false; $('cast').textContent = castLabel();
  }));
  if ($('cast')) $('cast').onclick = () => { if (pickedSpy && players[pickedSpy]) answer(pickedSpy, players[pickedSpy].name); };
}
const castLabel = () => (pickedSpy && players[pickedSpy] ? `Iboto si ${players[pickedSpy].name}` : cur().type === 'mlt' ? 'Tap og ngalan' : 'Tap og drawing');
// Everyone who has joined, A to Z.
const artists = () => drewIn(roster(), draws, elvesOf(st)); // whose drawings are up for the vote
const roster = () => Object.entries(players).filter(([, p]) => p && p.name).sort((a, b) => a[1].name.localeCompare(b[1].name));
const mine = () => ranking(players, points).find((r) => r.pid === me);
function answer(c, n) {
  if (!st || myAns) return;
  myAns = Object.assign({ c, t: net.now() }, n ? { n } : {}); render();
  net.set(`ans/${ansKey()}/${me}`, myAns);
}

let shown = '';
function live() {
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
  ups = {}; rest = {}; left = {}; stunned = 0;
  fakeNo = fakeTimes().filter((t) => net.now() > t + 400).length;
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const h = e.target.closest('.hole'), now = net.now();
    if (!h || !racing(now) || now < stunned) return;
    const m = ups[h.dataset.h];
    if (m) {
      if (m.flip) m.hat = now < m.flip + GRACE_MS;
      const was = taps; taps = Math.max(0, taps + (m.hat ? 1 : -G.tapRace.penalty)); $('tapN').textContent = taps; delete ups[h.dataset.h]; left[h.dataset.h] = now; rest[h.dataset.h] = now + 160;
      h.classList.remove('up', 'fake'); const c = m.hat ? 'hit' : 'bad'; h.classList.add(c); setTimeout(() => h.classList.remove(c), m.hat ? 180 : 420);
      if (!m.hat && was) $('tapN').animate([{ color: '#FF9C8A', transform: 'scale(1.4)' }, { transform: 'none' }], 400);
      popSantas(box, now, +h.dataset.h);
    } else if (now - (left[h.dataset.h] || 0) > LATE_MS) { stunned = now + STUN_MS; missed(h); }
  });
}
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
  $('tapLbl').textContent = toGo > 0 ? `${Math.ceil(toGo / 1000)}…` : on ? `${Math.ceil((st.t0 + st.limit - now) / 1000)}s` : 'Time!';
  if (on) popSantas(box, now); else { ups = {}; [...box.children].forEach((c) => c.classList.remove('up', 'fake')); }
}, 80);
setInterval(() => {
  if (!st || cur().type !== 'tap' || st.phase !== 'go' || !tapsReady || taps === sentTaps) return;
  sentTaps = taps; net.set(`tap/${cur().key}/${me}`, taps);
}, 250);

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
    if (!sure) { wipe.textContent = 'Sure ka?'; wipe.classList.add('sure'); sure = setTimeout(calm, 3000); return; }
    calm(); B.load([]); pieceNo = Math.max(pieceNo, ...pieces.map(([k]) => +k.slice(1) + 1)); pieces = []; waitingPts = []; mode(false);
    net.update(`draw/${cur().key}/${me}`, { d: '', s: null });
  });
  press('undo', () => {
    if (id !== null || !lineNo || !B.lines.length) return;
    const l = B.undo(), gone = {};
    pieces = pieces.filter(([k, n]) => { if (n === l.n) gone[`s/${k}`] = null; return n !== l.n; });
    if (Object.keys(gone).length) net.update(`draw/${cur().key}/${me}`, gone);
  });
  press('done', () => { if (!B.inked) { $('done').textContent = 'Drawing sa!'; return; } flush(); net.update(`draw/${cur().key}/${me}`, { d: '', done: true }); });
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
function confirmLeave() { if (Date.now() - leaveArmed < 2500) return true; leaveArmed = Date.now(); const n = document.querySelector('.me .nm'); if (n) { const o = n.innerHTML; n.textContent = 'I-tap usab para mohawa'; setTimeout(() => { if (n.isConnected) n.innerHTML = o; }, 2500); } return false; }

/* ---------- data (subscribed last, so everything above is ready) ---------- */
keepAwake(); watchConnection(net); noZoom();
stayFresh(() => !!st && cur().type === 'tap' && st.phase === 'go');
// The projector is on another version for more than a moment: say so instead of playing half a game.
const old = document.createElement('div'); old.className = 'offline'; old.hidden = true; old.textContent = 'Karaan na ang big screen. I-refresh para makadula.'; document.body.appendChild(old);
let oldSince = 0;
setInterval(() => { const off = !!st && st.v !== VERSION; if (!off) oldSince = 0; else oldSince = oldSince || Date.now(); old.hidden = !(off && Date.now() - oldSince > 20000); }, 1000);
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
render();
