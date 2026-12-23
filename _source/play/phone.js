// Phone screen. Everyone joins with their team and name, then the phone follows the projector.
import { net } from './net.js';
import { G, esc, COLORS, SHAPES, buildSteps, teamById, teamName, roster, totals, teamScores, fmt } from './common.js';

const $ = (id) => document.getElementById(id);
const steps = buildSteps();
const forced = new URLSearchParams(location.search).get('as'); // testing: several players in one browser
const me = forced ? 'p' + forced : (() => { try { let id = localStorage.getItem('gamenight-me'); if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); localStorage.setItem('gamenight-me', id); } return id; } catch { return 'p' + Math.random().toString(36).slice(2, 10); } })();

let st = null, myself = null, names = {}, points = {}, players = {}, subsNow = {}, myAns = null, mySub = null;
let joinTeam = null, builtKey = '', ansOff = null, subOff = null, subsOff = null, resOff = null, myRes = null;
let taps = 0, sentTaps = -1;


const cur = () => (st ? steps[st.step] || steps[0] : steps[0]);
const ansKey = () => { const s = cur(); return s.type === 'gw' ? `${s.key}-${st.sub || 0}` : s.key; };
const tn = (id) => teamName(id, names);

// Follow my own answer for the current question, so a refresh keeps it.
let watched = '';
function watchKeys() {
  if (!st) return;
  const s = cur(), k = ansKey(), w = `${st.run}|${k}`;
  if (w === watched) return;
  watched = w; myAns = null; mySub = null; taps = 0; sentTaps = -1;
  if (ansOff) ansOff(); if (subOff) subOff(); if (subsOff) subsOff(); if (resOff) resOff();
  myRes = null;
  if (s.type === 'cat') resOff = net.on(`catres/${s.key}/${me}`, (v) => { myRes = v; render(); });
  ansOff = net.on(`ans/${k}/${me}`, (v) => { myAns = v; render(); });
  if (s.type === 'gw') {
    subOff = net.on(`subs/${s.key}/${me}`, (v) => { mySub = v; render(); });
    subsOff = net.on(`subs/${s.key}`, (v) => { subsNow = v || {}; render(); });
  }
}

/* ---------- screens ---------- */
function render() {
  const s = cur();
  const joined = !!(myself && teamById[myself.team]);
  const myPts = st ? (points[ansKey()] || {})[me] || 0 : 0;
  const key = !joined ? `join|${joinTeam || ''}` : `${st && st.run}|${st && st.step}|${st && st.phase}|${st && st.sub}|${!!myAns}|${!!mySub}|${myPts}|${myRes || ''}`;
  document.body.style.setProperty('--team', joined ? teamColor(myself.team) : 'var(--red)');
  if (key !== builtKey) { builtKey = key; joined ? build(s) : buildJoin(); }
  live();
}
const teamColor = (id) => ({ t1: '#FF2D55', t2: '#3D7BFF', t3: '#19C98A', t4: '#FFB020', t5: '#B06BFF', judges: '#FF9E7A' })[id] || '#FF2D55';

function header() {
  const tot = totals(points)[me] || 0;
  return `<header class="me"><span class="tm">${teamById[myself.team].emoji} ${esc(tn(myself.team))}</span><span class="nm">${esc(myself.name)}</span><span class="pts" id="myPts">${fmt(tot)}</span></header>`;
}

