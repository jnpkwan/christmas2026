// Projector screen. The host is the referee: it moves the game along and writes the scores.
import QRCode from 'qrcode';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged } from 'firebase/auth';
import { net } from './net.js';
import { VERSION, stayFresh, noZoom } from './fresh.js';
import { goOutside } from './outside.js';
import { makeWelcome } from './welcome.js';
import { makeArena, makeFx, snow, flyFrom, countUp, slam, letters, calm } from './motion.js';
import { santa, flyingHat } from './santa.js';
import { sfx } from './sound.js';
import { linesOf, drawingSVG } from './draw.js';
import { makePanel } from './breakdown.js';
import { G, NAMES, SUSPENSE, holdLeft, esc, bi, duo, buildSteps, gamesOf, elvesOf, drewIn, ranking, openTie, NTH, themeOf, fmt, voteGroups, votedFor, keepAwake, watchConnection } from './common.js';
import { av, tag, watchFaces, hasFace, dropFace } from './faces.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps(), games = gamesOf(steps);
const MENU = steps.findIndex((s) => s.type === 'menu'), FINAL = steps.length - 1, TIE = FINAL - 1;
const demo = !net.live || /[?&]demo\b/.test(location.search);

let st = null, players = {}, points = {}, ans = {}, taps = {}, draws = {}, meta = {};
let builtKey = '', user = null, bots = false, firstCheck = false, pileSig = '', menuSig = '';


const fx = makeFx($('fx')), arena = makeArena((x, y) => { fx.burst(x, y); sfx.play('pop'); });
const snowHard = snow($('snow'));
let showLive = G.showLive !== false, came = {}; // came = where the floating things were when the screen changed

let drawKey = '', drawOff = null; // Spy: the round whose drawings are being followed
let raf = 0;
// Things that happen a moment later on this screen. Moving on cancels them.
let waits = []; const later = (ms, f) => waits.push(setTimeout(f, ms));
let seen = null, lastSec = -1, podium = 0; // seen = what was on screen before; podium = the finale is playing: 1 before the winner is out, 2 after
let shout = { text: '', until: 0, last: 0 }, leader = '', guests = null, hello = { text: '', until: 0 }, boardBefore = null;
function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }

const cur = () => steps[(st && st.step) || 0] || steps[0];
const joined = () => Object.entries(players).filter(([, p]) => p && p.name).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
const ansKey = () => cur().key;

// After the projector reloads, nothing moves or scores until everything has arrived.
const arrived = new Set(), ready = () => arrived.size >= 6;

/* ---------- moving the game along ---------- */
const played = (k) => [points[k], ans[k], taps[k]].some((o) => o && Object.keys(o).length) || !!(meta[k] && meta[k].done);
const wipe = (k) => ['points', 'ans', 'tap', 'draw', 'meta'].forEach((p) => net.remove(`${p}/${k}`));
// fresh = play it (again) from the top. Otherwise a round that was already played opens on its results.
function open(i, fresh) {
  if (!ready()) return;
  // Tied for a prize: one more race decides it, unless the host lets them share the place.
  if (i === TIE) i = FINAL;
  if (i === FINAL) { const t = openTie(players, points, (meta.tie || {}).ok); if (t) return startTie(t); }
  const s = steps[i], k = s.key, now = net.now();
  const base = { step: i, v: VERSION, run: (st && st.run) || newRun(), phase: 'show', t0: now, limit: 0, at: now };
  if (['tap', 'mlt', 'spy'].includes(s.type)) {
    if (!fresh && played(k)) return net.set('state', Object.assign(base, { phase: s.type === 'tap' ? 'done' : 'reveal' }, meta[k] || {}));
    wipe(k); wipe('tie'); // new points: old tiebreakers don't count any more
  }
  let m = null;
  if (s.type === 'tap') Object.assign(base, { phase: 'ready' });
  if (s.type === 'mlt') Object.assign(base, { phase: 'open', limit: G.mostLikely.seconds * 1000 });
  if (s.type === 'spy') { m = pickSpy(k); Object.assign(base, { phase: 'draw', limit: G.spy.drawSeconds * 1000 }); }
  if (m) net.set(`meta/${k}`, m);
  return net.set('state', Object.assign(base, m || {}));
}
function startTie(t) {
  net.remove('tap/tie');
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
  // The pairs marked mustPlay come up in one of the first four rounds; which one is chance.
  const must = wl.filter((i) => (G.spy.mustPlay || []).includes(G.spy.words[i][0])), now = must.length && Math.random() * Math.max(1, 4 - past.length) < 1;
  const spy = pickOne(left.length ? left : all) || null, m = { spy, pair: pickOne(now ? must : wl.length ? wl : ws), flip: Math.random() < .5 ? 1 : 0 };
  return m;
}
const words = () => { const w = G.spy.words[st.pair] || ['?', '?']; return st.flip ? { all: w[1], spy: w[0] } : { all: w[0], spy: w[1] }; };
const newRun = () => 'r' + Date.now().toString(36);

