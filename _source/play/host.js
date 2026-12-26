// The big screen. The host's is the referee: it moves the game along and writes the scores.
// It runs on a computer (projector and controls in one) or on a phone. host.html?tv=CODE is a second big screen for a
// projector: it shows the same game, and never moves it or writes to it.
import QRCode from 'qrcode';
import { net, isCode, roomCode, joinRoom, linkTo } from './net.js';
import { openRoom, stayOpen } from './room.js';
import { VERSION, stayFresh, noZoom } from './fresh.js';
import { goOutside } from './outside.js';
import { makeWelcome } from './welcome.js';
import { makeArena, makeFx, snow, flyFrom, countUp, slam, letters, calm } from './motion.js';
import { santa, flyingHat } from './santa.js';
import { sfx } from './sound.js';
import { linesOf, drawingSVG } from './draw.js';
import { PICS, newList, lookFor, timeFor, beginList, judge, listPoints, cardsHTML } from './list.js';
import { makePanel } from './breakdown.js';
import { G, NAMES, SUSPENSE, holdLeft, esc, buildSteps, gamesOf, elvesOf, drewIn, ranking, openTie, NTH, themeOf, teamOf, legDone, packLeg, fmt, catGroups, voteGroups, votedFor, keepAwake, watchConnection } from './common.js';
import { av, tag, watchFaces, hasFace, dropFace } from './faces.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps(), games = gamesOf(steps);
const MENU = steps.findIndex((s) => s.type === 'menu'), FINAL = steps.length - 1, TIE = FINAL - 1;
const asked = new URLSearchParams(location.search), tv = asked.has('tv');
const showOnly = { set: net.set, remove: net.remove, update: net.update };
if (tv) { Object.keys(showOnly).forEach((k) => { net[k] = () => Promise.resolve(); }); document.body.classList.add('tv'); }
// A phone, either way up. The same test as the small layout in host.html.
const small = matchMedia('(max-width:700px),(max-height:480px)');
const CLICK = small.matches ? 'Tap' : 'Click';
const demo = !net.live || /[?&]demo\b/.test(location.search);

let st = null, players = {}, points = {}, ans = {}, taps = {}, draws = {}, catfix = {}, meta = {}, hush = {}; // hush = the list everyone has to remember. Phones don't get it until time is up
let relay = null; // Reindeer Relay: { order: { team: [player per leg] }, words, now: { team: { leg, pid, at, done, place } } }
let picked = new Set(); // answer groups the host has selected to merge
let crowdKey = '', builtKey = '', user = null, bots = false, chipSig = '', menuSig = '';


const fx = makeFx($('fx')), arena = makeArena((x, y) => { fx.burst(x, y); sfx.play('pop'); });
const snowHard = snow($('snow'));
let showLive = G.showLive !== false, came = {}; // came = where the floating things were when the screen changed

let drawKey = '', drawOff = null; // Spy: the round whose drawings are being followed
let raf = 0;
// Things that happen a moment later on this screen. Moving on cancels them.
let waits = []; const later = (ms, f) => waits.push(setTimeout(f, ms));
let seen = null, lastSec = -1, podium = 0; // seen = what was on screen before; podium = the finale is playing: 1 before the winner is out, 2 after
let shout = { text: '', until: 0, last: 0 }, leader = '', guests = null, hello = { text: '', until: 0 }, boardBefore = null;
const mid = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
// What the host has opened on top of the screen (one drawing, or one player's points), so a projector shows it too.
let spot = null;
const setSpot = (v) => { if (tv || JSON.stringify(v) === JSON.stringify(spot)) return; spot = v; if (v) net.set('spot', v); else net.remove('spot'); };
function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }

const cur = () => steps[(st && st.step) || 0] || steps[0];
const joined = () => Object.entries(players).filter(([, p]) => p && p.name).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
const ansKey = () => cur().key;

// After the projector reloads, nothing moves or scores until everything has arrived.
const arrived = new Set(), ready = () => arrived.size >= 9;