function buildJoin() {
  const el = $('app');
  if (!joinTeam) {
    el.innerHTML = `<div class="pad"><p class="eyebrow">Game night</p><h1>Which team are you on?</h1>
      <div class="pick-team">${G.teams.map((t) => `<button class="team-btn" data-t="${t.id}" style="--c:${teamColor(t.id)}"><span class="te">${t.emoji}</span><span><b>${esc(tn(t.id))}</b><small>${t.members.map(esc).join(' · ')}</small></span></button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { joinTeam = b.dataset.t; render(); }));
  } else {
    const t = teamById[joinTeam];
    el.innerHTML = `<div class="pad"><button class="back" id="jb">‹ Teams</button><p class="eyebrow">${t.emoji} ${esc(tn(t.id))}</p><h1>Who are you?</h1>
      <div class="names">${t.members.map((m) => `<button class="name-btn" data-n="${esc(m)}">${esc(m)}</button>`).join('')}</div>
      <p class="or">Not on the list?</p><form id="other" class="other"><input id="otherName" maxlength="24" placeholder="Type your name" autocomplete="off"><button>Join</button></form></div>`;
    $('jb').onclick = () => { joinTeam = null; render(); };
    el.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => join(b.dataset.n)));
    $('other').onsubmit = (e) => { e.preventDefault(); const v = $('otherName').value.trim(); if (v) join(v); };
  }
}
function join(name) {
  net.set(`players/${me}`, { name: name.slice(0, 24), team: joinTeam, at: net.now() });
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
    if (ph === 'ready') body = waiting('🏁<br>Get ready to tap!', 'When it starts, tap the big button as fast as you can.');
    else if (ph === 'go') body = `<button class="tap" id="tap"><span id="tapLbl">Get ready…</span><b id="tapN"></b></button>`;
    else body = waiting(`You tapped <b>${taps || ''}</b>${taps ? ' times!' : '…'}`, 'See who won on the big screen 👀');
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
  } else if (s.type === 'quiz') {
    if (ph === 'open' && !myAns) body = `<div class="quiz">${s.emoji ? `<p class="qemoji">${s.emoji}</p>` : `<p class="qtext">${esc(s.q)}</p>`}
      <div class="opts">${s.options.map((o, i) => `<button class="opt" data-c="${i}" style="--c:${COLORS[i]}"><span class="sh">${SHAPES[i]}</span>${esc(o)}</button>`).join('')}</div></div>`;
    else if (ph === 'open') body = waiting(`Locked in! <span style="color:${COLORS[myAns.c]}">${SHAPES[myAns.c]}</span>`, esc(s.options[myAns.c]));
    else body = result(s.key, myAns && myAns.c === s.answer, myAns ? null : 'No answer this time', `The answer: ${esc(s.options[s.answer])}`);
  } else if (s.type === 'mlt') {
    if (ph === 'open' && !myAns) body = `<div class="vote"><p class="qtext">${esc(s.prompt)}</p><div class="grid">${roster.map((r) => `<button class="nm-btn" data-v="${esc(r.name)}">${esc(r.name)}</button>`).join('')}</div></div>`;
    else if (ph === 'open') body = waiting(`You voted<br><b>${esc(myAns.c)}</b>`, 'Results on the big screen soon 👀');
    else { const p = (points[s.key] || {})[me]; body = waiting(p ? `+${p}<br><small>You picked with the family!</small>` : myAns ? 'Not this time!' : 'You didn’t vote', 'See the results on the big screen 👀'); }
  } else if (s.type === 'gw') {
    if (ph === 'write' && !mySub) body = `<div class="write"><p class="qtext">${esc(s.prompt)}</p><form id="gwf"><textarea id="gwt" maxlength="100" rows="3" placeholder="Your answer…"></textarea><button>Send</button></form><p class="hint">Keep it short. Nobody sees who wrote it… yet.</p></div>`;
    else if (ph === 'write') body = waiting('Sent! 🤫', 'Keep a straight face…');
    else {
      const author = (st.order || [])[st.sub || 0];
      if (author === me && ph === 'guess') body = waiting('This one’s yours! 🤫', 'Keep a straight face. You score for everyone you fool.');
      else if (ph === 'guess' && !myAns) {
        const cands = Object.keys(subsNow).filter((pid) => players[pid] && pid !== me);
        body = `<div class="vote"><p class="qtext">Who wrote this?</p><div class="grid">${cands.map((pid) => `<button class="nm-btn" data-v="${pid}">${esc(players[pid].name)}</button>`).join('')}</div></div>`;
      } else if (ph === 'guess') body = waiting(`You guessed<br><b>${esc((players[myAns.c] || {}).name || '')}</b>`, 'Reveal coming up 👀');
      else {
        const p = (points[k] || {})[me];
        body = author === me ? waiting(p ? `+${p}<br><small>You fooled them!</small>` : 'They got you! 😅', 'Watch the big screen 👀')
          : waiting(p ? `+${p}<br><small>You got it!</small>` : myAns ? 'Nope! 😅' : 'No guess this time', `It was ${esc((players[author] || {}).name || '')}`);
      }
    }
  }
  el.innerHTML = header() + `<main class="body">${body}</main>`;
  el.querySelectorAll('.opt[data-c]').forEach((b) => (b.onclick = () => answer(+b.dataset.c)));
  el.querySelectorAll('.nm-btn[data-v]').forEach((b) => (b.onclick = () => answer(b.dataset.v)));
  const cf = $('catf'); if (cf) { const inp = $('catt'); setTimeout(() => inp && inp.focus(), 50); cf.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (v) answer(v.slice(0, 40)); }; }
  const f = $('gwf'); if (f) f.onsubmit = (e) => { e.preventDefault(); const v = $('gwt').value.trim(); if (v) net.set(`subs/${s.key}/${me}`, { text: v.slice(0, 100), t: net.now() }); };
  const tp = $('tap'); if (tp) bindTap(tp);
}
function result(key, right, none, line) {
  const p = (points[key] || {})[me];
  if (none) return waiting(none, line);
  return waiting(right ? `✅ +${fmt(p || 0)}` : '❌ Not quite', line);
}
function answer(c) {
  if (!st || myAns) return;
  myAns = { c, t: net.now() }; render();
  net.set(`ans/${ansKey()}/${me}`, myAns);
}