// Undercover Elf moves on by itself when everyone's done, so a Next meant for the old screen can land on the new one
// and skip the vote. Next does nothing for a moment after each change, and cutting people off takes a second press.
let nextAsk = null; // { id, at, text } = the question on the Next button
const askedNext = () => (nextAsk && nextAsk.id === `${st.at}|${st.phase}` && Date.now() - nextAsk.at < 5000 ? nextAsk : null);
// The same goes for a race that's still on, a vote that's still open, and a result that has only just come up.
let shownAt = 0; // when the phase on screen last changed by itself or with Next
function tooSoon(s, ph, now) {
  if (['reveal', 'done'].includes(ph)) return holdLeft(s, st, now) > 0 || performance.now() - shownAt < 1500;
  if (s.type === 'tap' && ph === 'ready') return now - st.at < 800; // a double press doesn't start the race
  if (s.type === 'tap' && ph === 'go') { if (now < st.t0) return true; if (now > st.t0 + st.limit) return true; return askFirst(ph, 'Race still on. End it now?'); }
  if (s.type === 'mlt' && ph === 'open') { if (now - st.t0 < 1500) return true; const n = waitingOn('vote'); return n > 0 && askFirst(ph, `${n} still voting. Show the result?`); }
  if (s.type !== 'spy' || !['draw', 'vote'].includes(ph)) return false;
  const zoom = document.querySelector('.zoom'); if (zoom) { zoom.remove(); return true; }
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
  if (!ready()) return;
  if (!st) return open(0);
  const s = cur(), ph = st.phase, now = net.now();
  if (tooSoon(s, ph, now)) return;
  if (s.type === 'tap' && ph === 'ready') return net.update('state', { phase: 'go', t0: now + 3500, limit: (s.tie ? G.tapRace.tieSeconds : G.tapRace.seconds) * 1000 });
  if (s.type === 'tap' && ph === 'go') return finishTap();
  if (s.type === 'mlt' && ph === 'open') return reveal();
  if (s.type === 'spy' && ph === 'draw') return startVote();
  if (s.type === 'spy' && ph === 'vote') return reveal();
  // The finale: Next skips ahead to the winner. After that it goes to everyone's scores.
  if (s.type === 'final' && podium) return podium === 1 ? net.update('state', { cut: true }) : endPodium();
  if (s.type === 'menu') { const g = games.find((x) => progress(x) < x.rounds.length); return g ? startGame(g) : open(FINAL); }
  if (s.type === 'board') return open(MENU); // a game is over: back to the picker
  if (st.step + 1 < steps.length) return open(st.step + 1);
}
function back() {
  if (!st) return;
  if (!st.step) return greet();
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
  if (!st || cur().type === 'menu') return;
  const s = cur(), g = s.type !== 'board' && s.type !== 'intro' && games.find((x) => x.id === s.game);
  const cutShort = ['ready', 'go', 'open', 'draw', 'vote'].includes(st.phase);
  const n = g ? progress(g) - (cutShort && played(s.key) ? 1 : 0) : 0;
  if (cutShort && !s.tie) wipe(s.key);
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
    const tag = armedGame === g.id ? 'Tap again to replay and clear its scores' : done ? '✓ Played' : n ? `${n} of ${all} played. Carry on` : `${all} rounds`;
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
  const s = cur(); if (!ready() || !st || st.phase !== 'reveal' || !['mlt', 'spy'].includes(s.type)) return;
  const sig = st.at + JSON.stringify(good(s.key)); if (sig === scored) return;
  const again = scored.startsWith(String(st.at)); scored = sig; if (!again) return;
  if (s.type === 'mlt') scoreVotes(); else { scoreSpy(); const got = verdict(); if (got !== st.got) { net.update(`meta/${s.key}`, { got }); net.update('state', { got }); } builtKey = ''; }
}
// A reveal remembers when it happened, so opening the round again later shows the same answers.
function showAnswers(score) {
  const k = cur().key, end = net.now() + 250; st = Object.assign({}, st, { phase: 'reveal', end }); scored = st.at + JSON.stringify(good(k));
  score(); const more = cur().type === 'spy' ? { end, got: verdict() } : { end };
  net.update(`meta/${k}`, more); return net.update('state', { phase: 'reveal', ...more });
}
function tally(a) { const t = {}; Object.entries(a || {}).forEach(([pid, v]) => { if (v && v.c && v.c !== pid) t[v.c] = (t[v.c] || 0) + 1; }); return t; }
// Caught = the impostor has more votes than anyone else. A tie lets them slip away.
function spyCaught(t, elf) { const mine = t[elf] || 0; return mine > 0 && Object.values(t).filter((v) => v >= mine).length <= elvesOf(st).length; }

// How the round ended, decided once here and sent along with the reveal, so the impostor's phone always says the same as this screen.
function verdict() { const t = tally(good(cur().key)), elves = elvesOf(st); return !Object.keys(t).length ? 'none' : elves.length && elves.every((e) => spyCaught(t, e)) ? 'caught' : 'away'; }
const STAMP = { none: 'Walay niboto!', caught: 'Dakop ka!', away: 'Nakalusot!' };

function reveal() { return showAnswers(cur().type === 'mlt' ? scoreVotes : scoreSpy); }
function scoreSpy() {
  const k = cur().key, a = good(k), t = tally(a), pts = {}, elves = elvesOf(st);
  Object.entries(a).forEach(([pid, v]) => { if (!elves.includes(pid) && elves.includes(v.c)) pts[pid] = G.spy.catchPoints; });
  // Getting away only counts if the spy is still here and somebody actually voted.
  elves.forEach((e) => { if (players[e] && Object.keys(t).length && !spyCaught(t, e)) pts[e] = G.spy.escapePoints; });
  net.set(`points/${k}`, Object.keys(pts).length ? pts : null);
}