/* ---------- moving the game along ---------- */
const played = (k) => [points[k], ans[k], taps[k]].some((o) => o && Object.keys(o).length) || !!(meta[k] && meta[k].done);
const wipe = (k) => { if (k === 'list') { net.remove('hush'); Object.keys(ans).filter((q) => /^list-/.test(q)).forEach((q) => net.remove(`ans/${q}`)); } return ['points', 'ans', 'tap', 'draw', 'catfix', 'catres', 'meta'].forEach((p) => net.remove(`${p}/${k}`)); };
// fresh = play it (again) from the top. Otherwise a round that was already played opens on its results.
function open(i, fresh) {
  if (!ready()) return;
  // Tied for the top three: one more race decides it, unless the host lets them share the place.
  if (i === TIE) i = FINAL;
  if (i === FINAL) { const t = openTie(players, points, (meta.tie || {}).ok); if (t) return startTie(t); }
  const s = steps[i], k = s.key, now = net.now();
  const base = { step: i, v: VERSION, run: (st && st.run) || newRun(), phase: 'show', t0: now, limit: 0, at: now };
  if (['tap', 'mlt', 'cat', 'spy', 'relay', 'list'].includes(s.type)) {
    if (!fresh && played(k)) return net.set('state', Object.assign(base, { phase: ['tap', 'relay', 'list'].includes(s.type) ? 'done' : 'reveal' }, meta[k] || {}));
    wipe(k); wipe('tie'); // new points: old tiebreakers don't count any more
  }
  if (s.type === 'list') return startList(base);
  let m = null;
  if (s.type === 'relay') { net.remove('relay'); Object.assign(base, { phase: 'teams' }); }
  if (s.type === 'tap') Object.assign(base, { phase: 'ready' });
  if (s.type === 'mlt') Object.assign(base, { phase: 'open', limit: G.mostLikely.seconds * 1000 });
  if (s.type === 'cat') { m = { letter: s.letter }; Object.assign(base, { phase: 'open', limit: G.categories.seconds * 1000 }); }
  if (s.type === 'spy') { m = pickSpy(k); Object.assign(base, { phase: 'draw', limit: G.spy.drawSeconds * 1000 }); }
  if (m) net.set(`meta/${k}`, m);
  return net.set('state', Object.assign(base, m || {}));
}
/* ---------- Checking It Twice ---------- */
const LEAD = 3400; // eyes up: 3, 2, 1
function startList(base) {
  const pids = joined().map(([pid]) => pid), ls = Object.assign(beginList(pids), { len: G.list.start });
  net.set('meta/list', { who: Object.fromEntries(pids.map((p) => [p, 1])) });
  return showList(base, ls);
}
function showList(base, ls) {
  const now = net.now();
  net.set('hush', { n: ls.n, seq: newList(ls.len) });
  return net.set('state', Object.assign({}, base, { phase: 'look', at: now, t0: now + LEAD, limit: 0, look: lookFor(ls.len, G.list), ls }));
}
function askList() { net.update('state', { phase: 'open', t0: net.now(), limit: timeFor(st.ls.len, G.list) }); }
const turn = () => ans[`list-${st.ls.n}`] || {};
function checkList() {
  if (st.phase !== 'open') return;
  if (!hush || hush.n !== st.ls.n || !hush.seq) return nextList(true); // the list got lost: deal a new one, nobody's out
  const last = st.t0 + st.limit + 600, sent = Object.fromEntries(Object.entries(turn()).filter(([, v]) => v && v.c && v.t <= last).map(([p, v]) => [p, v.c]));
  const ls = judge(st.ls, hush.seq, sent, joined().map(([pid]) => pid), G.list), pts = listPoints(ls, G.list), end = net.now() + 250;
  net.set('points/list', Object.keys(pts).length ? pts : null); net.update('meta/list', ls.over ? { ls, done: true } : { ls });
  st = Object.assign({}, st, { phase: 'check', end, ls }); return net.update('state', { phase: 'check', end, limit: 0, ls });
}
function nextList(again) {
  const ls = st.ls, { step, v, run } = st;
  if (ls.over) return net.update('state', { phase: 'done' });
  return showList({ step, v, run }, { n: ls.n + 1, len: again || ls.all ? ls.len : ls.len + 1, in: ls.in, start: ls.start, miss: ls.miss || 0, got: ls.got || {} });
}
function tickList(now) {
  if (st.phase === 'look' && now > st.t0 + st.look) return askList();
  if (st.phase === 'open') { const t = turn(), inn = (st.ls.in || []).filter((p) => players[p]); if (now > st.t0 + st.limit + 1200 || inn.every((p) => t[p] && t[p].c)) return checkList(); }
  // The winner gets a screen of their own.
  if (st.phase === 'check' && st.ls.over && now > st.end + SUSPENSE.list + 3200) nextList();
}
const listPill = (pid, cls) => { const p = players[pid]; return p ? `<span class="lp ${cls}" data-p="${esc(pid)}"><i>${av(p)}</i>${esc(p.name)}<b>✓</b></span>` : ''; };
const listNames = (L) => { const n = L.filter((p) => players[p]).map((p) => esc(players[p].name)); return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0] || ''; };
// A big crowd's names get smaller until they all fit above the controls. A phone scrolls instead.
// They're measured with everyone's ✓ showing, so nothing moves down when the last answer comes in.
function fitCrowd() {
  const box = document.querySelector('.lps'); if (!box) return;
  const stage = $('stage'), room = stage.getBoundingClientRect().bottom - parseFloat(getComputedStyle(stage).paddingBottom) / 2;
  box.style.setProperty('--fit', 1); if (small.matches) return; box.classList.add('sizing');
  for (let k = 1; k > .4 && box.getBoundingClientRect().bottom > room; k *= .95) box.style.setProperty('--fit', k.toFixed(3));
  box.classList.remove('sizing');
}
addEventListener('resize', fitCrowd);
function buildList(el, s, ph, hold) {
  const ls = st.ls || {}, inn = ls.in || [], head = (x) => `<p class="eyebrow"><b>${NAMES.list}</b> ${x}</p>`, pics = `${ls.len} pictures`;
  const crowd = (L) => `<div class="lps">${L.map((p) => listPill(p, 'in')).join('')}${joined().filter(([p]) => !L.includes(p)).map(([p]) => listPill(p, 'gone')).join('')}</div>`;
  const deal = () => sfx.play('pop');
  if (ph === 'look') {
    const seq = hush && hush.n === ls.n ? hush.seq : '', wait = st.t0 - net.now();
    el.innerHTML = `<div class="q live lst look">${head(ls.n > 1 ? `${inn.length} still in` : 'Eyes on this screen')}<h1 class="prompt">${pics}. Memorize them!</h1><div class="lbox" id="lbox"></div><div class="drain" id="drain"><i></i></div></div>`;
    const box = $('lbox'), show = () => {
      box.innerHTML = cardsHTML(seq, true); [...box.querySelectorAll('.pc')].forEach((e, i) => later(i * 70, () => { e.classList.add('in'); deal(); }));
      const d = $('drain'), left = Math.max(300, st.t0 + st.look - net.now()); d.classList.add('on'); d.firstChild.style.transitionDuration = `${left}ms`; requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('go')));
    };
    if (wait > 300) { [3, 2, 1].forEach((n) => { const at = wait - n * 1000; if (at > -400) later(Math.max(0, at), () => { box.innerHTML = `<b class="cnt">${n}</b>`; sfx.play('beep'); }); }); later(wait, () => { sfx.play('go'); show(); }); } else show();
  } else if (ph === 'open') {
    el.innerHTML = `<div class="q live lst"><p class="eyebrow"><b>${NAMES.list}</b> <span class="tally"><b id="inCount">0</b> of ${inn.length} sent</span></p><h1 class="prompt">Now tap them in order!</h1><div class="lbox">${cardsHTML('x'.repeat(ls.len), false)}</div>${crowd(inn)}</div>`;
    el.querySelectorAll('.pc').forEach((e) => e.classList.add('in'));
  } else if (ph === 'check') {
    const n = (ls.out || []).length, win = ls.win || [];
    const say = ls.over && !win.length ? 'Nobody’s left!' : ls.over ? (win.length > 1 ? `${win.length > 4 ? `${win.length} players` : listNames(win)} share the win!` : `${listNames(win)} is the last one standing!`)
      : ls.all ? 'Nobody got it!' : !n ? 'Everybody got it!' : n > 3 ? `${n} players are out!` : `${listNames(ls.out)} ${n === 1 ? 'is' : 'are'} out!`;
    const sub = ls.over ? '' : ls.all ? `Everyone stays in. New list, still ${pics}.` : `${inn.length} still in. Next list: ${ls.len + 1} pictures.`;
    el.innerHTML = `<div class="q live lst">${head(`List ${ls.n}`)}<h1 class="prompt" id="lsay">${hold ? 'Let’s check it…' : say}</h1><div class="lbox">${cardsHTML(ls.seq || '', !hold)}</div><p class="lede" id="lsub">${hold ? '&nbsp;' : sub || '&nbsp;'}</p>${crowd(ls.was || [])}</div>`;
    const cards = [...el.querySelectorAll('.pc')], pill = (p) => el.querySelector(`.lp[data-p="${CSS.escape(p)}"]`); cards.forEach((e) => e.classList.add('in'));
    const settle = (fall) => {
      (ls.was || []).forEach((p) => { const e = pill(p); if (e && (ls.res || {})[p]) e.classList.add('sent'); });
      (ls.out || []).forEach((p, i) => { const e = pill(p); if (!e) return; const end = () => { e.className = 'lp gone'; }; if (!fall || calm) return end(); later(250 + i * 90, () => { e.classList.add('fall'); const a = e.animate([{ transform: 'none' }, { transform: 'translateY(-26px) rotate(-7deg)', offset: .25 }, { transform: 'translateY(70vh) rotate(38deg)' }], { duration: 950, easing: 'cubic-bezier(.45,.05,.8,.6)' }); a.onfinish = () => { e.classList.remove('fall'); end(); }; }); });
    };
    if (!hold) return settle(false);
    const each = (hold - 550) / Math.max(1, cards.length); cards.forEach((e, i) => later(200 + i * each, () => { e.classList.add('up'); sfx.play('pop'); }));
    later(hold, () => {
      const h = $('lsay'); h.innerHTML = say; $('lsub').innerHTML = sub || '&nbsp;'; if (!calm) h.animate([{ transform: 'scale(1.25)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      settle(true); sfx.play(ls.over && win.length ? 'hit' : ls.all ? 'time' : n ? 'caught' : 'sparkle');
      win.concat(!ls.over && !ls.all && !n ? inn.slice(0, 8) : []).slice(0, 8).forEach((p, i) => later(120 + i * 90, () => boom(`.lp[data-p="${CSS.escape(p)}"]`, 26, 1.1)));
    });
  } else {
    const win = (ls.win || []).filter((p) => players[p]), got = ls.got || {}, rows = joined().filter(([p]) => got[p]).sort((a, b) => got[b[0]] - got[a[0]] || (win.includes(b[0]) ? 1 : 0) - (win.includes(a[0]) ? 1 : 0)).slice(0, 5)
      .map(([pid, p]) => ({ pid, v: got[pid], label: `${av(p)} ${esc(p.name)}`, valText: `${got[pid]} list${got[pid] === 1 ? '' : 's'}`, color: win.includes(pid) ? 'var(--barfill)' : 'var(--dim)' }));
    el.innerHTML = `<div class="lwin"><div class="lw"><div class="big-emoji">${win.length > 1 ? '🏆' : win.length ? av(players[win[0]]) : '📜'}</div></div><div>${head('Final list')}<h1>${win.length > 1 ? `${win.length > 3 ? `${win.length} players` : listNames(win)} share the win!` : win.length ? `${listNames(win)} is the last one standing!` : 'Nobody made it!'}</h1>
      <p class="stamp">${win.length ? `+${fmt(G.list.lastPoints)}${win.length > 1 ? ' each' : ''}` : 'So close!'}</p><div class="bars" id="bars">${rows.length ? barsHTML(rows, rows[0].v) : ''}</div></div></div>`;
    race(); if (seen && win.length) { sfx.play('fanfare'); [400, 1100, 1800].forEach((w) => later(w, () => boom('.lw', 80, 2))); }
  }
}
function liveList() {
  if (st.phase !== 'open') return;
  const t = turn(); let n = 0;
  document.querySelectorAll('.lp').forEach((e) => { const on = !!(t[e.dataset.p] && t[e.dataset.p].c); if (on && e.classList.contains('in')) n++; if (on && !e.classList.contains('sent')) { e.classList.add('sent'); if (!calm) e.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.34,1.56,.64,1)' }); } });
  const c = $('inCount'); if (c && c.textContent !== String(n)) c.textContent = n;
}
function startTie(t) {
  net.remove('tap/tie'); net.remove('draw/tie');
  return net.set('state', { step: TIE, v: VERSION, run: (st && st.run) || newRun(), phase: 'ready', t0: net.now(), limit: 0, at: net.now(), tied: t.pids, tp: t.place });
}
function shareTie() {
  const m = Object.assign({}, meta.tie, { ok: Object.assign({}, (meta.tie || {}).ok, { [`p${st.tp || 1}`]: 1 }) });
  meta = Object.assign({}, meta, { tie: m }); net.set('meta/tie', m); return open(FINAL);
}
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
// A new spy and a new pair of words each round, until they run out.
function pickSpy(k) {
  const past = Object.entries(meta).filter(([q, v]) => q !== k && v && v.spy).map(([, v]) => v);
  const all = around().map(([pid]) => pid), left = all.filter((pid) => !past.some((v) => elvesOf(v).includes(pid)));
  const ws = G.spy.words.map((_, i) => i), wl = ws.filter((i) => !past.some((v) => v.pair === i));
  const spy = pickOne(left.length ? left : all) || null;
  return { spy, who: (players[spy] || {}).name || null, /* still known if they leave */ pair: pickOne(wl.length ? wl : ws), flip: Math.random() < .5 ? 1 : 0 };
}
const words = () => { const w = G.spy.words[st.pair] || ['?', '?']; return st.flip ? { all: w[1], spy: w[0] } : { all: w[0], spy: w[1] }; };
const newRun = () => 'r' + Date.now().toString(36);

// Undercover Elf moves on by itself when everyone's done, so a Next meant for the old screen can land on the new one
// and skip the vote. Next does nothing for a moment after each change, and cutting people off takes a second press.
// The same goes for a race that's still on, a round people are still answering, and a result that has only just come up.
let shownAt = 0; // when the phase on screen last changed by itself or with Next
let nextAsk = null; // { id, at, text } = the question on the Next button
const askedNext = () => (nextAsk && nextAsk.id === `${st.at}|${st.phase}` && Date.now() - nextAsk.at < 5000 ? nextAsk : null);
function tooSoon(s, ph, now) {
  if (now - (st.at || 0) < 700 && s.type !== 'final') return true; // a double press only counts once
  if (['reveal', 'done'].includes(ph)) return holdLeft(s, st, now) > 0 || performance.now() - shownAt < 1200;
  if (ph === 'go') { if (now < st.t0 || (s.type === 'tap' && now > st.t0 + st.limit)) return true; return askFirst(ph, 'Race still on. End it now?'); }
  if (['mlt', 'cat'].includes(s.type) && ph === 'open') { if (now - st.t0 < 1500) return true; const n = waitingOn('vote'); return n > 0 && askFirst(ph, `${n} still ${s.type === 'cat' ? 'answering' : 'voting'}. Show the result?`); }
  if (s.type === 'list' && ph === 'open') { if (now - st.t0 < 1500) return true; const t = turn(), n = (st.ls.in || []).filter((p) => players[p] && !(t[p] && t[p].c)).length; return n > 0 && askFirst(ph, `${n} still tapping. Stop them?`); }
  if (s.type !== 'spy' || !['draw', 'vote'].includes(ph)) return false;
  const zoom = document.querySelector('.zoom'); if (zoom) { zoom.remove(); setSpot(null); return true; }
  if (now - st.t0 < 3000) return true;
  const left = waitingOn(ph);
  if (left <= 0) return false;
  return askFirst(ph, ph === 'draw' ? `${left} still drawing. Stop them?` : `${left} still voting. Unmask now?`);
}
// The first press puts the question on the button, the second one means it.
function askFirst(ph, text) {
  const a = askedNext(); if (a) return Date.now() - a.at < 500;
  nextAsk = { id: `${st.at}|${ph}`, at: Date.now(), text };
  nextLabel(); setTimeout(nextLabel, 5050); return true;
}
function nextLabel() { const a = st && askedNext(), t = a ? a.text : 'Next ›', b = $('next'); if (b.textContent !== t) { b.textContent = t; b.classList.toggle('ask', !!a); } }
function next() {
  if (tv || !ready()) return;
  if (!st) return open(0);
  const s = cur(), ph = st.phase, now = net.now();
  if (tooSoon(s, ph, now)) return;
  if (s.type === 'tap' && ph === 'ready') return net.update('state', { phase: 'go', t0: now + 3500, limit: (s.tie ? G.tapRace.tieSeconds : G.tapRace.seconds) * 1000 });
  if (s.type === 'tap' && ph === 'go') return finishTap();
  if (s.type === 'relay' && ph === 'teams') return startRelay();
  if (s.type === 'relay' && ph === 'go') return finishRelay();
  if (s.type === 'mlt' && ph === 'open') return reveal();
  if (s.type === 'cat' && ph === 'open') return revealCat();
  if (s.type === 'spy' && ph === 'draw') return startVote();
  if (s.type === 'spy' && ph === 'vote') return reveal();
  if (s.type === 'list' && ph === 'look') return now > st.t0 + 400 ? askList() : null;
  if (s.type === 'list' && ph === 'open') return checkList();
  if (s.type === 'list' && ph === 'check') return holdLeft(s, st, now) ? null : nextList();
  // The finale: Next skips ahead to the winner. After that it goes to everyone's scores.
  if (s.type === 'final' && podium) return podium === 1 ? net.update('state', { cut: true }) : net.update('state', { all: true });
  if (s.type === 'menu') { const g = games.find((x) => progress(x) < x.rounds.length); return g ? startGame(g) : open(FINAL); }
  if (s.type === 'board') return open(MENU); // a game is over: back to the picker
  if (st.step + 1 < steps.length) return open(st.step + 1);
}
function back() {
  if (tv || !st) return;
  if (!st.step) return small.matches ? null : greet();
  const s = cur();
  open(s.type === 'menu' ? 0 : s.type === 'intro' || s.type === 'final' || s.tie || s.key === 'b-now' ? MENU : st.step - 1);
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
  if (tv || !st || cur().type === 'menu') return;
  const s = cur(), g = s.type !== 'board' && s.type !== 'intro' && games.find((x) => x.id === s.game);
  const cutShort = ['teams', 'ready', 'go', 'open', 'draw', 'vote', 'look'].includes(st.phase) || (st.phase === 'check' && !st.ls.over);
  const n = g ? progress(g) - (cutShort && played(s.key) ? 1 : 0) : 0;
  if (cutShort && !s.tie) wipe(s.key);
  open(n > 0 ? steps.findIndex((x) => x.type === 'board' && x.game === g.id) : MENU);
}
let armedGame = '';
function pickGame(id) {
  if (tv) return;
  const g = games.find((x) => x.id === id); if (!g || cur().type !== 'menu') return;
  if (progress(g) >= g.rounds.length && armedGame !== id) { armedGame = id; drawMenu(); setTimeout(() => { if (armedGame === id) { armedGame = ''; drawMenu(); } }, 4000); return; }
  armedGame = ''; startGame(g);
}
function drawMenu() {
  const box = $('picker'); if (!box) return;
  box.innerHTML = games.map((g, i) => {
    const n = progress(g), all = g.rounds.length, done = n >= all;
    const tag = armedGame === g.id ? 'Tap again to replay and clear its scores' : done ? '✓ Played' : n ? `${n} of ${all} played. Carry on` : `${g.id === 'list' ? 'Last one standing' : `${all} round${all === 1 ? '' : 's'}`}`;
    return `<button class="game t-${g.id}${done ? ' done' : ''}${armedGame === g.id ? ' armed' : ''}" data-game="${g.id}" type="button"><span class="ge">${g.emoji}</span><span><b>${esc(g.title)}</b><small>${tag}</small></span></button>`;
  }).join('');
}


function startVote() { net.update('state', { phase: 'vote', t0: net.now(), limit: G.spy.voteSeconds * 1000 }); }
// Answers that count: from people still in the game, sent before time was up. One that was sent in time but
// arrives late (slow Wi-Fi) still counts; one sent after the reveal doesn't.
function good(k) {
  const end = st && k === ansKey() && st.phase === 'reveal' ? st.end : 0, o = {};
  Object.entries(ans[k] || {}).forEach(([pid, v]) => { if (players[pid] && v && v.c && !(end && v.t > end)) o[pid] = v; });
  return o;
}
let scored = '';
function rescore() {
  const s = cur(); if (!ready() || !st || st.phase !== 'reveal' || !['cat', 'mlt', 'spy'].includes(s.type)) return;
  const sig = st.at + JSON.stringify(good(s.key)); if (sig === scored) return;
  const again = scored.startsWith(String(st.at)); scored = sig; if (!again) return;
  if (tv) { if (s.type === 'spy') builtKey = ''; return; } // the projector only redraws; the host's screen keeps the score
  if (s.type === 'cat') scoreCat(); else if (s.type === 'mlt') scoreVotes(); else { scoreSpy(); const got = verdict(); if (got !== st.got) { net.update(`meta/${s.key}`, { got }); net.update('state', { got }); } builtKey = ''; }
}
// A reveal remembers when it happened, so opening the round again later shows the same answers.
function showAnswers(score) {
  const k = cur().key, end = net.now() + 250; st = Object.assign({}, st, { phase: 'reveal', end }); scored = st.at + JSON.stringify(good(k));
  score(); const more = cur().type === 'spy' ? { end, got: verdict() } : { end }; net.update(`meta/${k}`, more); return net.update('state', { phase: 'reveal', ...more });
}
function tally(a) { const t = {}; Object.entries(a || {}).forEach(([pid, v]) => { if (v && v.c && v.c !== pid) t[v.c] = (t[v.c] || 0) + 1; }); return t; }
// Caught = the elf has more votes than anyone else, or is in the top two when there are two elves.
// A tie for the last of those places lets the elf slip away.
function spyCaught(t, elf) { const mine = t[elf] || 0; return mine > 0 && Object.values(t).filter((v) => v >= mine).length <= elvesOf(st).length; }

// How the round ended, decided once here and sent along with the reveal, so the elf's phone always says the same as this screen.
function verdict() { const t = tally(good(cur().key)), elves = elvesOf(st); return !Object.keys(t).length ? 'none' : elves.length && elves.every((e) => spyCaught(t, e)) ? 'caught' : 'away'; }
const STAMP = { none: 'Nobody voted!', caught: 'Caught!', away: 'Got away!' };
function reveal() { picked = new Set(); return showAnswers(cur().type === 'mlt' ? scoreVotes : scoreSpy); }
function scoreSpy() {
  const k = cur().key, a = good(k), t = tally(a), pts = {}, elves = elvesOf(st);
  Object.entries(a).forEach(([pid, v]) => { if (!elves.includes(pid) && elves.includes(v.c)) pts[pid] = G.spy.catchPoints; });
  // Getting away only counts if the spy is still here and somebody actually voted.
  elves.forEach((e) => { if (players[e] && Object.keys(t).length && !spyCaught(t, e)) pts[e] = G.spy.escapePoints; });
  net.set(`points/${k}`, Object.keys(pts).length ? pts : null);
}

// Unique answers score; shared answers and answers that don't fit score nothing.
function scoreCat() {
  const s = cur(), gs = catGroups(good(s.key), st.letter, catfix[s.key]), pts = {}, res = {};
  gs.forEach((g) => g.items.forEach((it) => { res[it.pid] = g.status; if (g.status === 'u') pts[it.pid] = G.categories.points; }));
  net.set(`points/${s.key}`, Object.keys(pts).length ? pts : null);
  net.set(`catres/${s.key}`, Object.keys(res).length ? res : null);
}
// Everyone who picked the top person scores.
function scoreVotes() {
  const s = cur(), pts = {};
  voteGroups(good(s.key), players).filter((g) => g.top).forEach((g) => g.items.forEach((it) => { pts[it.pid] = G.mostLikely.points; }));
  net.set(`points/${s.key}`, Object.keys(pts).length ? pts : null);
}
function revealCat() { picked = new Set(); return showAnswers(scoreCat); }
function fixUp(mut) {
  const s = cur(), f = JSON.parse(JSON.stringify(catfix[s.key] || {}));
  mut(f); catfix[s.key] = f;
  net.set(`catfix/${s.key}`, f).then(scoreCat);
  schedule();
}

function finishTap() {
  const s = cur(), race = raceStandings(), pts = {}, best = race.length ? race[0].n : 0;
  if (s.tie) {
    // The whole order of the race counts. Whoever is still level goes again when Next is pressed, and that race only sorts them out.
    const m = meta.tie || {}, n = m.n || 0, up = Object.assign({}, points.tie);
    if (race.length && race[race.length - 1].n < best) {
      race.forEach((r) => { up[r.pid] = +((+up[r.pid] || 0) + race.filter((q) => q.n < r.n).length * Math.pow(100, -n)).toFixed(12); });
      points = Object.assign({}, points, { tie: up }); meta = Object.assign({}, meta, { tie: Object.assign({}, m, { n: n + 1 }) });
      net.set('points/tie', up); net.set('meta/tie', meta.tie);
    }
    return net.update('state', { phase: 'done' });
  }
  race.forEach((r) => { if (r.n > 0) pts[r.pid] = Math.round(G.tapRace.points * r.n / best / 10) * 10; });
  net.set(`points/${s.key}`, Object.keys(pts).length ? pts : null);
  net.update('state', { phase: 'done' });
}
const racers = () => joined().filter(([pid]) => !cur().tie || ((st && st.tied) || []).includes(pid));
function raceStandings() {
  const t = taps[cur().key] || {};
  return racers().map(([pid, p]) => ({ pid, p, n: +t[pid] || 0 })).sort((x, y) => y.n - x.n);
}

async function reset() {
  await net.clear();
  await begin();
}
// A brand new database just needs a starting point. Nobody's name gets touched.
async function begin() {
  await net.set('state', { step: 0, v: VERSION, phase: 'show', run: newRun(), t0: net.now(), limit: 0 });
}

/* ---------- timer: auto-advance when time is up or everyone is in ---------- */
setInterval(() => {
  if (!st || !ready()) return;
  const s = cur(), now = net.now(), left = st.limit ? Math.max(0, st.t0 + st.limit - now) : 0;
  const t = $('timer');
  if (t) { const sec = Math.ceil(left / 1000); t.textContent = sec > 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : sec; t.classList.toggle('long', sec > 60); $('ring').style.strokeDashoffset = 100 - 100 * Math.min(1, left / (st.limit || 1)); $('timerWrap').classList.toggle('hurry', left > 0 && left <= 5000); }
  lastSeconds(s, left);
  if (s.type === 'tap' && st.phase === 'go') { tickRace(now); if (!tv && now > st.t0 + st.limit + 1200) finishTap(); /* the last whacks need a moment to arrive */ }
  if (tv) { if (s.type === 'relay' && st.phase === 'go') placeSleighs(); return; } // the host's screen decides when to move on
  const n = joined().length, k = ansKey();
  const alive = Object.keys(ans[k] || {}).filter((pid) => players[pid]).length;
  if (s.type === 'mlt' && st.phase === 'open' && (left <= 0 || (alive && !waitingOn('vote')))) reveal(); // a locked phone doesn't hold everyone up
  if (s.type === 'cat' && st.phase === 'open' && (left <= 0 || (alive && !waitingOn('vote')))) revealCat();
  // Phones send lines as they're drawn; the extra moment lets the last one arrive.
  if (s.type === 'spy' && st.phase === 'draw' && (now > st.t0 + st.limit + 1500 || (n && doneCount() && !waitingOn('draw')))) startVote();
  // Time's up and nobody voted: something held them up, so they get another 30 seconds instead of the answer.
  if (s.type === 'spy' && st.phase === 'vote' && left <= 0 && !alive) net.update('state', { limit: st.limit + 30000 });
  else if (s.type === 'spy' && st.phase === 'vote' && now > st.t0 + 5000 && (left <= 0 || (alive && !waitingOn('vote')))) reveal();
  nextLabel();
  if (s.type === 'relay' && st.phase === 'go') { tickRelay(); if (now > st.t0 + st.limit) finishRelay(); }
  if (s.type === 'list') tickList(now);
  if (bots) botTick(s, now);
}, 250);
// The last five seconds tick, on every timer.
function lastSeconds(s, left) {
  const sec = Math.ceil(left / 1000), on = st.limit && ['open', 'draw', 'vote', 'go'].includes(st.phase) && net.now() >= st.t0;
  if (!on || sec === lastSec) return;
  const was = lastSec; lastSec = sec;
  if (sec > 0 && sec <= 5) { sfx.play('tick'); const t = $('timer'); if (t && !$('timerWrap').hidden && !calm) t.animate([{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }
  if (!sec && was > 0 && ['tap', 'relay'].includes(s.type)) sfx.play('time');
}
// Phones say "still here" every few seconds. A locked phone or a closed page doesn't, so nobody has to wait for it.
let here = {};
const awake = (pid) => pid.startsWith('bot-') || net.now() - ((here[pid] || {}).t || 0) < 30000;
const around = () => { const all = joined(), up = all.filter(([pid]) => awake(pid)); return up.length > 1 ? up : all; };
// How many people this round is still waiting for.
function waitingOn(ph) {
  const k = cur().key, d = draws[k] || {}, a = ans[k] || {};
  return around().filter(([pid]) => (ph === 'draw' ? !(d[pid] || {}).done : !a[pid])).length;
}
const doneCount = () => Object.entries(draws[cur().key] || {}).filter(([pid, v]) => v && v.done && players[pid]).length;

/* ---------- screens ---------- */
// Lines only for the round that's on screen.
function followDrawing(k) {
  if (k === drawKey) return;
  drawKey = k; if (drawOff) drawOff(); drawOff = null; draws = {};
  if (k) drawOff = net.slow(`draw/${k}`, (v) => { draws = { [k]: v || {} }; schedule(); }, 80);
}
/* ---------- the welcome screen: before the lobby, once per game night ---------- */
const greeted = () => { try { return localStorage.getItem('gamenight-greeted'); } catch { return ''; } };
let greetAgain = false, gone = ''; // gone = the night it was closed for, when this browser can't remember it
const welcome = makeWelcome(() => { greetAgain = false; try { localStorage.setItem('gamenight-greeted', st.run); } catch { gone = st.run; } welcome.show(false); schedule(); });
function greet() { greetAgain = true; schedule(); }

function render() {
  if (!user) return;
  const s = cur();
  // Only ever over the lobby. Once a game is going, a refresh lands back in the game.
  if (s.type !== 'lobby') greetAgain = false;
  welcome.show(!tv && !small.matches && !!st && s.type === 'lobby' && (greetAgain || (greeted() !== st.run && gone !== st.run)));
  if (welcome.on) { $('where').textContent = 'Welcome'; snowHard(true); return; }
  followDrawing(st && s.type === 'spy' ? `${s.key}` : ''); followTie(!!(st && s.tie && st.phase === 'go'));
  const key = st ? `${st.run}|${st.step}|${st.phase}|${st.at || 0}|${st.cut ? 1 : ''}${st.all ? 2 : ''}|${s.type === 'tap' && ['ready', 'go'].includes(st.phase) ? racers().length : s.type === 'relay' && st.phase !== 'teams' ? Object.keys((relay && relay.now) || {}).join() : ''}` : 'none';
  if (key !== builtKey) { builtKey = key; build(s); }
  if (key !== crowdKey) { crowdKey = key; fitCrowd(); }
  live(s);
  $('where').textContent = where(s);
  const j = $('jump'); if (st && document.activeElement !== j) j.value = String(st.step);
}

function where(s) {
  if (s.type === 'lobby') return 'Lobby';
  if (s.type === 'menu') return 'Pick a game';
  if (s.type === 'intro') return s.title;
  if (s.tie) return 'Tiebreaker';
  if (s.type === 'list') return NAMES.list;
  if (s.type === 'relay') return `${NAMES.relay} · ${s.level.name}`;
  if (s.type === 'tap') return `${NAMES.tap} · ${s.level.name}`;
  if (s.type === 'spy') return `${NAMES.spy} · ${s.n} of ${s.of}`;
  if (s.type === 'mlt') return `${NAMES.mlt} · ${s.n} of ${s.of}`;
  if (s.type === 'cat') return `${NAMES.cat} · ${s.n} of ${s.of}`;
  if (s.type === 'board') return 'Leaderboard';
  return 'Final';
}

function build(s) {
  const el = $('stage');
  came = arena.where(); arena.clear();
  const ph = st ? st.phase : 'show', was = seen, moved = !!(st && was && (was.step !== st.step || was.at !== st.at));
  if (was && !moved && was.phase !== ph) shownAt = performance.now();
  seen = st ? { step: st.step, at: st.at, phase: ph } : null;
  waits.forEach(clearTimeout); waits = []; sfx.stop(); podium = 0; lastSec = -1; shout.until = 0; hello.until = 0; count.last = null;
  if (moved || !was) leader = '';
  const hold = calm ? 0 : holdLeft(s, st, net.now()), justDone = !!(was && !moved && was.phase === 'go' && ph === 'done');
  snowHard(s.type === 'lobby'); if (moved && was.step !== st.step) { fx.gust(); if (s.type !== 'intro') sfx.play('whoosh'); }
  if (spot && moved) setSpot(null);
  document.body.dataset.type = s.type;
  document.body.dataset.theme = themeOf(s);
  if (s.type === 'lobby') {
    el.innerHTML = `<div class="lobby">
      <div class="join"><h1>Grab your phone!</h1>
        <div class="qr" id="qr"></div><p class="url" id="url"></p>${tv ? '' : '<button type="button" class="send" id="send">Send the link</button>'}
        ${net.live ? '' : '<p class="demo-note">Demo mode: open this link in another tab to play along.</p>'}</div>
      <div class="crowd"><p class="count-all" id="joinCount"></p><div class="arena" id="arena"></div></div></div>`;
    const url = linkTo('./'), code = net.live ? roomCode() : '';
    $('url').innerHTML = `${esc(url.replace(/^https?:\/\//, '').replace(/\?.*/, ''))}${code && !tv ? `<small>Projector code <b>${code}</b></small>` : ''}`;
    $('code').innerHTML = code && !tv ? `Projector code <b>${code}</b>` : ''; // players only need the QR; the host needs this to open the projector
    if ($('send')) $('send').onclick = (e) => share('Christmas games', url, e.target);
    QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#0A0B1E', light: '#FFFFFF' } }).then((svg) => { if ($('qr')) $('qr').innerHTML = svg; });
  } else if (s.type === 'menu') {
    armedGame = '';
    el.innerHTML = `<div class="menu"><h1>What’s next?</h1><div class="picker" id="picker"></div>
      <div class="menu-row"><button type="button" data-go="board">Leaderboard</button><button type="button" data-go="final">Crown the winner</button></div></div>`;
    drawMenu();
  } else if (s.type === 'intro') {
    el.innerHTML = `<div class="intro"><div class="big-emoji">${s.emoji}</div><h1>${esc(s.title)}</h1><p class="lede">${esc(s.line)}</p></div>`;
    letters(el.querySelector('h1')); if (moved) { fx.shower(s.emoji); sfx.play('start'); }
  } else if (s.type === 'list') {
    buildList(el, s, ph, hold);
  } else if (s.type === 'tap' && ph === 'ready') {
    // One centered poster: the Santas to look for, the rule, the levels.
    const rs = racers(), bare = s.level.bare, hole = (hat, i, word) => `<figure style="--n:${i}"><div class="pit"><span>${santa(hat)}</span></div>${word ? `<figcaption class="${hat ? 'yes' : 'no'}">${word}</figcaption>` : ''}</figure>`;
    // Hard only: this one comes up in a hat, then whips it off.
    const trick = `<figure class="trick"><div class="tw"><div class="pit"><span><i>${santa(false)}</i><i class="on">${santa(true)}</i></span></div>${flyingHat}</div><figcaption><b class="yes">Whack!</b><b class="no">Too late!</b></figcaption></figure>`;
    el.innerHTML = `<div class="poster"><div class="pits">${s.tie ? rs.slice(0, 5).map(([, p]) => `<figure class="duel"><i>${av(p)}</i><figcaption>${esc(p.name)}</figcaption></figure>`).join('<em>vs</em>') : bare ? hole(true, 0, 'Whack!') + hole(false, 1, 'Don’t!') + (s.level.fakes ? trick : '') : [0, 1, 2].map((i) => hole(true, i)).join('')}</div>
      <h1>${s.tie ? 'Tiebreaker!' : NAMES.tap}</h1><p class="lede">${s.tie ? `Tied for ${NTH[st.tp || 1]}! One race decides it.` : esc(s.level.rule)}</p>
      <div class="levels">${s.tie ? `<button type="button" data-share>🤝 Share ${NTH[st.tp || 1]} place</button>` : steps.map((x, i) => (x.type === 'tap' && !x.tie ? `<button type="button" data-level="${i}" class="${x === s ? 'on' : ''}">${played(x.key) && x !== s ? '✓ ' : ''}${esc(x.level.name)}</button>` : '')).join('')}</div>
      <p class="hint">${rs.length ? 'Press Next to start' : 'Nobody has joined yet'}</p></div>`;
  } else if (s.type === 'tap') {
    const rs = racers();
    const cols = rs.length > 36 ? 3 : rs.length > 12 ? 2 : 1;
    if (s.tie && rs.length <= 6) buildBoards(el, rs, s.level.across);
    else el.innerHTML = `<div class="race"><div class="race-head"><h2>${s.tie ? '⚡ Tiebreaker' : `${NAMES.tap} <span>${esc(s.level.name)}</span>`}</h2><p class="race-msg" id="raceMsg"></p><div class="count" id="count"></div></div>
      <div class="lanes" style="--rows:${Math.ceil(rs.length / cols) || 1};--cols:${cols}">${rs.map(([pid, p]) => `<div class="lane" id="lane-${esc(pid)}"><span class="ln">${esc(p.name)}</span><div class="track"><div class="run"><span class="racer" id="r-${esc(pid)}"><i>${av(p)}</i></span></div></div><span class="lt" id="lt-${esc(pid)}"></span></div>`).join('')}</div></div>`;
    if (ph === 'done') showRaceResult(justDone);
  } else if (s.type === 'relay') {
    buildRelay(el, ph, justDone);
  } else if (s.type === 'mlt') {
    el.innerHTML = ph === 'open' ? `<div class="q live"><p class="eyebrow"><b>${NAMES.mlt}</b> Round ${s.n} of ${s.of} <span class="tally"><b id="inCount">0</b> voted</span></p><h1 class="prompt">${esc(s.prompt)}</h1><div class="arena" id="arena"></div></div>`
      : `<div class="q live"><p class="eyebrow"><b>${NAMES.mlt}</b> Round ${s.n} of ${s.of}</p><h1 class="prompt">${esc(s.prompt)}</h1><div class="piles" id="piles"></div></div>`;
    if (ph === 'reveal') {
      if (hold) $('piles').classList.add('hold');
      drawPiles(came);
      if (!hold) later(1300, () => boom('.pile.top .ph'));
      else suspense(hold, () => { const b = $('piles'), n = b.children.length; b.classList.replace('hold', 'rel'); later(Math.min(n - 1, 8) * 110 + 250, () => { sfx.play('hit'); boom('.pile.top .ph', 60, 1.8); }); later(2600, () => b.classList.remove('rel')); });
    } else countIn();
  } else if (s.type === 'cat') {
    if (ph === 'open') {
      el.innerHTML = `<div class="q live"><p class="eyebrow"><b>${NAMES.cat}</b> Round ${s.n} of ${s.of} <span class="tally"><b id="inCount">0</b> answered</span></p>
        <div class="cat-row"><div class="letter">${esc(st.letter)}</div><div><h1 class="prompt">${esc(s.prompt)}</h1><p class="lede">Starts with <b>${esc(st.letter)}</b>. Only unique answers get points!</p></div></div>
        <div class="arena" id="arena"></div></div>`;
      countIn();
    } else {
      el.innerHTML = `<div class="q cat"><div class="cat-head"><div><p class="eyebrow"><b>${NAMES.cat}</b> Round ${s.n} of ${s.of}</p><h2 class="prompt sm">${esc(s.prompt)}</h2></div><div class="letter sm">${esc(st.letter)}</div></div>
        <div class="chips" id="chips"></div><p class="hint" id="catHint"></p></div>`;
      if (hold) $('chips').classList.add('hold');
      drawChips(s);
      flyFrom([...document.querySelectorAll('.chip')], (e) => came[e.dataset.p]);
      if (hold) suspense(hold, () => {
        $('chips').classList.remove('hold'); const U = [...document.querySelectorAll('.chip.u')]; sfx.play(U.length ? 'hit' : 'time');
        U.forEach((c, i) => later(120 + i * 80, () => { if (!c.isConnected) return; fx.flakes(...mid(c)); sfx.play('pop'); c.animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }));
      });
    }
  } else if (s.type === 'spy') {
    const two = elvesOf(st).length === 2;
    const head = `<p class="eyebrow"><b>${NAMES.spy}</b> Round ${s.n} of ${s.of}</p>`;
    if (ph === 'draw') {
      el.innerHTML = `<div class="q live"><p class="eyebrow"><b>${NAMES.spy}</b> Round ${s.n} of ${s.of} <span class="tally"><b id="inCount">0</b> done</span></p><h1 class="prompt">Draw your word on your phone!</h1>
        <p class="lede">${two ? 'Two of you have' : 'One of you has'} a different word. Keep your phone to yourself 🤫</p><div class="arena" id="arena"></div></div>`;
      countIn();
    } else if (ph === 'vote') {
      el.innerHTML = `<div class="q live"><p class="eyebrow"><b>${NAMES.spy}</b> Round ${s.n} of ${s.of} <span class="tally"><b id="inCount">0</b> voted</span></p><h2 class="prompt sm spyq">${two ? 'Who’s an undercover elf?' : 'Who’s the undercover elf?'} <small${two ? ' class="below"' : ''}>${two ? 'There are two. ' : ''}${tv ? '' : `${CLICK} a drawing to enlarge it`}</small></h2><div class="gallery" id="gallery"></div></div>`;
      gallery();
      flyFrom([...document.querySelectorAll('.gallery figure')], (e) => came[e.dataset.p]);
    } else {
      const elves = elvesOf(st), sp = players[st.spy], w = words(), t = tally(good(s.key)), got = verdict(); if (tv) scored = st.at + JSON.stringify(good(s.key));
      const rows = Object.entries(t).filter(([pid]) => players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([pid, v]) => ({ label: `${av(players[pid])} ${esc(players[pid].name)}${elves.includes(pid) ? ' 🧝' : ''}`, v, valText: `${v} vote${v === 1 ? '' : 's'}`, color: elves.includes(pid) ? 'var(--barfill)' : 'var(--dim)' }));
      const bars = `<div class="bars" id="bars">${rows.length ? barsHTML(rows, rows[0].v) : ''}</div>`;
      el.innerHTML = two ? `<div class="unmask two"><div class="pair">${elves.map((e) => `<figure><div class="card big draws">${drawingSVG(linesOf((draws[s.key] || {})[e]))}</div><figcaption>${players[e] ? av(players[e]) : ''} ${esc((players[e] || {}).name || 'Someone who left')}</figcaption><p class="stamp">${spyCaught(t, e) ? 'Caught!' : 'Got away!'}</p></figure>`).join('')}</div>
        <div>${head}<h1>Meet the undercover elves!</h1>
        <p class="lede">Everyone drew <b>${esc(w.all)}</b>. The elves drew <b>${esc(w.spy)}</b>.</p>${bars}</div></div>` : `<div class="unmask"><div class="card big draws">${drawingSVG(linesOf((draws[s.key] || {})[st.spy]))}</div>
        <div>${head}<h1>${sp ? `${av(sp)} ${esc(sp.name)}` : esc(st.who || 'Someone who left')} was the undercover elf!</h1>
        <p class="stamp">${STAMP[got]}</p>
        <p class="lede">Everyone drew <b>${esc(w.all)}</b>. The elf drew <b>${esc(w.spy)}</b>.</p>${bars}</div></div>`;
      const show = () => { race(); later(1250, () => { document.querySelectorAll('.unmask .big').forEach((e, i) => boom(`.unmask figure:nth-child(${i + 1}) .big, .unmask > .big`, 70, 2)); sfx.play(got === 'none' ? 'time' : got); }); };
      if (hold) unmask(el.firstChild, hold, show); else show();
    }
  } else if (s.type === 'board') {
    el.innerHTML = `<div class="board"><p class="eyebrow">${esc(s.title)}</p><h1>Leaderboard</h1><div class="bars two" id="bars"></div></div>`;
    boardBars(moved ? pointsBefore(s) : null);
  } else if (s.type === 'final') {
    const rk = ranking(players, points);
    el.innerHTML = '<div class="final" id="fin"></div>';
    buildPodium($('fin'), rk, hold > SUSPENSE.final - 1500 && !!(rk[0] && rk[0].score), !!(st.cut || moved));
  }
  if (s.type !== 'final') fx.rain(false);
  $('timerWrap').hidden = !(st && st.limit && ['open', 'draw', 'vote'].includes(st.phase));
  $('more').hidden = $('timerWrap').hidden;
  if (!(s.type === 'cat' && ph === 'reveal')) $('merge').hidden = true;
}

/* ---------- the big moments ---------- */
// 3, 2, 1, GO in the empty space under the question. Phones can already answer: this only sets the mood.
function countIn() {
  const box = $('arena'); if (!box || !st || net.now() - st.t0 > 700) return;
  ['3', '2', '1', 'GO!'].forEach((t, i) => later(150 + i * 480, () => { slam(box, t, i > 2 ? 750 : 470, i > 2 ? 'go' : ''); sfx.play(i > 2 ? 'go' : 'beep'); }));
}
// The races really do wait for this one, so it's as big as the screen.
function count(toGo) {
  const n = toGo > 0 ? Math.ceil(toGo / 1000) : 0; if (n === count.last) return;
  const was = count.last; count.last = n;
  if (n > 3 || (!n && !was)) return;
  slam($('stage'), n || 'GO!', n ? 850 : 900, n ? 'full' : 'full go'); sfx.play(n ? 'beep' : 'go');
}
function suspense(ms, then) { sfx.roll(ms); later(ms, then); }
// Everyone's a suspect: the faces spin, slow down, and stop on the elf.
function unmask(box, ms, then) {
  const L = joined().sort(() => Math.random() - .5), g = document.createElement('div'); if (!L.length) return then();
  box.classList.add('hold'); g.className = 'guess'; g.innerHTML = `<h2>${elvesOf(st).length === 2 ? 'The undercover elves are…' : 'The undercover elf is…'}</h2><div><i></i><b></b></div>`; box.appendChild(g);
  const i = g.querySelector('i'), b = g.querySelector('b'), t0 = performance.now(); let n = 0;
  const spin = () => {
    const [, p] = L[n++ % L.length], k = (performance.now() - t0) / ms; i.innerHTML = av(p); b.textContent = p.name;
    i.animate([{ transform: 'translateY(-35%) scale(.8)' }, { transform: 'none' }], { duration: 90 }); const wait = 80 + 380 * k * k * k; if (performance.now() - t0 + wait < ms - 120) later(wait, spin);
  };
  spin(); suspense(ms, () => { g.remove(); box.classList.remove('hold'); sfx.play('hit'); then(); });
}
/* ---------- the stage ---------- */
// The winners stand on it in costume, with their own faces.
const SUIT = [['#C8203A', '#FFF8EC', '#2A1714'], ['#2F7A54', '#FFE2AE', '#5A2A14'], ['#B26A2C', '#FFF1D6', '#4A2410']];
const suit = (i) => { const [c, t, b] = SUIT[i]; return `<svg class="suit" viewBox="0 0 120 112" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"><path d="M34 34L13 ${i === 2 ? 58 : 14}"/><path d="M86 34L107 ${i === 1 ? 58 : 14}"/></g><g fill="${t}"><circle cx="11" cy="${i === 2 ? 61 : 10}" r="9.5"/><circle cx="109" cy="${i === 1 ? 61 : 10}" r="9.5"/></g><path d="M41 78h15v24H41zM64 78h15v24H64z" fill="${c}"/><path d="M34 98h23v14H31q0-10 3-14zM63 98h23q3 4 3 14H63z" fill="${b}"/><path d="M33 26q27-16 54 0l8 56H25z" fill="${c}"/><path d="M54 18h12v58H54zM24 76h72v11H24z" fill="${t}"/><path d="M28.5 56h63l1.5 11H27z" fill="${b}"/><rect x="51" y="53.5" width="18" height="16" rx="3" fill="none" stroke="#F6CB77" stroke-width="4.5"/></svg>`; };
const CROWN = '<svg class="crown" viewBox="0 0 100 62" aria-hidden="true"><path d="M8 56L4 14l23 18L50 4l23 28 23-18-4 42z" fill="#F6CB77" stroke="#D79A2B" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="40" r="6" fill="#C8203A"/><circle cx="26" cy="43" r="4.5" fill="#2F7A54"/><circle cx="74" cy="43" r="4.5" fill="#2F7A54"/></svg>';
function buildPodium(box, rk, play, loud) {
  const G3 = [1, 2, 3].map((n) => rk.filter((r) => r.score && r.place === n)), any = G3[0].length > 0;
  const names = (L) => L.slice(0, 3).map((r) => esc(r.p.name)).join(' & ') + (L.length > 3 ? ` + ${L.length - 3}` : '');
  const pod = (i) => { const L = G3[i]; return `<div class="pod p${i + 1}"><div class="figs n${Math.min(3, L.length)}">${L.slice(0, 3).map((r) => `<div class="fig" data-who="${esc(r.pid)}">${i ? '' : CROWN}<span class="hd">${av(r.p)}</span>${suit(i)}</div>`).join('')}</div>
    <div class="blk"><strong>${['1st', '2nd', '3rd'][i]}</strong><b class="${L.length > 1 ? 'many' : ''}">${names(L) || '&nbsp;'}</b><span>${L.length ? `${fmt(L[0].score)} points` : '&nbsp;'}</span></div></div>`; };
  box.innerHTML = `<div class="podium"><h2>${any ? '' : 'No scores yet!'}</h2><div class="steps">${[1, 0, 2].map(pod).join('')}</div><div class="floor"></div></div>`;
  const h = box.querySelector('h2'), say = (t) => { h.textContent = t; if (!calm) h.animate([{ transform: 'scale(1.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], 350); }, champ = G3[0].length > 1 ? 'Our champions!' : any ? `${G3[0][0].p.name} is the champion!` : '';
  const up = (i, fall) => { const e = box.querySelector(`.p${i}`); e.classList.add('on'); if (fall && !calm) e.querySelectorAll('.fig').forEach((f, n) => f.animate([{ transform: 'translateY(-90vh)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .55, easing: 'ease-out' }, { transform: 'translateY(-9%)', offset: .74, easing: 'ease-in' }, { transform: 'none' }], { duration: 850, delay: n * 110, fill: 'backwards' })); };
  buildPodium.list = () => {
    box.innerHTML = `<h1 class="all">Final scores</h1><div class="bars two" id="bars"></div>`; boardBars(null, true);
  };
  if (st.all) return buildPodium.list();
  if (!play) { [1, 2, 3].forEach((i) => up(i)); podium = 2; if (any) { h.textContent = champ; fx.rain(true); if (loud) sfx.play('fanfare'); later(300, () => boom('.p1 .figs', 90, 2)); } return; }
  podium = 1;
  const at = [[3, 'Third place…', 300, 1500], [2, 'Second place…', 2800, 4000], [1, G3[0].length > 1 ? 'And the winners are…' : 'And the winner is…', 5300, SUSPENSE.final]];
  at.forEach(([i, t, a, b]) => { if (!G3[i - 1].length) return; later(a, () => { say(t); sfx.roll(b - a); }); later(b, () => { up(i, true); if (i > 1) { later(470, () => { sfx.play('hit'); boom(`.p${i} .figs`, 30, 1.2); }); return; } podium = 2; say(champ); sfx.play('fanfare'); fx.rain(true); [450, 1100, 1800].forEach((w) => later(w, () => boom('.p1 .figs', 90, 2))); }); });
}
// The scores as they stood before this game, so the leaderboard can show who climbed.
function pointsBefore(s) {
  if (!s.game) return boardBefore;
  const mine = steps.filter((x) => x.game === s.game).map((x) => x.key); return Object.fromEntries(Object.entries(points).filter(([k]) => !mine.includes(k)));
}
function climb(rk, before) {
  const old = ranking(players, before), box = $('bars'), els = [...box.children]; if (calm || !old.some((r) => r.score)) return false;
  const at = Object.fromEntries(old.map((r, i) => [r.pid, i])), rects = els.map((e) => e.getBoundingClientRect()), max = Math.max(1, ...old.map((r) => r.score)), WAIT = 900, D = 1300; let jumped = 0;
  if (!rk.some((r) => (old[at[r.pid]] || {}).score !== r.score)) return false;
  box.classList.add('moving');
  rk.forEach((r, i) => {
    const e = els[i], o = at[r.pid], w = old[o] || { score: 0, place: 0 }, f = rects[o] || { left: rects[i].left, top: innerHeight }, up = o - i, k = e.querySelector('.rk'), now = k.innerHTML, bar = e.querySelector('.bt i');
    k.textContent = `${w.place}.`; e.querySelector('[data-n]').dataset.from = w.score; e.style.zIndex = up > 0 ? 3 : 1;
    e.animate([{ transform: `translate(${f.left - rects[i].left}px,${f.top - rects[i].top}px)` }, { transform: 'none' }], { delay: WAIT, duration: D, easing: 'cubic-bezier(.6,-.1,.25,1.1)', fill: 'backwards' });
    bar.animate([{ width: `${(w.score / max) * 100}%` }, { width: getComputedStyle(bar).getPropertyValue('--w') || '0%' }], { delay: WAIT, duration: D, easing: 'ease-in-out', fill: 'backwards' });
    later(WAIT + D, () => { k.innerHTML = now; if (up > 0) { e.querySelector('.bl span').insertAdjacentHTML('beforeend', ` <em class="upby">▲${up}</em>`); jumped++; } });
  });
  later(WAIT, () => sfx.play('climb')); later(WAIT + D + 30, () => { sfx.play(jumped ? 'sparkle' : 'pop'); if (rk[0] && old[0] && rk[0].pid !== old[0].pid) { boom('#bars .bar', 50, 1.5); sfx.play('hit'); } });
  countUp(document.querySelectorAll('[data-n]'), WAIT, D); return true;
}
// Someone new in front: say it out loud, but not every half second.
function newLeader(id, text) {
  const now = performance.now(); if (!id || id === leader) return;
  const first = !leader; if (!first && now - shout.last < 2500) return;
  leader = id; if (first) return;
  shout = { text, until: now + 1900, last: now }; sfx.play('lead'); const m = $('raceMsg'); if (m && !calm) m.animate([{ transform: 'scale(1.7) rotate(-3deg)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' });
}
const shouting = () => performance.now() < shout.until;

/* ---------- spy: everyone's drawing on its own card, as large as the screen allows ---------- */
const paper = (pid) => drawingSVG(linesOf((draws[cur().key] || {})[pid]));
const artists = () => drewIn(joined(), draws[cur().key], elvesOf(st));
function gallery() {
  const box = $('gallery'); if (!box) return;
  box.innerHTML = artists().map(([pid, p], i) => `<figure data-p="${esc(pid)}" style="--d:${(-(i * .37) % 3).toFixed(2)}s"><div class="card" data-d="${esc(pid)}"></div><figcaption>${av(p)} ${esc(p.name)}</figcaption></figure>`).join('');
  fitGallery(); fillCards();
}
function fitGallery() {
  const box = $('gallery'); if (!box) return;
  const n = box.childElementCount || 1, W = box.clientWidth, H = box.clientHeight, label = Math.max(22, innerHeight * .034); let size = 0;
  for (let c = 1; c <= n; c++) size = Math.max(size, Math.min(W / c - 12, H / Math.ceil(n / c) - label - 8));
  // On a phone: big enough to see, and scroll for the rest.
  const cols = Math.max(3, Math.floor(W / 140)), least = W / cols - 10, roll = small.matches && size < least * .8; if (roll) size = least;
  box.classList.toggle('roll', roll);
  box.style.setProperty('--s', `${Math.floor(size)}px`); box.style.setProperty('--l', `${Math.floor(label)}px`);
}
// A last line that arrives late still gets onto its card.
function fillCards() { document.querySelectorAll('.gallery .card').forEach((c) => { const h = paper(c.dataset.d); if (c._h !== h) { c._h = h; c.innerHTML = h; } }); }
addEventListener('resize', fitGallery);
// Click a drawing to enlarge it. Click again to go back.
document.addEventListener('click', (e) => {
  const box = $('gallery'); if (!box || !e.target.closest || e.target.closest('.bar-ctl')) return;
  const open = document.querySelector('.zoom'), f = e.target.closest('.gallery figure');
  if (open) { open.remove(); setSpot(null); return; }
  if (f) { enlarge(f.dataset.p); setSpot({ z: f.dataset.p }); }
});
function enlarge(pid) {
  const box = $('gallery'), p = players[pid]; if (!box || !p) return;
  const z = document.createElement('div'); z.className = 'zoom'; z.dataset.p = pid;
  z.innerHTML = `<div class="card draws">${paper(pid)}</div><h2>${av(p)} ${esc(p.name)}</h2>`; box.appendChild(z);
}

// Parts that change while a screen is up: lobby names, answer counts.
function live(s) {
  if (s.type === 'lobby' && $('joinCount')) {
    const list = joined();
    const fresh = guests && list.filter(([pid]) => !guests.has(pid)).pop(); guests = new Set(list.map(([pid]) => pid));
    if (fresh) { hello = { text: ` · 👋 ${fresh[1].name} is here!`, until: performance.now() + 2200 }; sfx.play('sparkle'); later(2250, schedule); if (!calm) $('joinCount').animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
    $('joinCount').textContent = list.length ? `${list.length} joined${performance.now() < hello.until ? hello.text : ''}` : 'Waiting for the first player…';
    const lob = $('arena').closest('.lobby'); lob.style.setProperty('--n', list.length); lob.classList.toggle('lots', list.length > 12); // on a phone, a big crowd gets a taller space to float in
    arena.set($('arena'), list.map(([pid, p]) => ({ id: pid, cls: 'pill', html: out === pid ? `<i>✕</i><b>Tap again to remove ${esc(p.name)}${hasFace(pid) ? ' <u data-noface>Only the photo</u>' : ''}</b>` : `<i>${av(p)}</i><b>${esc(p.name)}</b>` })));
  }
  if (s.type === 'menu') { const sig = games.map(progress).join(); if (sig !== menuSig) { menuSig = sig; drawMenu(); } }
  if (s.type === 'list') liveList();
  if ($('gallery') && [...$('gallery').querySelectorAll('figure')].map((f) => f.dataset.p).join() !== artists().map(([pid]) => pid).join()) gallery(); // someone came or went during the vote
  const ic = $('inCount');
  if (ic && s.type !== 'list') {
    const had = ic.textContent; ic.textContent = s.type === 'spy' && st.phase === 'draw' ? doneCount() : Object.keys(good(s.key)).length;
    if (had !== ic.textContent && !calm) ic.animate([{ transform: 'scale(1.8)' }, { transform: 'none' }], { duration: 350, easing: 'ease-out' });
  }
  const hid = (pid) => ({ id: pid, cls: 'pill', html: `<i>${av(players[pid])}</i><b>…</b>` });
  if ($('arena') && s.type === 'cat') arena.set($('arena'), Object.entries(ans[s.key] || {}).filter(([pid, v]) => players[pid] && v && v.c)
    .map(([pid, v]) => (showLive ? { id: pid, cls: 'pill', html: `<i>${av(players[pid])}</i><b>${esc(v.c)}</b>` } : hid(pid))));
  // Hidden, a bubble shows who has voted. Showing, it shows who the vote is for, as a new bubble somewhere else. Never both: who voted for whom stays secret.
  if ($('arena') && s.type === 'mlt') arena.set($('arena'), Object.entries(ans[s.key] || {}).filter(([pid, v]) => players[pid] && v && v.c)
    .map(([pid, v]) => (showLive ? { id: `for-${pid}`, cls: 'pill word', html: `<b>${av(players[v.c])} ${esc(votedFor(v, players))}</b>` } : { id: pid, cls: 'pill voter', html: `<i>${av(players[pid])}</i><b>✓</b>` })));
  if ($('arena') && s.type === 'spy') {
    arena.set($('arena'), Object.entries(draws[s.key] || {}).filter(([pid, v]) => players[pid] && v && v.done).map(([pid, v]) => (showLive
      ? { id: pid, cls: 'snap', html: `<div class="card">${drawingSVG(linesOf(v))}</div><b>${av(players[pid])} ${esc(players[pid].name)}</b>` }
      : { id: pid, cls: 'pill', html: `<i>${av(players[pid])}</i><b>${esc(players[pid].name)} 🎨</b>` })));
  }
  fillCards(); tickPanel();
  if (s.type === 'relay' && st.phase === 'teams') drawTeams();
  if (s.type === 'relay' && raceNow()) placeSleighs();
  $('games').textContent = s.game && s.type !== 'board' && s.type !== 'intro' ? 'End game' : 'Games';
  $('again').hidden = !(st && !s.tie && ['cat', 'mlt', 'spy', 'tap', 'relay', 'list'].includes(s.type) && ['reveal', 'done'].includes(st.phase));
  $('peek').hidden = !(st && ((['cat', 'mlt'].includes(s.type) && st.phase === 'open') || (s.type === 'spy' && st.phase === 'draw')));
  if (st && st.phase === 'reveal' && fixSig(s) !== chipSig) { if (s.type === 'cat') drawChips(s); if (s.type === 'mlt') drawPiles(); }
}

const fixSig = (s) => JSON.stringify([s.key, good(s.key), catfix[s.key], [...picked]]);
function drawChips(s) {
  const box = $('chips'); if (!box) return;
  chipSig = fixSig(s); $('merge').textContent = 'Same answer';
  const gs = catGroups(good(s.key), st.letter, catfix[s.key]);
  const nu = gs.filter((g) => g.status === 'u').length;
  box.innerHTML = gs.length ? gs.map((g, i) => {
    const names = g.items.map((it) => `<span>${av(players[it.pid])} ${esc((players[it.pid] || {}).name || '?')}</span>`).join(' ');
    const label = g.status === 'u' ? `+${G.categories.points}` : g.status === 'd' ? `×${g.items.length}` : (g.items[0].fits ? 'Out' : `Not ${esc(st.letter)}`);
    return `<div class="chip ${g.status}${picked.has(g.key) ? ' sel' : ''}${g.items.length > 3 ? ' crowd' : ''}" style="--d:${(-(i * .37) % 3).toFixed(2)}s" data-p="${esc(g.items[0].pid)}" data-g="${esc(g.key)}"><b>${esc(g.items[0].text)}</b><span class="by">${names}</span>${g.like && g.status !== 'x' ? `<span class="like">Same as “${esc(g.like)}”?</span>` : ''}<span class="tag">${label}</span><button class="x" data-x="${esc(g.key)}" title="${g.status === 'x' ? 'Allow it' : 'Throw it out'}">${g.status === 'x' ? '↺' : '✕'}</button></div>`;
  }).join('') : '<p class="lede">No answers!</p>';
  $('catHint').textContent = `${nu} unique answer${nu === 1 ? '' : 's'}.${tv ? '' : ' To fix one: tap ✕ to throw one out, or select two to mark them the same'}`;
  $('merge').hidden = picked.size < 2;
  fitChips();
}
// Answers and names as large as the screen allows, however many there are.
function fitChips() {
  const box = $('chips'); if (!box) return;
  const stage = $('stage'), c = getComputedStyle(stage), room = stage.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
  let lo = small.matches ? 18 : 12, hi = small.matches ? 26 : Math.min(96, innerWidth * .05); // a phone scrolls rather than go any smaller
  for (let i = 0; i < 9; i++) { const f = (lo + hi) / 2; box.style.setProperty('--f', `${f}px`); if (box.parentNode.offsetHeight <= room) lo = f; else hi = f; }
  box.style.setProperty('--f', `${Math.floor(lo)}px`);
}
addEventListener('resize', fitChips);
document.addEventListener('click', (e) => {
  const s = cur(); if (tv || !st || s.type !== 'cat' || st.phase !== 'reveal') return;
  const gs = catGroups(good(s.key), st.letter, catfix[s.key]);
  const x = e.target.closest && e.target.closest('[data-x]');
  if (x) {
    const g = gs.find((q) => q.key === x.dataset.x); if (!g) return;
    fixUp((f) => { f.reject = f.reject || {}; f.allow = f.allow || {};
      g.items.forEach((it) => { if (g.status === 'x') { delete f.reject[it.pid]; if (!it.fits) f.allow[it.pid] = true; } else { f.reject[it.pid] = true; } }); });
    return;
  }
  const c = e.target.closest && e.target.closest('.chip[data-g]');
  if (c && !c.classList.contains('x')) { const k = c.dataset.g; picked.has(k) ? picked.delete(k) : picked.add(k); drawChips(s); }
});
function mergePicked() {
  const s = cur(), gs = catGroups(good(s.key), st.letter, catfix[s.key]).filter((g) => picked.has(g.key) && g.status !== 'x');
  if (gs.length < 2) return;
  const into = gs[0].key;
  picked = new Set();
  fixUp((f) => { f.merge = f.merge || {}; gs.forEach((g) => g.items.forEach((it) => { f.merge[it.pid] = into; })); });
}

/* ---------- Most Likely To: the votes fly into one pile per person ---------- */
function drawPiles(from) {
  const s = cur(), box = $('piles'); if (!box) return;
  chipSig = fixSig(s); const gs = voteGroups(good(s.key), players);
  box.innerHTML = gs.length ? gs.map((g, i) => `<div class="pile${g.top ? ' top' : ''}" style="--i:${i};--r:${Math.min(gs.length - 1 - i, 8)}"><div class="ph">${g.top ? '<u>👑</u>' : ''}<i>${g.who ? av(players[g.who]) : '👋'}</i><b>${esc(g.name)}</b><em>${g.items.length}</em></div>
    <div class="ws">${g.items.map((it) => `<span data-w="${esc(it.pid)}">💛</span>`).join('')}</div></div>`).join('') : '<p class="lede">No votes!</p>';
  fitPiles();
  // The hearts leave from the bubbles in a mixed-up order, so nobody can follow a face to its vote.
  if (from) { const spots = Object.values(from).sort(() => Math.random() - .5); flyFrom([...box.querySelectorAll('[data-w]')], () => spots.pop()); }
}
function fitPiles() {
  const box = $('piles'); if (!box) return;
  for (let k = 1; k > .3; k *= .94) { box.style.setProperty('--fit', k.toFixed(3)); if (box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1) break; }
}
addEventListener('resize', fitPiles);

function barsHTML(rows, maxV) {
  return rows.map((r, i) => `<div class="bar" style="--i:${i}"${r.pid ? ` data-who="${esc(r.pid)}"` : ''}><div class="bl"><span>${r.label}</span><b>${r.count ? `<span data-n="${r.v}">0</span>` : r.valText}</b></div>
    <div class="bt"><i style="--w:${maxV ? (r.v / maxV) * 100 : 0}%;background:${r.color || 'var(--barfill)'}"></i></div></div>`).join('');
}
// Top ten, in two columns: 1 to 5, then 6 to 10. The final scores show everyone, so nobody goes home without seeing their name.
function boardBars(before, all) {
  const every = ranking(players, points), rk = all ? every : every.slice(0, 10), cols = rk.length > 39 ? 4 : rk.length > 26 ? 3 : 2, rows = Math.max(5, Math.ceil(rk.length / cols)), max = Math.max(1, ...rk.map((r) => r.score));
  $('bars').innerHTML = barsHTML(rk.map((r) => ({ label: `<span class="rk">${(r.score && ['🥇', '🥈', '🥉'][r.place - 1]) || `${r.place}.`}</span> ${av(r.p)} ${esc(r.p.name)}`, v: r.score, count: true, pid: r.pid })), max);
  if (rk.some((r) => r.score) && !tv) $('bars').insertAdjacentHTML('afterend', `<p class="hint bd-hint">${CLICK} a name to see where the points came from</p>`);
  $('bars').style.setProperty('--rows', rows); $('bars').classList.toggle('many', rows > 6); $('bars').classList.toggle('packed', cols > 2);
  boardBefore = points; if (!before || !climb(rk, before)) race();
}
/* ---------- one player's points, shown to the room ---------- */
const panel = makePanel(() => ({ room: true, steps, st, players, points, ans, catfix, meta, taps }), true, () => setSpot(null), (who, g) => setSpot({ who, g: g || '' }));
let panelAt = '';
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-who]'); if (b && st) { panelAt = `${st.step}|${st.at}`; panel.open(b.dataset.who); } });
// On the projector: open whatever the host has opened.
function followSpot(v) {
  spot = v; const z = document.querySelector('.zoom'); if (z && (!v || z.dataset.p !== v.z)) z.remove();
  if (v && v.z && !document.querySelector('.zoom')) enlarge(v.z);
  if (v && v.who && st) { panelAt = `${st.step}|${st.at}`; panel.open(v.who, v.g); } else if (panel.on) panel.close();
}
function tickPanel() { if (!panel.on) return; if (!st || panelAt !== `${st.step}|${st.at}`) panel.close(); else panel.draw(); }
function race() { countUp(document.querySelectorAll('[data-n]')); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.bt i').forEach((i) => i.classList.add('go')))); }

// Tap race: every player's avatar moves with the Santas they've whacked.
function placeRacers(rs) {
  const best = Math.max(12, rs.length ? rs[0].n : 0) * 1.06;
  rs.forEach((r) => { const e = $(`r-${r.pid}`), l = $(`lt-${r.pid}`); if (e) e.style.left = `${(r.n / best) * 100}%`; if (l) l.textContent = r.n; });
}
function tickRace(now) {
  const rs = raceStandings(), c = $('count'), m = $('raceMsg'), toGo = st.t0 - now;
  placeRacers(rs); tickBoards(rs, now);
  const was = c && c.textContent;
  if (c) c.textContent = toGo > 0 ? Math.ceil(toGo / 1000) : Math.max(0, Math.ceil((st.t0 + st.limit - now) / 1000));
  count(toGo);
  if (c && was !== c.textContent && (toGo > 0 || +c.textContent <= 5)) c.animate([{ transform: 'scale(2)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  document.body.classList.toggle('racing', toGo <= 0 && now < st.t0 + st.limit);
  if (toGo < -1500 && rs[1] && rs[0].n > rs[1].n) newLeader(rs[0].pid, `${av(rs[0].p)} ${esc(rs[0].p.name)} takes the lead!`);
  if (toGo <= 0) kickSnow(rs.slice(0, 6).map((r) => [r.n, $(`r-${r.pid}`)]));
  const say = toGo > 0 ? 'Get ready…' : now >= st.t0 + st.limit ? 'Time!' : shouting() ? shout.text : rs[0] && rs[0].n ? `${av(rs[0].p)} ${esc(rs[0].p.name)} leads` : 'Whack those Santas!';
  if (m && m._h !== say) { m._h = say; m.innerHTML = say; }
}
/* The tiebreaker: everyone's board from their own phone, live, side by side. phone.js sends them (draw/tie/<player>). */
let boards = {}, tieOff = null, lastAct = {};
function followTie(on) {
  if (on === !!tieOff) return;
  if (!on) { tieOff(); tieOff = null; return; }
  boards = {}; tieOff = net.on('draw/tie', (v) => { boards = v || {}; Object.keys(boards).forEach(drawBoard); });
}
function buildBoards(el, rs, across) {
  lastAct = {}; const n = rs.length;
  el.innerHTML = `<div class="race"><div class="race-head"><h2>⚡ Tiebreaker</h2><p class="race-msg" id="raceMsg"></p><div class="count" id="count"></div></div>
    <div class="duels${n > 3 ? ' many' : ''}" style="--n:${n};--rows:${Math.ceil(n / 2)}">${rs.map(([pid, p]) => `<figure class="duelist" id="lane-${esc(pid)}"><figcaption><b>${esc(p.name)}</b><span id="lt-${esc(pid)}">0</span></figcaption>
      <div class="tie-board" id="bo-${esc(pid)}" style="--across:${across}">${`<div class="bh"><span></span></div>`.repeat(across * across)}<div class="tie-face">${av(p)}</div></div></figure>`).join('')}</div></div>`;
  Object.keys(boards).forEach(drawBoard);
}
function drawBoard(pid) {
  const box = $(`bo-${pid}`), m = /^([.hbf]+)\|([\d:+x,-]*)$/.exec((boards[pid] || {}).d || ''); if (!box || !m || !st || st.phase !== 'go') return;
  box.parentNode.classList.add('on');
  const holes = box.querySelectorAll('.bh');
  [...m[1]].forEach((c, i) => {
    const h = holes[i]; if (!h || h._c === c) return; const was = h._c; h._c = c;
    if (c === '.') { h.classList.remove('up'); return; } // it ducks as it is, then the next one comes up
    if (c !== 'f' || was !== 'h') h.firstChild.innerHTML = santa(c === 'h');
    if (c === 'f') h.firstChild.innerHTML = santa(false) + flyingHat;
    h.classList.toggle('bare', c !== 'h'); h.classList.add('up');
  });
  const fresh = lastAct[pid] === undefined ? -1 : lastAct[pid];
  m[2].split(',').forEach((t) => {
    const a = /^(\d+):(\d+)([+x-])$/.exec(t); if (!a || +a[1] <= fresh) return; lastAct[pid] = Math.max(lastAct[pid] || 0, +a[1]);
    const h = holes[+a[2]]; if (!h) return; const cls = { '+': 'hit', '-': 'bad', x: 'miss' }[a[3]];
    clearTimeout(h._t); h.classList.remove('hit', 'bad', 'miss'); void h.offsetWidth; h.classList.add(cls); h._t = setTimeout(() => h.classList.remove(cls), 420);
    if (cls === 'hit') { sfx.play('pop'); if (!calm) fx.burst(...mid(h), 7, .6); }
  });
}
// Who's ahead, and whose phone is quiet: their face shows until their board arrives.
function tickBoards(rs, now) {
  if (!document.querySelector('.duels')) return;
  if (now > st.t0 + st.limit) document.querySelectorAll('.duelist').forEach((e) => e.classList.remove('on'));
  rs.forEach((r) => { const e = $(`lane-${r.pid}`); if (e) e.classList.toggle('lead', r.n > 0 && rs.every((q) => q === r || q.n < r.n)); });
}
// Snow behind whoever moved since the last look.
function kickSnow(L) { if (calm) return; L.forEach(([n, e]) => { if (!e) return; if (e._s !== undefined && e._s !== n) { const r = e.getBoundingClientRect(); fx.spray(r.left + r.width * .2, r.bottom - 4); } e._s = n; }); }
function showRaceResult(live) {
  document.body.classList.remove('racing');
  const rs = raceStandings(); placeRacers(rs); document.querySelectorAll('.duelist').forEach((e) => { e.classList.remove('on', 'lead'); });
  // Close enough to need the camera.
  if (live && !calm && rs[1] && rs[1].n && rs[0].n - rs[1].n <= Math.max(1, rs[0].n * .05)) {
    $('raceMsg').textContent = '📸 Photo finish!'; slam($('stage'), '📸 Photo finish!', 1500, 'full words'); sfx.roll(1500); later(1500, () => showRaceResult()); later(1510, () => sfx.play('bells')); return;
  }
  if (live) sfx.play(rs[0] && rs[0].n ? 'bells' : 'time');
  // People with the same count share a place.
  const marks = [...new Set(rs.map((r) => r.n))].filter(Boolean).slice(0, 3);
  later(350, () => document.querySelectorAll('.lane.won .racer,.duelist.won .tie-face').forEach((e) => { const q = e.getBoundingClientRect(); fx.burst(q.left + q.width / 2, q.top + q.height / 2, 60, 1.8); }));
  rs.forEach((r) => { const i = marks.indexOf(r.n), l = $(`lt-${r.pid}`), q = $(`lane-${r.pid}`); if (i >= 0 && l) l.textContent = `${['🥇', '🥈', '🥉'][i]} ${r.n}`; if (i === 0 && q) q.classList.add('won'); });
  const w = rs.filter((r) => r.n && r.n === marks[0]);
  if (cur().tie) {
    const p = st.tp || 1, at = (r) => p + rs.filter((q) => q.n > r.n).length, level = rs.filter((r) => at(r) <= 3 && rs.filter((q) => q.n === r.n).length > 1), one = w.length === 1;
    $('raceMsg').innerHTML = `${one ? `${av(w[0].p)} <b>${esc(w[0].p.name)}</b> ${p === 1 ? 'wins' : `takes ${NTH[p]}`}!` : ''}${level.length ? `${one ? ' ' : ''}Still tied${one ? ` for ${NTH[Math.min(...level.map(at))]}` : ''}! Press Next to go again.` : ''}`; return;
  }
  $('raceMsg').innerHTML = w.length ? `${w.slice(0, 3).map((r) => `${av(r.p)} <b>${esc(r.p.name)}</b>`).join(' & ')} win${w.length > 1 ? '' : 's'}!` : 'Nobody whacked a Santa!';
}

/* ---------- reindeer relay ---------- */
const RL = G.relay, legsNow = () => cur().level.legs, runs = () => taps[cur().key] || {};
// The race on screen: a finished one keeps its own result, so going back to it still shows who won.
const raceNow = () => (st && st.phase === 'done' && st.race) || relay;
const squad = (t) => joined().filter(([, p]) => teamOf(p) === t);
// Same order all night, but one place further along each race, so nobody gets the same challenges twice.
function turns(L, shift) { const rnd = (pid) => { let h = 7; for (const c of pid + st.run) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }; L.sort((a, b) => rnd(a) - rnd(b)); return L.map((_, i) => L[(i + shift) % L.length]); }
// Whoever hasn't picked goes to the smallest team that's racing.
function settleTeams() {
  const lost = squad(null); if (!lost.length) return;
  const size = RL.teams.map((_, t) => squad(t).length), used = size.map((n, t) => t).filter((t) => size[t]), from = used.length > 1 ? used : size.map((_, t) => t), up = {};
  lost.forEach(([pid, p]) => { const t = from.reduce((a, b) => (size[b] < size[a] ? b : a)); size[t]++; p.rt = t; up[`${pid}/rt`] = t; });
  net.update('players', up);
}
function startRelay() {
  const order = {}, now = {}, words = {}, s = cur(), W = s.level.words.map((l) => l.slice().sort(() => Math.random() - .5)), t0 = net.now() + 4000;
  settleTeams(); const team = {};
  RL.teams.forEach((_, t) => {
    squad(t).forEach(([pid]) => { team[pid] = t; });
    const L = turns(squad(t).map(([pid]) => pid), s.n - 1); if (!L.length) return;
    // Twelve legs for every team, shared out in turns.
    order[t] = legsNow().map((_x, i) => L[i % L.length]); words[t] = W.map((l) => l[t % l.length]); now[t] = { leg: 0, pid: order[t][0], at: t0 };
  });
  if (!Object.keys(order).length) return;
  net.remove(`tap/${s.key}`); relay = { id: newRun(), order, words, now, team };
  net.set('relay', relay); return net.update('state', { phase: 'go', t0, limit: s.level.maxSeconds * 1000 });
}
// The referee: when a runner finishes a leg, the baton moves to the next phone.
function tickRelay() {
  if (tv) { if (user && st && cur().type === 'relay') placeSleighs(); return; }
  if (!user || !ready() || !st || cur().type !== 'relay' || st.phase !== 'go' || !relay || !relay.now) return;
  const t = runs();
  Object.entries(relay.now).forEach(([k, b]) => {
    if (b.done) return;
    if (!players[b.pid]) return passBaton(k); // the runner left
    // A teammate says the runner's gone missing.
    if (net.now() - b.at > RL.passAfter * 1000 && squad(+k).some(([, p]) => p.pass === `${relay.id}|${b.leg}|${b.pid}`)) return passBaton(k);
    if (legDone(legsNow(), t[b.pid], b.leg) < legsNow()[b.leg].need) return;
    const leg = b.leg + 1;
    if (leg < legsNow().length) { relay.now[k] = { leg, pid: relay.order[k][leg], at: net.now() }; boomLane(k, 14); sfx.play('baton'); }
    else { relay.now[k] = { leg, pid: b.pid, at: net.now(), done: true, place: Object.values(relay.now).filter((x) => x.done).length + 1 }; boomLane(k, 70); sfx.play('bells'); }
    net.set(`relay/now/${k}`, relay.now[k]);
  });
  placeSleighs();
  if (Object.values(relay.now).every((b) => b.done)) finishRelay();
}
// Give the same leg to the next teammate who's here (phone died, runner froze).
function passBaton(k) {
  const b = relay && relay.now[k]; if (!b || b.done || st.phase !== 'go') return;
  const L = squad(+k).map(([pid]) => pid), i = L.indexOf(b.pid), pid = L[(i + 1) % L.length];
  if (!pid) { if (!players[b.pid]) { delete relay.now[k]; net.remove(`relay/now/${k}`); } return; }
  if (pid === b.pid) return;
  net.remove(`tap/${cur().key}/${pid}`); delete runs()[pid];
  relay.now[k] = { leg: b.leg, pid, at: net.now() }; net.set(`relay/now/${k}`, relay.now[k]); placeSleighs();
}
const howFar = (k) => { const b = raceNow().now[k]; return b.done ? legsNow().length : b.leg + Math.min(1, legDone(legsNow(), runs()[b.pid], b.leg) / legsNow()[b.leg].need); };
function finishRelay() {
  if (st.phase !== 'go') return;
  // Sleighs that didn't make it home are placed by how far they got.
  const L = Object.keys((relay && relay.now) || {}).sort((a, b) => (relay.now[a].place || 99) - (relay.now[b].place || 99) || howFar(b) - howFar(a)), pts = {};
  const who = relay.team || {}, ran = (k) => Object.keys(who).filter((pid) => players[pid] && who[pid] === +k);
  L.forEach((k, i) => { relay.now[k].place = i + 1; ran(k).forEach((pid) => { if (howFar(k) > 0 && RL.points[i]) pts[pid] = RL.points[i]; }); });
  net.set('relay/now', L.length ? relay.now : null); net.set(`points/${cur().key}`, Object.keys(pts).length ? pts : null);
  const res = { race: { now: L.length ? relay.now : null } }; net.set(`meta/${cur().key}`, Object.assign({ who }, res)); net.update('state', Object.assign({ phase: 'done' }, res));
}
let teamSig = '';
function buildRelay(el, ph, live) {
  if (ph === 'teams') {
    teamSig = ''; el.innerHTML = `<div class="q live"><p class="eyebrow"><b>${NAMES.relay}</b> Race ${cur().n} of ${cur().of}, ${esc(cur().level.name.toLowerCase())}</p><h1 class="prompt">Pick your team!</h1><p class="lede">Tap a team on your phone. No pick? You join the smallest one.</p><div class="squads" id="squads"></div></div>`;
    drawTeams(); return;
  }
  const L = Object.keys((raceNow() || {}).now || {});
  el.innerHTML = `<div class="relay"><div class="race-head"><h2>${NAMES.relay} <span>${esc(cur().level.name)}</span></h2><p class="race-msg" id="raceMsg"></p><div class="count" id="count"></div></div>
    <div class="sleighs" style="--rows:${L.length || 1}">${L.map((k) => `<div class="sl" id="sl-${k}" style="--c:${RL.teams[k].color}"><div class="sn"><b>${esc(RL.teams[k].name)}</b><button type="button" data-pass="${k}" title="Pass the baton to the next teammate"></button></div>
      <div class="snowway">${legsNow().map((x, i) => `<i style="left:${((i + 1) / legsNow().length) * 100}%">${x.icon}</i>`).join('')}<div class="srun"><span class="sleigh"><em></em><u>🛷</u><u>🦌</u></span></div></div><span class="lt"></span></div>`).join('')}</div>
    <p class="hint">Runner stuck? Tap their name to pass the baton on.</p></div>`;
  placeSleighs();
  if (live) sfx.play('fanfare');
  if (ph === 'done') later(400, () => L.filter((k) => ((raceNow() || {}).now || {})[k] && raceNow().now[k].place === 1).forEach((k) => boomLane(k, 90)));
}
// Tap a name to move that person to the next team.
function drawTeams() {
  const box = $('squads'); if (!box) return;
  const col = (t, name, color) => { const L = squad(t); return t !== null || L.length ? `<div class="squad" style="--c:${color}"><b>${name}<em>${L.length}</em></b>${L.map(([pid, p]) => `<button type="button" data-move="${esc(pid)}">${av(p)} ${esc(p.name)}</button>`).join('') || '<small>Nobody yet</small>'}</div>` : ''; };
  const h = RL.teams.map((t, i) => col(i, esc(t.name), t.color)).join('') + col(null, 'Still picking', '#E2B86B');
  if (h !== teamSig) { teamSig = h; box.innerHTML = h; fitTeams(); }
}
// Big teams: smaller names, so everyone's on screen.
function fitTeams() {
  const box = $('squads'); if (!box) return; box.style.setProperty('--fit', 1); if (small.matches) return;
  for (let k = 1; k > .35 && [...box.children].some((c) => c.offsetHeight > box.clientHeight); k *= .95) box.style.setProperty('--fit', k.toFixed(3));
}
addEventListener('resize', fitTeams);
function placeSleighs() {
  if (!raceNow() || !raceNow().now || !document.querySelector('.sleighs')) return;
  const now = net.now(), toGo = st.t0 - now;
  Object.entries(raceNow().now).forEach(([k, b]) => {
    const e = $(`sl-${k}`); if (!e) return;
    const p = players[b.pid] || {}, leg = legsNow()[b.leg], idle = st.phase === 'go' && !b.done && toGo < 0 && now - Math.max(b.at, (e._n === howFar(k) && e._t) || 0) > 9000;
    if (e._n !== howFar(k)) { e._n = howFar(k); e._t = now; }
    e.querySelector('.sleigh').style.left = `${(howFar(k) / legsNow().length) * 100}%`;
    const who = b.done ? 'Home!' : `${av(p)} ${esc(p.name || '')} · ${leg.icon}`; const q = e.querySelector('.sn button'); if (q._h !== who) { q._h = who; q.innerHTML = who; if (!b.done) q.animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], 450); }
    const face = b.done ? '🎉' : av(p), em = e.querySelector('em'); if (em._h !== face) { em._h = face; em.innerHTML = face; }
    e.classList.toggle('idle', idle); e.classList.toggle('moving', st.phase === 'go' && toGo < 0 && !b.done && now - (e._t || 0) < 900); e.classList.toggle('won', b.place === 1);
    e.querySelector('.lt').textContent = b.place ? ['🥇', '🥈', '🥉'][b.place - 1] || `#${b.place}` : '';
  });
  const L = Object.keys(raceNow().now).sort((a, b) => (raceNow().now[a].place || 99) - (raceNow().now[b].place || 99) || howFar(b) - howFar(a)), m = $('raceMsg'), first = L[0];
  $('count').textContent = st.phase === 'go' && toGo > 0 ? Math.ceil(toGo / 1000) : '';
  if (st.phase === 'go') {
    count(toGo); kickSnow(Object.keys(raceNow().now).map((k) => [howFar(k), document.querySelector(`#sl-${k} .sleigh`)]));
    if (toGo < 0 && L[1] && howFar(L[0]) > howFar(L[1])) newLeader(L[0], `${RL.teams[L[0]].name} takes the lead!`);
  }
  if (m && first) m.textContent = st.phase === 'done' ? `${RL.teams[first].name} wins! +${RL.points[0]} each` : toGo > 0 ? 'Runners ready…' : raceNow().now[first].done ? `${RL.teams[first].name} is home!` : shouting() ? shout.text : howFar(first) > 0 ? `${RL.teams[first].name} leads` : 'GO!';
}
function boomLane(k, n) { const e = document.querySelector(`#sl-${k} .sleigh`); if (!e) return; const r = e.getBoundingClientRect(); fx.burst(r.right, r.top + r.height / 2, n, n > 40 ? 1.8 : 1); }
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-pass],[data-move]'); if (tv || !b || !st) return; b.blur();
  if (b.dataset.pass) return passBaton(b.dataset.pass);
  const p = players[b.dataset.move], t = teamOf(p), n = RL.teams.length; if (p) net.set(`players/${b.dataset.move}/rt`, t === null ? 0 : (t + 1) % n);
});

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
const BOT_LINES = ['100,20 40,150 160,150 100,20', '90,150 90,180 110,180 110,150', '60,60 140,60 140,150 60,150 60,60', '100,30 120,80 175,85 132,118 148,172 100,140 52,172 68,118 25,85 80,80 100,30', '40,100 160,100', '100,40 130,60 130,90 100,110 70,90 70,60 100,40'];
function botIds() { return Object.keys(players).filter((p) => p.startsWith('bot-')); }
const BOT_NAMES = ['Ana', 'Ben', 'Carla', 'Dino', 'Ella', 'Franco', 'Gia', 'Hans', 'Iris', 'Jojo', 'Kaye', 'Leo', 'Mia', 'Nico', 'Olive', 'Paolo', 'Rica', 'Sam', 'Tina', 'Vince'];
function addBots() {
  const up = {}; BOT_NAMES.forEach((name, i) => { up[`bot-${i}`] = { name, team: 'solo', av: G.avatars[i % G.avatars.length], at: net.now() + i, rt: i % G.relay.teams.length }; });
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
      const c = ids[(st.step * 3 + Math.floor(seed * seed * 6)) % ids.length]; net.set(`ans/${k}/${pid}`, { c, n: players[c].name, t: now });
    }
    if (s.type === 'spy' && st.phase === 'draw' && now - st.t0 > 1000 + seed * 4000) {
      // One short piece per tick: three lines somewhere on the canvas, then done.
      const m = (botMem[`${k}|${st.at}`] = botMem[`${k}|${st.at}`] || {}), n = (m[pid] = (m[pid] || 0) + 1) - 1, line = Math.floor(n / 8), part = n % 8;
      if (line > 2) { if (line === 3 && !part) net.update(`draw/${k}/${pid}`, { d: '', done: true }); return; }
      const P = BOT_LINES[(i + line + st.step) % BOT_LINES.length].split(' ').map((q) => q.split(',').map(Number)), z = .9 + seed, ox = (i * 379) % 640, oy = (i * 241 + line * 60) % 640;
      const at = (u) => { const w = Math.min(P.length - 1.001, u * (P.length - 1)), a0 = P[Math.floor(w)], a1 = P[Math.floor(w) + 1], f = w % 1; return [0, 1].map((h) => Math.max(0, Math.min(1000, Math.round((h ? oy : ox) + z * (a0[h] + (a1[h] - a0[h]) * f))))).join(','); };
      net.update(`draw/${k}/${pid}`, { d: '', [`s/c${String(n).padStart(5, '0')}`]: `${line + 1}:${[0, 1, 2, 3, 4].map((q) => at((part + q / 4) / 8)).join(' ')}` });
    }
    if (s.type === 'spy' && st.phase === 'vote' && !a[pid] && now - st.t0 > 1500 + seed * 9000) {
      const c = seed < 0.3 ? elvesOf(st)[i % elvesOf(st).length] : ids[Math.floor(seed * 97) % ids.length];
      if (c && c !== pid) net.set(`ans/${k}/${pid}`, { c, t: now });
    }
    if (s.type === 'list' && st.phase === 'open' && hush && hush.seq && !turn()[pid] && now - st.t0 > 2500 + seed * 6000) {
      const ok = Math.random() < .97 - .06 * (st.ls.len - 3); net.set(`ans/list-${st.ls.n}/${pid}`, { c: ok ? hush.seq : newList(st.ls.len), t: now });
    }
    if (s.type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit) {
      const m = (botMem[s.key + st.at] = botMem[s.key + st.at] || {});
      m[pid] = (m[pid] || 0) + (seed * .35 + .2);
    }
  });
  if (s.type === 'relay' && st.phase === 'go' && now > st.t0 && relay && relay.now) Object.values(relay.now).forEach((b) => {
    if (b.done || !b.pid.startsWith('bot-')) return;
    const m = (botMem[relay.id] = botMem[relay.id] || {}), q = `${b.pid}|${b.leg}`; m[q] = (m[q] || 0) + legsNow()[b.leg].need * (.02 + Math.random() * .05); net.set(`tap/${s.key}/${b.pid}`, packLeg(legsNow(), b.leg, Math.min(legsNow()[b.leg].need, Math.floor(m[q]))));
  });
  if (s.type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit + 300) {
    const m = botMem[s.key + st.at] || {}; const up = {}; Object.entries(m).forEach(([pid, v]) => { up[pid] = Math.floor(v); }); net.update(`tap/${s.key}`, up);
  }
}

/* ---------- controls ---------- */
$('next').onclick = () => { next(); $('next').blur(); };
$('games').onclick = () => toMenu();
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-game],[data-go],[data-level],[data-share]'); if (tv || !b) return;
  if (b.dataset.level) return open(+b.dataset.level);
  if ('share' in b.dataset) return shareTie();
  if (b.dataset.game) return pickGame(b.dataset.game);
  open(b.dataset.go === 'final' ? FINAL : steps.findIndex((s) => s.key === 'b-now'));
});
$('peek').onclick = () => { showLive = !showLive; peekLabel(); net.set('meta/peek', { on: showLive }); $('peek').blur(); schedule(); };
const peekLabel = () => { $('peek').textContent = showLive ? 'Answers showing' : 'Answers hidden'; };
peekLabel();
$('more').onclick = () => { if (st && st.limit) net.update('state', { limit: st.limit + 30000 }); $('more').blur(); };
let sure = false;
$('again').onclick = () => {
  if (!sure) { sure = true; $('again').textContent = 'Tap again. Its points get cleared'; setTimeout(() => { sure = false; $('again').textContent = 'Replay round'; }, 3000); return; }
  sure = false; $('again').textContent = 'Replay round'; $('again').blur(); open(st.step, true);
};
// Lobby: tap a name twice to take someone out (a double, or someone who went home).
let out = '';
document.addEventListener('click', (e) => {
  const f = e.target.closest && e.target.closest('.crowd .float'); if (tv || !f || !st || cur().type !== 'lobby') return;
  const pid = f.dataset.id;
  if (e.target.closest('[data-noface]')) { out = ''; dropFace(net, pid); schedule(); return; }
  if (out === pid) { out = ''; net.remove(`players/${pid}`); dropFace(net, pid); return; }
  out = pid; schedule(); setTimeout(() => { if (out === pid) { out = ''; schedule(); } }, 4000);
});
// Sound is on unless it's muted: click to mute, drag for volume.
const drawSound = () => { $('snd').textContent = sfx.gone ? 'Sound’s on the projector' : sfx.muted || !sfx.vol ? '🔇' : '🔊'; $('snd').setAttribute('aria-pressed', String(sfx.muted)); $('vol').value = Math.round(sfx.vol * 100); };
const mute = () => { sfx.set(sfx.vol || .7, !sfx.muted); sfx.play('beep'); };
// If the browser was still holding the sound back, that click starts it. Muting something nobody could hear yet makes no sense.
$('snd').onclick = () => { if (sfx.held && !sfx.muted) setTimeout(() => sfx.play('beep'), 150); else mute(); $('snd').blur(); };
$('vol').oninput = (e) => sfx.set(e.target.value / 100, false); $('vol').onchange = (e) => { sfx.play('pop'); e.target.blur(); };
sfx.onChange(drawSound); drawSound();
$('merge').onclick = () => mergePicked();
$('back').onclick = () => back();
$('bots').onclick = () => (bots ? null : addBots());
/* ---------- the ••• menu, and the phone's two views ---------- */
const menu = (on) => { document.body.classList.toggle('menu-on', on); $('dots').setAttribute('aria-expanded', String(on)); $('note').hidden = true; };
$('dots').onclick = () => { menu(!document.body.classList.contains('menu-on')); $('dots').blur(); };
document.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('menu-on') && !e.target.closest('#sheet,#dots')) menu(false); });
$('games').addEventListener('click', () => menu(false));
$('again').addEventListener('click', () => { if (!sure) menu(false); });
// Clears every name and score in this room, so it's the last thing in the menu and asks on a screen of its own first.
$('reset').onclick = () => {
  menu(false); const n = joined().length;
  $('gate').hidden = false; $('gate').className = 'warn';
  $('gate').innerHTML = `<form><h1>Clear everything?</h1><p>This deletes every name, score, drawing and photo in this game${n ? `, for ${n === 1 ? 'the 1 player' : `all ${n} players`}` : ''}. You can’t get them back.</p><button type="button" id="keepOn">Keep the scores</button><button type="button" id="wipeAll">Clear everything</button></form>`;
  $('keepOn').onclick = () => { $('gate').hidden = true; }; $('keepOn').focus();
  $('wipeAll').onclick = async () => {
    $('wipeAll').disabled = true; bots = false; $('bots').textContent = 'Add pretend players';
    try { await reset(); $('gate').hidden = true; } catch { $('wipeAll').disabled = false; $('wipeAll').textContent = 'That didn’t work. Try again'; }
  };
};
// A link goes out through the phone's own share menu. Where there isn't one, it's copied.
async function share(title, url, btn) {
  try { if (navigator.share && small.matches) { await navigator.share({ title, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const was = btn.textContent, say = (t) => { btn.textContent = t; setTimeout(() => { btn.textContent = was; }, 2500); };
  try { await navigator.clipboard.writeText(url); say('Link copied'); } catch { say(bare(url)); }
}
const bare = (url) => url.replace(/^https?:\/\//, '').replace(/\?.*/, '');
$('keep').onclick = (e) => share('Christmas game pictures', linkTo('memories.html'), e.target);
$('cast').onclick = () => { $('note').hidden = !$('note').hidden; $('note').innerHTML = `On the computer, open<b>${esc(bare(new URL('tv', location.href).href))}</b>and type<b class="big">${roomCode()}</b>`; };
// The host can play too: their own phone screen opens over this one, and this one keeps running the game underneath.
let mine = null;
function view(play) {
  if (play && !mine) { mine = document.createElement('iframe'); mine.id = 'mine'; mine.title = 'My phone screen'; mine.allow = 'camera; screen-wake-lock'; mine.src = linkTo('./'); document.body.appendChild(mine); }
  document.body.classList.toggle('playing', play); $('vHost').setAttribute('aria-pressed', String(!play)); $('vPlay').setAttribute('aria-pressed', String(play));
}
$('vHost').onclick = () => view(false); $('vPlay').onclick = () => view(true);
small.addEventListener('change', () => { if (!small.matches) view(false); });
$('jump').innerHTML = steps.map((s, i) => `<option value="${i}">${i + 1}. ${esc(where(s))}${s.type === 'intro' ? ' (intro)' : ''}</option>`).join('');
$('jump').onchange = (e) => { open(+e.target.value); e.target.blur(); menu(false); };
document.addEventListener('keydown', (e) => {
  if (!$('gate').hidden) return; // a message is up: its own buttons only
  if (panel.on && ['Escape', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (e.key === 'Escape') panel.close(); else panel.move(e.key === 'ArrowRight' ? 1 : -1); return; }
  if (welcome.on && e.key !== 'f') { if (['ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); document.querySelector('#welcome button').click(); } return; }
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (tv) { if (e.key === 'm') mute(); if (e.key === 'f') document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); return; }
  if (e.key === 'w' && cur().type === 'lobby') return greet();
  if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; // the button handles it
  if (/^[1-9]$/.test(e.key) && cur().type === 'menu' && games[e.key - 1]) return pickGame(games[e.key - 1].id);
  if (e.key === 'g') return toMenu();
  if (e.key === 'm') return mute();
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') { e.preventDefault(); next(); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); back(); }
  if (e.key === 'f') document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
});
$('bots').hidden = !demo;
$('mode').textContent = net.live ? '' : 'Demo mode';

/* ---------- getting in ---------- */
// One message over the whole screen, with a button. was = a code box too, for a projector that has to be told what to show.
function gate(title, text, button, go, was) {
  const box = was !== undefined;
  $('gate').hidden = false; $('gate').className = '';
  $('gate').innerHTML = `<form><h1>${title}</h1><p>${text}</p>${box ? `<input id="codeIn" maxlength="4" placeholder="Code" aria-label="Code" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" value="${esc(was)}">` : ''}<button>${button}</button></form>`;
  const f = $('gate').querySelector('form'), i = $('codeIn'); if (i) { i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ''); }; i.focus(); }
  f.onsubmit = (e) => { e.preventDefault(); f.querySelector('button').disabled = true; go(i ? i.value : ''); };
}
// Landed on the projector's page but wanted to run the game? The way to the host's page is always right there.
const hostHere = `<a class="alt" href="host.html">${small.matches ? 'Host from this phone instead' : 'Host a game here instead'}</a>`;
const askCode = (title, was) => { gate(title, 'This screen only shows the game. Type the projector code from the host’s screen.', 'Show the game', showRoom, was || ''); $('gate').querySelector('form').insertAdjacentHTML('beforeend', hostHere); };
if (tv) document.body.insertAdjacentHTML('beforeend', `<div id="onlyShows"><span>This is the projector view</span>${hostHere}</div>`);
// Without leaving the page: that click is what lets the browser play sound.
let shown = false;
function showRoom(c) {
  const to = `${location.pathname}?tv=${c}`; if (shown) { location.href = to; return; }
  history.replaceState(null, '', to); begins(c).catch(stuck);
}
function stuck(e) { console.error(e); gate('That didn’t work', 'Check the internet, then try again.', 'Try again', again); }
async function begins(code = asked.get('tv')) {
  if (tv) {
    const c = (code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (net.live && !isCode(c)) { askCode(c ? 'The code has four letters' : 'Show a game here', c); return; }
    if (!(await joinRoom(c))) { askCode(`There’s no game called ${c}`, c); return; }
    shown = true; if (net.live) net.on('host', (v) => { if (!v) askCode('That game is over'); });
    // Says "I'm here" the way phones do, so the host's phone knows the sound is coming from this screen.
    // Only once it can really be heard here, and never from a phone looking on. Otherwise nobody would have sound.
    let said = false; const hello = () => { const on = sfx.playing && !small.matches; if (on || said) showOnly.set('draw/here/tv', { d: '', t: on ? net.now() : 0 }).catch(() => {}); said = on; };
    hello(); setInterval(hello, 8000); sfx.onChange(() => { drawSound(); if (sfx.playing !== said) hello(); });
  } else { await openRoom(); stayOpen(); }
  user = true; $('gate').hidden = true; listen();
}

/* ---------- data (subscribed last, so everything above is ready) ---------- */
keepAwake(); watchConnection(net); noZoom();
stayFresh(() => !!st && ['tap', 'relay'].includes(cur().type) && st.phase === 'go');
// Tell the phones which version this screen runs, and point out phones that are behind.
setInterval(() => {
  if (!user || !st || !ready()) return;
  if (st.v !== VERSION) net.update('state', { v: VERSION });
  const behind = joined().filter(([pid, p]) => p.v !== VERSION && !pid.startsWith('bot-')).map(([, p]) => p.name), el = $('behind');
  el.hidden = !behind.length; if (behind.length) el.textContent = `Please refresh your phone: ${behind.slice(0, 6).join(', ')}${behind.length > 6 ? ` and ${behind.length - 6} more` : ''}`;
}, 2000);
let begun = false;
function listen() {
  net.on('state', (v) => { arrived.add('state'); st = v; if (!v && !tv && !begun) begin(); begun = true; schedule(); });
  net.on('draw/here', (v) => { here = v || {}; });
  if (tv) net.on('spot', followSpot);
  net.on('players', (v) => { arrived.add('players'); players = tag(v || {}); schedule(); });
  watchFaces(net, () => schedule());
  net.on('points', (v) => { arrived.add('points'); points = v || {}; schedule(); });
  net.on('ans', (v) => { arrived.add('ans'); ans = v || {}; rescore(); schedule(); });
  net.on('hush', (v) => { arrived.add('hush'); hush = v || {}; if (st && st.phase === 'look') builtKey = ''; schedule(); });
  net.on('meta', (v) => { arrived.add('meta'); meta = v || {}; if (meta.peek) { showLive = !!meta.peek.on; peekLabel(); } schedule(); });
  net.on('tap', (v) => { arrived.add('tap'); taps = v || {}; tickRelay(); });
  net.on('relay', (v) => {
    if (tv && v && v.now && relay && relay.now && relay.id === v.id) Object.keys(v.now).forEach((k) => { const a = relay.now[k], b = v.now[k]; if (a && b.leg > a.leg) { boomLane(k, b.done ? 70 : 14); sfx.play(b.done ? 'bells' : 'baton'); } });
    arrived.add('relay'); relay = v; schedule();
  });
  net.on('catfix', (v) => { arrived.add('catfix'); catfix = v || {}; schedule(); });
}
// Nobody signs in. Until the room is open there's only the game's background; if that takes long, say so.
const again = () => location.reload(), slow = setTimeout(() => { if (!user && $('gate').className === 'wait') gate('Still connecting…', 'Check the internet, then try again.', 'Try again', again); }, 9000);
goOutside(() => begins().catch(stuck).then(() => clearTimeout(slow))); // out of Viber or Messenger first, into the real browser
// A projector is showing this game for as long as it keeps saying so.
if (!tv) setInterval(() => { const on = net.now() - ((here.tv || {}).t || 0) < 20000; sfx.away(on); document.body.classList.toggle('cast', on); }, 1000);
// On the projector, the sound button only shows when it's needed.
else {
  let idle = 0;
  const stir = () => { document.body.classList.add('awake'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.remove('awake'), 3000); };
  ['mousemove', 'click', 'keydown'].forEach((n) => document.addEventListener(n, stir)); stir();
}