function live() {
  const p = $('myPts'); if (p && myself) p.textContent = fmt(totals(points)[me] || 0);
}

/* ---------- tap race ---------- */
function bindTap(btn) {
  const hit = (e) => {
    e.preventDefault();
    const now = net.now();
    if (now < st.t0 || now > st.t0 + st.limit) return;
    taps++; $('tapN').textContent = taps;
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
  };
  btn.addEventListener('pointerdown', hit);
}
setInterval(() => {
  if (!st || cur().type !== 'tap' || st.phase !== 'go') return;
  const now = net.now(), lbl = $('tapLbl');
  if (lbl) {
    const toGo = st.t0 - now;
    lbl.textContent = toGo > 0 ? `Starts in ${Math.ceil(toGo / 1000)}…` : now <= st.t0 + st.limit ? 'TAP!' : 'Time!';
    $('tap').classList.toggle('on', toGo <= 0 && now <= st.t0 + st.limit);
  }
  if (taps !== sentTaps && now <= st.t0 + st.limit + 1500) { sentTaps = taps; net.set(`tap/${cur().key}/${me}`, taps); }
}, 200);

// Leaving the game (e.g., wrong name) — long-press the name in the header.
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('.me .nm') && confirmLeave()) { net.remove(`players/${me}`); joinTeam = null; }
});
let leaveArmed = 0;
function confirmLeave() { if (Date.now() - leaveArmed < 2500) return true; leaveArmed = Date.now(); const n = document.querySelector('.me .nm'); if (n) { const o = n.textContent; n.textContent = 'Tap again to switch'; setTimeout(() => { if (n.isConnected) n.textContent = o; }, 2500); } return false; }

/* ---------- data (subscribed last, so everything above is ready) ---------- */
net.on('state', (v) => { st = v; watchKeys(); render(); });
net.on(`players/${me}`, (v) => { myself = v; render(); });
net.on('players', (v) => { players = v || {}; render(); });
net.on('teamNames', (v) => { names = v || {}; render(); });
net.on('points', (v) => { points = v || {}; render(); });
render();