// Everyone who picked the top person scores.
function scoreVotes() {
  const s = cur(), pts = {};
  voteGroups(good(s.key), players).filter((g) => g.top).forEach((g) => g.items.forEach((it) => { pts[it.pid] = G.mostLikely.points; }));
  net.set(`points/${s.key}`, Object.keys(pts).length ? pts : null);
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

const wiping = () => /[?&]newgame\b/.test(location.search);
async function reset() {
  await net.clear(['pics', 'here', ...steps.filter((s) => s.type === 'spy').map((s) => s.key)]);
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
  if (s.type === 'tap' && st.phase === 'go') { tickRace(now); if (now > st.t0 + st.limit + 1200) finishTap(); /* the last whacks need a moment to arrive */ }
  const n = joined().length, k = ansKey();
  const alive = Object.keys(ans[k] || {}).filter((pid) => players[pid]).length;
  if (s.type === 'mlt' && st.phase === 'open' && (left <= 0 || (alive && !waitingOn('vote')))) reveal(); // a locked phone doesn't hold everyone up
  // Phones send lines as they're drawn; the extra moment lets the last one arrive.
  if (s.type === 'spy' && st.phase === 'draw' && (now > st.t0 + st.limit + 1500 || (n && doneCount() && !waitingOn('draw')))) startVote();
  // Time's up and nobody voted: something held them up, so they get another 30 seconds instead of the answer.
  if (s.type === 'spy' && st.phase === 'vote' && left <= 0 && !alive) net.update('state', { limit: st.limit + 30000 });
  else if (s.type === 'spy' && st.phase === 'vote' && now > st.t0 + 5000 && (left <= 0 || (alive && !waitingOn('vote')))) reveal();
  nextLabel();
  if (bots) botTick(s, now);
}, 250);
// The last five seconds tick, on every timer.
function lastSeconds(s, left) {
  const sec = Math.ceil(left / 1000), on = st.limit && ['open', 'draw', 'vote', 'go'].includes(st.phase) && net.now() >= st.t0;
  if (!on || sec === lastSec) return;
  const was = lastSec; lastSec = sec;
  if (sec > 0 && sec <= 5) { sfx.play('tick'); const t = $('timer'); if (t && !$('timerWrap').hidden && !calm) t.animate([{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }
  if (!sec && was > 0 && s.type === 'tap') sfx.play('time');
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
const greeted = () => { try { return localStorage.getItem('crewgame-greeted'); } catch { return ''; } };
let greetAgain = false, gone = ''; // gone = the night it was closed for, when this browser can't remember it
const welcome = makeWelcome(() => { greetAgain = false; try { localStorage.setItem('crewgame-greeted', st.run); } catch { gone = st.run; } welcome.show(false); schedule(); });
function greet() { greetAgain = true; schedule(); }

function render() {
  if (!user) return;
  const s = cur();
  // Only ever over the lobby. Once a game is going, a refresh lands back in the game.
  if (s.type !== 'lobby') greetAgain = false;
  welcome.show(!!st && s.type === 'lobby' && !wiping() && (greetAgain || (greeted() !== st.run && gone !== st.run)));
  if (welcome.on) { $('where').textContent = 'Welcome'; snowHard(true); return; }
  followDrawing(st && s.type === 'spy' ? `${s.key}` : '');
  const key = st ? `${st.run}|${st.step}|${st.phase}|${st.at || 0}|${st.cut ? 1 : ''}|${s.type === 'tap' && ['ready', 'go'].includes(st.phase) ? racers().length : ''}` : 'none';
  if (key !== builtKey) { builtKey = key; build(s); }
  live(s);
  $('where').textContent = where(s);
  const j = $('jump'); if (st && document.activeElement !== j) j.value = String(st.step);
}

function where(s) {
  if (s.type === 'lobby') return 'Lobby';
  if (s.type === 'menu') return 'Pick a game';
  if (s.type === 'intro') return s.title;
  if (s.tie) return 'Tiebreaker';
  if (s.type === 'tap') return `${NAMES.tap} · ${s.n} of ${s.of} · ${s.level.name}`;
  if (s.type === 'spy') return `${NAMES.spy} · ${s.n} of ${s.of}`;
  if (s.type === 'mlt') return `${NAMES.mlt} · ${s.n} of ${s.of}`;
  if (s.type === 'board') return 'Leaderboard';
  return 'Final';
}

function build(s) {
  const el = $('stage'); el.scrollTop = 0; // on a phone the last screen may have been scrolled
  came = arena.where(); arena.clear();
  const ph = st ? st.phase : 'show', was = seen, moved = !!(st && was && (was.step !== st.step || was.at !== st.at));
  if (was && !moved && was.phase !== ph) shownAt = performance.now();
  seen = st ? { step: st.step, at: st.at, phase: ph } : null;
  waits.forEach(clearTimeout); waits = []; sfx.stop(); podium = 0; lastSec = -1; shout.until = 0; hello.until = 0; count.last = null;
  if (moved || !was) leader = '';
  const hold = calm ? 0 : holdLeft(s, st, net.now()), justDone = !!(was && !moved && was.phase === 'go' && ph === 'done');
  snowHard(s.type === 'lobby'); if (moved && was.step !== st.step) { fx.gust(); if (s.type !== 'intro') sfx.play('whoosh'); }
  document.body.dataset.type = s.type;
  document.body.dataset.theme = themeOf(s);
  if (s.type === 'lobby') {
    el.innerHTML = `<div class="lobby">
      <div class="join"><p class="eyebrow"><b>${esc(G.place.name)}</b></p><h1>${duo('Kuhaa ang inyong phone!', 'Kunin ang phone!')}</h1>
        <div class="qr" id="qr"></div><p class="url" id="url"></p>
        ${net.live ? '' : '<p class="demo-note">Demo mode: ablihi ni nga link sa laing tab para moapil.</p>'}</div>
      <div class="crowd"><p class="count-all" id="joinCount"></p><div class="arena" id="arena"></div></div></div>`;
    const url = new URL('./', location.href).href;
    $('url').textContent = url.replace(/^https?:\/\//, '');
    QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#0A0B1E', light: '#FFFFFF' } }).then((svg) => { if ($('qr')) $('qr').innerHTML = svg; });
  } else if (s.type === 'menu') {
    armedGame = '';
    el.innerHTML = `<div class="menu"><h1>Unsa’y next?</h1><div class="picker" id="picker"></div>
      <div class="menu-row"><button type="button" data-go="board">Leaderboard</button><button type="button" data-go="final">Crown the winner</button></div></div>`;
    drawMenu();
  } else if (s.type === 'intro') {
    el.innerHTML = `<div class="intro"><div class="big-emoji">${s.emoji}</div><h1>${esc(s.title)}</h1><p class="lede">${bi(s.line)}</p></div>`;
    letters(el.querySelector('h1')); if (moved) { fx.shower(s.emoji); sfx.play('start'); }
  } else if (s.type === 'tap' && ph === 'ready') {
    // One centered poster: the Santas to look for, the rule, the levels.
    const rs = racers(), bare = s.level.bare, hole = (hat, i, word) => `<figure style="--n:${i}"><div class="pit"><span>${santa(hat)}</span></div>${word ? `<figcaption class="${hat ? 'yes' : 'no'}">${word}</figcaption>` : ''}</figure>`;
    // Hard only: this one comes up in a hat, then whips it off.
    const trick = `<figure class="trick"><div class="tw"><div class="pit"><span><i>${santa(false)}</i><i class="on">${santa(true)}</i></span></div>${flyingHat}</div><figcaption><b class="yes">Hapak!</b><b class="no">Ulahi na!</b></figcaption></figure>`;
    el.innerHTML = `<div class="poster"><div class="pits">${s.tie ? rs.slice(0, 5).map(([, p]) => `<figure class="duel"><i>${av(p)}</i><figcaption>${esc(p.name)}</figcaption></figure>`).join('<em>vs</em>') : bare ? hole(true, 0, 'Hapak!') + hole(false, 1, 'Ayaw!') + (s.level.fakes ? trick : '') : [0, 1, 2].map((i) => hole(true, i)).join('')}</div>
      <h1>${s.tie ? 'Tiebreaker!' : `Round ${s.n}: ${esc(s.level.name)}`}</h1><p class="lede">${s.tie ? `Tabla sa ${NTH[st.tp || 1]}! Usa na lang ka race.` : bi(s.level.rule)}</p>
      <div class="levels${s.tie ? '' : ' nums'}">${s.tie ? `<button type="button" data-share>🤝 Tunga na lang sa ${NTH[st.tp || 1]}</button>` : steps.map((x, i) => (x.type === 'tap' && !x.tie ? `<button type="button" data-level="${i}" class="${x === s ? 'on' : ''}">${played(x.key) && x !== s ? '✓' : x.n}</button>` : '')).join('')}</div>
      <p class="hint">${rs.length ? 'Press Next para magsugod' : 'Wala pay niapil'}</p></div>`;
  } else if (s.type === 'tap') {
    const rs = racers();
    const cols = rs.length > 12 ? 2 : 1;
    el.innerHTML = `<div class="race"><div class="race-head"><h2>${s.tie ? '⚡ Tiebreaker' : `${NAMES.tap} <span>${s.n} of ${s.of}</span>`}</h2><p class="race-msg" id="raceMsg"></p><div class="count" id="count"></div></div>
      <div class="lanes" style="--rows:${Math.ceil(rs.length / cols) || 1};--cols:${cols}">${rs.map(([pid, p]) => `<div class="lane" id="lane-${esc(pid)}"><span class="ln">${esc(p.name)}</span><div class="track"><div class="run"><span class="racer" id="r-${esc(pid)}"><i>${av(p)}</i></span></div></div><span class="lt" id="lt-${esc(pid)}"></span></div>`).join('')}</div></div>`;
    if (ph === 'done') showRaceResult(justDone);
  } else if (s.type === 'mlt') {
    el.innerHTML = ph === 'open' ? `<div class="q live"><p class="eyebrow"><b>${NAMES.mlt}</b> Round ${s.n} of ${s.of} <span class="tally"><b id="inCount">0</b> na ang niboto</span></p><h1 class="prompt">${bi(s.prompt)}</h1><div class="arena" id="arena"></div></div>`
      : `<div class="q live"><p class="eyebrow"><b>${NAMES.mlt}</b> Round ${s.n} of ${s.of}</p><h1 class="prompt">${bi(s.prompt)}</h1><div class="piles" id="piles"></div></div>`;
    if (ph === 'reveal') {
      if (hold) $('piles').classList.add('hold');
      drawPiles(came);
      if (!hold) later(1300, () => boom('.pile.top .ph'));
      else suspense(hold, () => { const b = $('piles'), n = b.children.length; b.classList.replace('hold', 'rel'); later(Math.min(n - 1, 8) * 110 + 250, () => { sfx.play('hit'); boom('.pile.top .ph', 60, 1.8); }); later(2600, () => b.classList.remove('rel')); });
    } else countIn();
  } else if (s.type === 'spy') {
    const head = `<p class="eyebrow"><b>${NAMES.spy}</b> Round ${s.n} of ${s.of}</p>`;
    if (ph === 'draw') {
      el.innerHTML = `<div class="q live"><p class="eyebrow"><b>${NAMES.spy}</b> Round ${s.n} of ${s.of} <span class="tally"><b id="inCount">0</b> na ang nahuman</span></p><h1 class="prompt">${duo('I-drawing ang word sa imong phone!', 'I-drawing ang word sa phone mo!')}</h1>
        <p class="lede">${bi({ t: 'Isa sa inyo ang iba ang word. Bawal sumilip! 🤫', b: 'Usa sa inyo ang lahi og word. Ayaw’g lili!' })}</p><div class="arena" id="arena"></div></div>`;
      countIn();
    } else if (ph === 'vote') {
      el.innerHTML = `<div class="q live"><p class="eyebrow"><b>${NAMES.spy}</b> Round ${s.n} of ${s.of} <span class="tally"><b id="inCount">0</b> na ang niboto</span></p><h2 class="prompt sm spyq">Kinsa ang impostor? <small>I-click ang drawing para modako</small></h2><div class="gallery" id="gallery"></div></div>`;
      gallery();
      flyFrom([...document.querySelectorAll('.gallery figure')], (e) => came[e.dataset.p]);
    } else {
      const elves = elvesOf(st), sp = players[st.spy], w = words(), t = tally(good(s.key)), got = verdict();
      const rows = Object.entries(t).filter(([pid]) => players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([pid, v]) => ({ label: `${av(players[pid])} ${esc(players[pid].name)}${elves.includes(pid) ? ' 🧝' : ''}`, v, valText: `${v} boto`, color: elves.includes(pid) ? 'var(--barfill)' : 'var(--dim)' }));
      const bars = `<div class="bars" id="bars">${rows.length ? barsHTML(rows, rows[0].v) : ''}</div>`;
      el.innerHTML = `<div class="unmask"><div class="card big draws">${drawingSVG(linesOf((draws[s.key] || {})[st.spy]))}</div>
        <div>${head}<h1>${sp ? `Si ${av(sp)} ${esc(sp.name)}` : 'Nihawa na'} ang impostor!</h1>
        <p class="stamp">${STAMP[got]}</p>
        <p class="lede">Word sa tanan: <b>${esc(w.all)}</b>. Word sa impostor: <b>${esc(w.spy)}</b>.</p>${bars}</div></div>`;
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
  box.classList.add('hold'); g.className = 'guess'; g.innerHTML = `<h2>Ang impostor kay si…</h2><div><i></i><b></b></div>`; box.appendChild(g);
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
    <div class="blk"><em>${['1st', '2nd', '3rd'][i]}</em><strong>${L.length ? fmt(L[0].score) : '&nbsp;'}</strong><b class="${L.length > 1 ? 'many' : ''}">${names(L) || '&nbsp;'}</b><span>${L.length ? 'points' : '&nbsp;'}</span></div></div>`; };
  box.innerHTML = `<div class="podium"><h2>${any ? '' : 'Wala pay score!'}</h2><div class="steps">${[1, 0, 2].map(pod).join('')}</div><div class="floor"></div></div>`;
  const h = box.querySelector('h2'), say = (t) => { h.textContent = t; if (!calm) h.animate([{ transform: 'scale(1.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], 350); }, champ = G3[0].length > 1 ? 'Sila ang champions!' : any ? `Champion si ${G3[0][0].p.name}!` : '';
  const up = (i, fall) => { const e = box.querySelector(`.p${i}`); e.classList.add('on'); if (fall && !calm) e.querySelectorAll('.fig').forEach((f, n) => f.animate([{ transform: 'translateY(-90vh)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .55, easing: 'ease-out' }, { transform: 'translateY(-9%)', offset: .74, easing: 'ease-in' }, { transform: 'none' }], { duration: 850, delay: n * 110, fill: 'backwards' })); };
  buildPodium.list = () => {
    box.innerHTML = `<h1 class="all">Final scores</h1><div class="bars two" id="bars"></div>`; boardBars(null, true);
  };
  if (!play) { [1, 2, 3].forEach((i) => up(i)); podium = 2; if (any) { h.textContent = champ; fx.rain(true); if (loud) sfx.play('fanfare'); later(300, () => boom('.p1 .figs', 90, 2)); } return; }
  podium = 1;
  const at = [[3, '3rd place…', 300, 1500], [2, '2nd place…', 2800, 4000], [1, G3[0].length > 1 ? 'Ug ang mga nakadaog kay sila si…' : 'Ug ang nakadaog kay si…', 5300, SUSPENSE.final]];
  at.forEach(([i, t, a, b]) => { if (!G3[i - 1].length) return; later(a, () => { say(t); sfx.roll(b - a); }); later(b, () => { up(i, true); if (i > 1) { later(470, () => { sfx.play('hit'); boom(`.p${i} .figs`, 30, 1.2); }); return; } podium = 2; say(champ); sfx.play('fanfare'); fx.rain(true); [450, 1100, 1800].forEach((w) => later(w, () => boom('.p1 .figs', 90, 2))); }); });
}
// Next, once the winner is out: everyone's scores.
function endPodium() { if (podium !== 2) return; podium = 0; waits.forEach(clearTimeout); waits = []; buildPodium.list(); }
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
  // On a phone too many cards would shrink to stamps, so they keep a readable size and the screen scrolls.
  const least = innerWidth <= 700 || innerHeight <= 480 ? W / (W > 500 ? 7 : 4) - 13 : 0;
  box.classList.toggle('roll', size < least); size = Math.max(size, least);
  box.style.setProperty('--s', `${Math.floor(size)}px`); box.style.setProperty('--l', `${Math.floor(label)}px`);
}
// A last line that arrives late still gets onto its card.
function fillCards() { document.querySelectorAll('.gallery .card').forEach((c) => { const h = paper(c.dataset.d); if (c._h !== h) { c._h = h; c.innerHTML = h; } }); }
addEventListener('resize', fitGallery);
// Click a drawing to enlarge it. Click again to go back.
document.addEventListener('click', (e) => {
  const box = $('gallery'); if (!box || !e.target.closest || e.target.closest('.bar-ctl')) return;
  const open = document.querySelector('.zoom'), f = e.target.closest('.gallery figure');
  if (open) { open.remove(); return; }
  if (!f || !players[f.dataset.p]) return;
  const pid = f.dataset.p, p = players[pid], z = document.createElement('div'); z.className = 'zoom';
  z.innerHTML = `<div class="card draws">${paper(pid)}</div><h2>${av(p)} ${esc(p.name)}</h2>`; box.appendChild(z);
});

// Parts that change while a screen is up: lobby names, answer counts.
function live(s) {
  if (s.type === 'lobby' && $('joinCount')) {
    const list = joined();
    const fresh = guests && list.filter(([pid]) => !guests.has(pid)).pop(); guests = new Set(list.map(([pid]) => pid));
    if (fresh) { hello = { text: ` · 👋 Naa na si ${fresh[1].name}!`, until: performance.now() + 2200 }; sfx.play('sparkle'); later(2250, schedule); if (!calm) $('joinCount').animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
    $('joinCount').textContent = list.length ? `${list.length} na ang niapil${performance.now() < hello.until ? hello.text : ''}` : 'Naghulat sa unang player…';
    arena.set($('arena'), list.map(([pid, p]) => ({ id: pid, cls: 'pill', html: out === pid ? `<i>✕</i><b>Tap again to remove ${esc(p.name)}${hasFace(pid) ? ' <u data-noface>Only the photo</u>' : ''}</b>` : `<i>${av(p)}</i><b>${esc(p.name)}</b>` })));
  }
  if (s.type === 'menu') { const sig = games.map(progress).join(); if (sig !== menuSig) { menuSig = sig; drawMenu(); } }
  if ($('gallery') && [...$('gallery').querySelectorAll('figure')].map((f) => f.dataset.p).join() !== artists().map(([pid]) => pid).join()) gallery(); // someone came or went during the vote
  const ic = $('inCount');
  if (ic) {
    const had = ic.textContent; ic.textContent = s.type === 'spy' && st.phase === 'draw' ? doneCount() : Object.keys(good(s.key)).length;
    if (had !== ic.textContent && !calm) ic.animate([{ transform: 'scale(1.8)' }, { transform: 'none' }], { duration: 350, easing: 'ease-out' });
  }
  // Whose vote it was stays secret.
  if ($('arena') && s.type === 'mlt') arena.set($('arena'), Object.entries(ans[s.key] || {}).filter(([pid, v]) => players[pid] && v && v.c)
    .map(([pid, v]) => ({ id: pid, cls: 'pill word', html: `<b>${showLive ? `${av(players[v.c])} ${esc(votedFor(v, players))}` : '…'}</b>` })));
  if ($('arena') && s.type === 'spy') {
    arena.set($('arena'), Object.entries(draws[s.key] || {}).filter(([pid, v]) => players[pid] && v && v.done).map(([pid, v]) => (showLive
      ? { id: pid, cls: 'snap', html: `<div class="card">${drawingSVG(linesOf(v))}</div><b>${av(players[pid])} ${esc(players[pid].name)}</b>` }
      : { id: pid, cls: 'pill', html: `<i>${av(players[pid])}</i><b>${esc(players[pid].name)} 🎨</b>` })));
  }
  fillCards(); tickPanel();
  $('games').textContent = s.game && s.type !== 'board' && s.type !== 'intro' ? 'End game' : 'Games';
  $('again').hidden = !(st && !s.tie && ['mlt', 'spy', 'tap'].includes(s.type) && ['reveal', 'done'].includes(st.phase));
  $('peek').hidden = !(st && ((s.type === 'mlt' && st.phase === 'open') || (s.type === 'spy' && st.phase === 'draw')));
  if (st && st.phase === 'reveal' && s.type === 'mlt' && voteSig(s) !== pileSig) drawPiles();
}

/* ---------- Most Likely To: the votes fly into one pile per person ---------- */
const voteSig = (s) => JSON.stringify([s.key, good(s.key)]);
function drawPiles(from) {
  const s = cur(), box = $('piles'); if (!box) return;
  pileSig = voteSig(s); const gs = voteGroups(good(s.key), players);
  box.innerHTML = gs.length ? gs.map((g, i) => `<div class="pile${g.top ? ' top' : ''}" style="--i:${i};--r:${Math.min(gs.length - 1 - i, 8)}"><div class="ph">${g.top ? '<u>👑</u>' : ''}<i>${g.who ? av(players[g.who]) : '👋'}</i><b>${esc(g.name)}</b><em>${g.items.length}</em></div>
    <div class="ws">${g.items.map((it) => `<span data-w="${esc(it.pid)}">💛</span>`).join('')}</div></div>`).join('') : '<p class="lede">Walay niboto!</p>';
  fitPiles();
  if (from) flyFrom([...box.querySelectorAll('[data-w]')], (e) => from[e.dataset.w]);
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
  const every = ranking(players, points), rk = all ? every : every.slice(0, 10), rows = Math.max(5, Math.ceil(rk.length / 2)), max = Math.max(1, ...rk.map((r) => r.score));
  $('bars').innerHTML = barsHTML(rk.map((r) => ({ label: `<span class="rk">${(r.score && ['🥇', '🥈', '🥉'][r.place - 1]) || `${r.place}.`}</span> ${av(r.p)} ${esc(r.p.name)}`, v: r.score, count: true, pid: r.pid })), max);
  $('bars').style.setProperty('--rows', rows); $('bars').classList.toggle('many', rows > 6);
  if (rk.some((r) => r.score)) $('bars').insertAdjacentHTML('afterend', '<p class="hint bd-hint">I-click ang ngalan para makita asa gikan ang points</p>');
  boardBefore = points; if (!before || !climb(rk, before)) race();
}
/* ---------- one player's points, shown to the room ---------- */
const panel = makePanel(() => ({ room: true, steps, st, players, points, ans, meta, taps }), true);
let panelAt = '';
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-who]'); if (b) { panelAt = `${st.step}|${st.at}`; panel.open(b.dataset.who); } });
function tickPanel() { if (!panel.on) return; if (!st || panelAt !== `${st.step}|${st.at}`) panel.close(); else panel.draw(); }
function race() { countUp(document.querySelectorAll('[data-n]')); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.bt i').forEach((i) => i.classList.add('go')))); }

// Tap race: every player's avatar moves with the Santas they've whacked.
function placeRacers(rs) {
  const best = Math.max(12, rs.length ? rs[0].n : 0) * 1.06;
  rs.forEach((r) => { const e = $(`r-${r.pid}`), l = $(`lt-${r.pid}`); if (e) e.style.left = `${(r.n / best) * 100}%`; if (l) l.textContent = r.n; });
}
function tickRace(now) {
  const rs = raceStandings(), c = $('count'), m = $('raceMsg'), toGo = st.t0 - now;
  placeRacers(rs);
  const was = c && c.textContent;
  if (c) c.textContent = toGo > 0 ? Math.ceil(toGo / 1000) : Math.max(0, Math.ceil((st.t0 + st.limit - now) / 1000));
  count(toGo);
  if (c && was !== c.textContent && (toGo > 0 || +c.textContent <= 5)) c.animate([{ transform: 'scale(2)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  document.body.classList.toggle('racing', toGo <= 0 && now < st.t0 + st.limit);
  if (toGo < -1500 && rs[1] && rs[0].n > rs[1].n) newLeader(rs[0].pid, `${av(rs[0].p)} ${esc(rs[0].p.name)} na ang nag-una!`);
  if (toGo <= 0) kickSnow(rs.slice(0, 6).map((r) => [r.n, $(`r-${r.pid}`)]));
  const say = toGo > 0 ? 'Ready na…' : now >= st.t0 + st.limit ? 'Time’s up!' : shouting() ? shout.text : rs[0] && rs[0].n ? `${av(rs[0].p)} ${esc(rs[0].p.name)} ang nag-una` : 'Hapaka si Santa!';
  if (m && m._h !== say) { m._h = say; m.innerHTML = say; }
}
// Snow behind whoever moved since the last look.
function kickSnow(L) { if (calm) return; L.forEach(([n, e]) => { if (!e) return; if (e._s !== undefined && e._s !== n) { const r = e.getBoundingClientRect(); fx.spray(r.left + r.width * .2, r.bottom - 4); } e._s = n; }); }
function showRaceResult(live) {
  document.body.classList.remove('racing');
  const rs = raceStandings(); placeRacers(rs);
  // Close enough to need the camera.
  if (live && !calm && rs[1] && rs[1].n && rs[0].n - rs[1].n <= Math.max(1, rs[0].n * .05)) {
    $('raceMsg').textContent = '📸 Dikit kaayo!'; slam($('stage'), '📸 Dikit kaayo!', 1500, 'full words'); sfx.roll(1500); later(1500, () => showRaceResult()); later(1510, () => sfx.play('bells')); return;
  }
  if (live) sfx.play(rs[0] && rs[0].n ? 'bells' : 'time');
  // People with the same count share a place.
  const marks = [...new Set(rs.map((r) => r.n))].filter(Boolean).slice(0, 3);
  later(350, () => document.querySelectorAll('.lane.won .racer').forEach((e) => { const q = e.getBoundingClientRect(); fx.burst(q.left + q.width / 2, q.top + q.height / 2, 60, 1.8); }));
  rs.forEach((r) => { const i = marks.indexOf(r.n), l = $(`lt-${r.pid}`), q = $(`lane-${r.pid}`); if (i >= 0 && l) l.textContent = `${['🥇', '🥈', '🥉'][i]} ${r.n}`; if (i === 0 && q) q.classList.add('won'); });
  const w = rs.filter((r) => r.n && r.n === marks[0]);
  if (cur().tie) {
    const p = st.tp || 1, at = (r) => p + rs.filter((q) => q.n > r.n).length, level = rs.filter((r) => at(r) <= 3 && rs.filter((q) => q.n === r.n).length > 1), one = w.length === 1;
    $('raceMsg').innerHTML = `${one ? `${av(w[0].p)} <b>${esc(w[0].p.name)}</b> ${p === 1 ? 'ang nakadaog' : `ang ${NTH[p]}`}!` : ''}${level.length ? `${one ? ' ' : ''}Tabla gihapon${one ? ` sa ${NTH[Math.min(...level.map(at))]}` : ''}! Press Next para usbon.` : ''}`; return;
  }
  $('raceMsg').innerHTML = w.length ? `Daog: ${w.slice(0, 2).map((r) => `${av(r.p)} <b>${esc(r.p.name)}</b>`).join(' & ')}${w.length > 2 ? ` + ${w.length - 2}` : ''}!` : 'Walay nakahapak ni Santa!';
}

// A burst from the middle of something on screen.
function boom(sel, n = 40, power = 1.5) { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, n, power); }

/* ---------- pretend players for demo mode ---------- */
const BOT_LINES = ['100,20 40,150 160,150 100,20', '90,150 90,180 110,180 110,150', '60,60 140,60 140,150 60,150 60,60', '100,30 120,80 175,85 132,118 148,172 100,140 52,172 68,118 25,85 80,80 100,30', '40,100 160,100', '100,40 130,60 130,90 100,110 70,90 70,60 100,40'];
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
    if (s.type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit) {
      const m = (botMem[s.key + st.at] = botMem[s.key + st.at] || {});
      m[pid] = (m[pid] || 0) + (seed * .35 + .2);
    }
  });
  if (s.type === 'tap' && st.phase === 'go' && now >= st.t0 && now <= st.t0 + st.limit + 300) {
    const m = botMem[s.key + st.at] || {}; const up = {}; Object.entries(m).forEach(([pid, v]) => { up[pid] = Math.floor(v); }); net.update(`tap/${s.key}`, up);
  }
}

/* ---------- controls ---------- */
$('next').onclick = () => { next(); $('next').blur(); };
$('games').onclick = () => toMenu();
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-game],[data-go],[data-level],[data-share]'); if (!b) return;
  if (b.dataset.level) return open(+b.dataset.level);
  if ('share' in b.dataset) return shareTie();
  if (b.dataset.game) return pickGame(b.dataset.game);
  open(b.dataset.go === 'final' ? FINAL : steps.findIndex((s) => s.key === 'b-now'));
});
$('peek').onclick = () => { showLive = !showLive; peekLabel(); $('peek').blur(); schedule(); };
const peekLabel = () => { $('peek').textContent = showLive ? 'Answers showing' : 'Answers hidden'; };
peekLabel();
$('more').onclick = () => { if (st && st.limit) net.update('state', { limit: st.limit + 30000 }); $('more').blur(); };
let sure = false;
$('again').onclick = () => {
  if (!sure) { sure = true; $('again').textContent = 'Tap again. Its points get cleared'; setTimeout(() => { sure = false; $('again').textContent = 'Replay round'; }, 3000); return; }
  sure = false; $('again').textContent = 'Replay round'; $('again').blur(); sheet(false); open(st.step, true);
};
// Lobby: tap a name twice to take someone out (a double, or someone who went home).
let out = '';
document.addEventListener('click', (e) => {
  const f = e.target.closest && e.target.closest('.crowd .float'); if (!f || !st || cur().type !== 'lobby') return;
  const pid = f.dataset.id;
  if (e.target.closest('[data-noface]')) { out = ''; dropFace(net, pid); schedule(); return; }
  if (out === pid) { out = ''; net.remove(`players/${pid}`); dropFace(net, pid); return; }
  out = pid; schedule(); setTimeout(() => { if (out === pid) { out = ''; schedule(); } }, 4000);
});
// Sound: click to mute, drag for volume. Browsers keep it off until the first click or key.
const drawSound = () => { $('snd').textContent = sfx.muted || !sfx.vol ? '🔇' : sfx.waiting ? '🔈 Click for sound' : '🔊'; $('snd').setAttribute('aria-pressed', String(sfx.muted)); $('vol').value = Math.round(sfx.vol * 100); };
let asleep = true; $('snd').addEventListener('pointerdown', () => { asleep = $('snd').textContent.includes('Click'); }, true);
const mute = () => { sfx.set(sfx.vol || .7, !sfx.muted); sfx.play('beep'); };
$('snd').onclick = () => { if (asleep && !sfx.muted) { asleep = false; setTimeout(() => sfx.play('beep'), 150); } else mute(); $('snd').blur(); };
$('vol').oninput = (e) => sfx.set(e.target.value / 100, false); $('vol').onchange = (e) => { sfx.play('pop'); e.target.blur(); };
sfx.onChange(drawSound); drawSound();
$('back').onclick = () => back();
// On a phone the rarer controls open from •••. Anything that finishes a job closes them again; the ones that ask twice stay open.
const sheet = (on) => { document.body.classList.toggle('menu-on', on); $('dots').setAttribute('aria-expanded', String(on)); };
$('dots').onclick = () => sheet(!document.body.classList.contains('menu-on'));
document.addEventListener('click', (e) => { if (!e.target.closest || e.target.closest('#dots,#snd,#vol,#jump,#again,#reset')) return; sheet(false); });
$('bots').onclick = () => (bots ? null : addBots());
let armed = false;
// Wiping everything is only possible from host.html?newgame, so it can't be hit by accident. Once it's done, the button goes away.
if (!wiping()) $('reset').remove(); else $('reset').hidden = false;
if ($('reset')) $('reset').onclick = () => {
  if (!armed) { armed = true; $('reset').textContent = 'Tap again to wipe everything'; setTimeout(() => { armed = false; if ($('reset')) $('reset').textContent = 'New game'; }, 3000); return; }
  armed = false; $('reset').textContent = 'New game'; bots = false; $('bots').textContent = 'Add pretend players'; reset();
  history.replaceState(null, '', location.pathname); $('reset').remove();
};
$('jump').innerHTML = steps.map((s, i) => `<option value="${i}">${i + 1}. ${esc(where(s))}${s.type === 'intro' ? ' (intro)' : ''}</option>`).join('');
$('jump').onchange = (e) => { sheet(false); open(+e.target.value); e.target.blur(); };
document.addEventListener('keydown', (e) => {
  if (panel.on && ['Escape', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (e.key === 'Escape') panel.close(); else panel.move(e.key === 'ArrowRight' ? 1 : -1); return; }
  if (welcome.on && e.key !== 'f') { if (['ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); document.querySelector('#welcome button').click(); } return; }
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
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
  if (u && !firstCheck) { firstCheck = true; let seen = false; net.on('state', (v) => { if (seen) return; seen = true; if (!v) begin(); }); }
  builtKey = ''; schedule();
});
$('signin').onclick = () => signIn().catch((e) => { $('gateMsg').textContent = e.message; });

/* ---------- data (subscribed last, so everything above is ready) ---------- */
goOutside(true); // out of Viber or Messenger, into the real browser
keepAwake(); watchConnection(net); noZoom();
stayFresh(() => !!st && cur().type === 'tap' && st.phase === 'go');
// Tell the phones which version this screen runs, and point out phones that are behind.
setInterval(() => {
  if (!user || !st || !ready()) return;
  if (st.v !== VERSION) net.update('state', { v: VERSION });
  const behind = joined().filter(([pid, p]) => p.v !== VERSION && !pid.startsWith('bot-')).map(([, p]) => p.name), el = $('behind');
  el.hidden = !behind.length; if (behind.length) el.textContent = `Please refresh your phone: ${behind.slice(0, 6).join(', ')}${behind.length > 6 ? ` and ${behind.length - 6} more` : ''}`;
}, 2000);
net.on('state', (v) => { arrived.add('state'); st = v; schedule(); });
net.on('draw/here', (v) => { here = v || {}; });
net.on('players', (v) => { arrived.add('players'); players = tag(v || {}); schedule(); });
watchFaces(net, () => schedule());
net.on('points', (v) => { arrived.add('points'); points = v || {}; schedule(); });
net.on('ans', (v) => { arrived.add('ans'); ans = v || {}; rescore(); schedule(); });
net.on('meta', (v) => { arrived.add('meta'); meta = v || {}; schedule(); });
net.on('tap', (v) => { arrived.add('tap'); taps = v || {}; });
