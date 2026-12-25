import { BIRDS, TRAITS, bird } from './birds.js';
import { gadgetCards, suspectCard } from './gadgets.js';
import { cleanCode, put, del, listen, stayAwake } from './net.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const btn = (act, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const LEVELS = { easy: ['Window seat', 'Famous places, plain clues'], medium: ['Middle seat', 'More of the world'], hard: ['Baggage hold', 'Every country, no time to waste'] };

const KEY = 'last-seen-in-phone';
let me = { id: 'p' + Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join(''), name: '', code: '', in: false, n: 0 };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* same */ } };
const linked = cleanCode(new URLSearchParams(location.search).get('r'));
if (linked && linked !== me.code) { me.code = linked; me.in = false; }

let s = null, ok = false, wasIn = false, choice = '', level = '', stop = null, joinedAt = 0, last = '', shown = '', pctWas = 100;

function connect() {
  stop?.(); s = null; wasIn = false; joinedAt = Date.now();
  stop = listen(me.code, 'h', v => {
    let next = null;
    try { next = v ? JSON.parse(v) : null; } catch { return; }
    if (s && next && (s.view !== next.view || s.modal !== next.modal || s.city !== next.city)) { choice = ''; scrollTo(0, 0); }
    s = next;
    const mine = s?.folk.some(f => f[0] === me.id);
    if (mine) wasIn = true;
    else if (wasIn) return leave(s ? 'You were taken off the team. You can join again.' : 'That game has ended.');
    draw();
  }, now => { if (now !== ok) { ok = now; draw(); } });
  setTimeout(draw, 7000);
}
function leave(why) { stop?.(); stop = null; s = null; me.in = false; wasIn = false; save(); draw(); if (why) note(why); }

async function tell(act, d) {
  me.n = Math.max(Date.now(), me.n + 1); save();
  try { await put(me.code, me.id, { name: me.name, n: me.n, cmd: JSON.stringify({ act, d }) }); navigator.vibrate?.(12); }
  catch { note('That did not go through. Tap again.'); }
}
function note(t) { const n = $('#note'); n.textContent = t; try { n.hidePopover(); n.showPopover(); } catch { /* older browser: plain toast */ } n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 3500); }

const lead = () => s.lead === me.id, leadName = () => s.folk.find(f => f[0] === s.lead)?.[1] || 'The lead';
const list = (items, none) => (items.length ? `<ul class="clues">${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${none}</p>`);

function joinScreen() {
  return `<main><h2>Join the detectives</h2><form class="join-form" id="join">
    <label><b>Your name</b><input id="name" maxlength="16" autocomplete="given-name" value="${esc(me.name)}"></label>
    <label><b>Four-letter code</b><input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(me.code)}"></label>
    <button class="go">Join</button></form></main>`;
}

const gadgets = () => gadgetCards(s.who[me.id]);
let peek = false;
const suspects = () => suspectCard(peek);

function controls() {
  if (s.modal === 'board') return `<section class="card"><h3>Where to?</h3>${s.gates.map(([id, city, country, h, x], i) => btn('choose', `<span><b>${i + 1}. ${esc(city)}</b>${esc(country)}</span><span class="hrs">${plural(h, 'hour')}</span>`, 'pickrow', `data-id="${id}" aria-pressed="${choice === id}" ${x ? 'disabled' : ''}`)).join('')}
    ${choice ? btn('fly', `Fly to ${esc(s.gates.find(g => g[0] === choice)?.[1] || '')}`, 'go wide confirm') : ''}${btn('close', 'Back to the city', 'wide')}</section>`;
  if (s.modal === 'lineup') {
    const fits = b => TRAITS.every((t, i) => s.picks[i] == null || b.t[i] === s.picks[i]), birds = [...BIRDS].sort((a, b) => fits(b) - fits(a));
    const b = BIRDS.find(x => x.id === choice);
    return `<section class="card"><h3>${s.cornered ? 'Cornered! Who is it?' : 'The line-up'}</h3>
      <div class="traits">${TRAITS.map((t, i) => `<div role="group" aria-label="${esc(t.label)}"><b>${esc(t.label)}</b>${t.values.map((v, j) => btn('trait', v, 'chip', `data-t="${i}" data-v="${j}" aria-pressed="${s.picks[i] === j}"`)).join('')}</div>`).join('')}</div>
      ${birds.map(x => btn('choose', `<span class="face" style="--bg:${x.bg}">${bird(x)}</span><span><b>${esc(x.name)}</b>${x.kind}${s.warrant === x.id ? ', on the warrant' : ''}</span>`, `pickrow ${fits(x) ? '' : 'out'}`, `data-id="${x.id}" aria-pressed="${choice === x.id}"`)).join('')}
      ${b ? btn('arrest', `${s.cornered ? 'Arrest' : 'Write the warrant for'} ${esc(b.name)}`, 'go wide confirm') : ''}${s.cornered ? '' : btn('close', 'Back to the city', 'wide')}</section>`;
  }
  return `<section class="card"><h3>${s.atEnd ? 'Search the city' : 'Ask around'}</h3>${s.spots.map(([n, done], i) => btn('ask', `<b>${esc(n)}</b><span>${done ? 'Hear again' : '2 hours'}</span>`, done ? 'spot done' : 'spot', `data-i="${i}"`)).join('')}
    <div class="row">${s.atEnd ? '' : btn('board', 'Fly somewhere', 'go')}${btn('lineup', 'Line-up')}</div></section>`;
}

function teamCard() {
  return `<section class="card"><h3>The team</h3><ul>${s.folk.map(([id, n]) => `<li>${esc(n)}${id === s.lead ? ', in charge' : lead() ? ' ' + btn('makelead', 'Put in charge', 'quiet', `data-id="${id}"`) : ''}</li>`).join('')}</ul>
    <div class="row">${lead() ? btn('sound', s.muted ? 'Turn sound on' : 'Turn sound off', 'quiet') + (s.view === 'title' ? '' : btn('home', 'Leave this case', 'quiet')) : s.own ? '' : btn('takelead', 'Take charge', 'quiet')}${btn('leave', 'Leave the team', 'quiet')}</div></section>`;
}

function draw() {
  const app = $('#app');
  let html;
  if (!me.in) html = joinScreen();
  else if (!s || !s.folk.some(f => f[0] === me.id)) {
    html = `<main><h2>Joining as ${esc(me.name)}…</h2><p>${Date.now() - joinedAt > 6500 ? `The game is not answering. Check that it is still open on the other screen, and that the code is ${esc(me.code)}.` : 'One moment.'}</p>${btn('leave', 'Change name or code')}</main>`;
  } else {
    const L = lead(), wait = t => `<section class="card"><p>${t}</p></section>`;
    let top = `<b>${esc(me.name)}</b><span>${L ? 'In charge' : 'Detective'}</span>`, body = '';
    if (s.view === 'title' || s.view === 'end') {
      const t = BIRDS.find(b => b.id === s.thief);
      if (s.view === 'end') body += `<section class="card"><h2>${s.result === 'caught' ? 'Case closed!' : 'They got away.'}</h2><p>${s.result === 'caught' ? `${esc(t.name)} is under arrest.` : `It was ${esc(t.name)}.`}</p></section>`;
      body += L ? `<section class="card"><h3>${s.view === 'end' ? 'Next case' : 'You are in charge. How hard?'}</h3>${s.view === 'title' && s.open ? btn('resume', 'Pick up the open case', 'go wide') : ''}
        ${Object.entries(LEVELS).map(([id, [n, d]]) => btn('level', `<span><b>${n}</b>${d}</span>`, 'pickrow', `data-id="${id}" aria-pressed="${(level || s.level) === id}"`)).join('')}${btn('start', s.view === 'end' ? 'Play again' : 'Start', s.view === 'title' && s.open ? 'wide' : 'go wide')}</section>` : wait(`${esc(leadName())} is in charge and will start the game. ${s.own ? 'Hang tight.' : 'Watch the big screen.'}`);
    } else if (s.view === 'brief') body += `<section class="card"><h2>Someone has stolen ${esc(s.loot)}.</h2>${L ? btn('go', 'Start asking around', 'go wide') : `<p>Your gadget turns on as soon as you hit the streets.</p>`}</section>`;
    else if (s.view === 'flight') { top = `<b>In the air</b><span>${plural(s.left, 'hour')} left</span>`; body += wait(`Next stop, ${esc(s.city)}.`); }
    else {
      top = `<b>${esc(s.city)} ${s.flag}</b><span>${plural(s.left, 'hour')} left</span>`;
      body += (L ? controls() : s.modal === 'board' && !s.cornered ? `<section class="card"><h3>Departures</h3><p>${esc(leadName())} is choosing. Which one fits the clues?</p>${s.gates.map(([, city, country, h, x], i) => `<div class="pickrow" ${x ? 'style="text-decoration:line-through;opacity:.5"' : ''}><span><b>${i + 1}. ${esc(city)}</b>${esc(country)}</span><span class="hrs">${plural(h, 'hour')}</span></div>`).join('')}</section>` : s.cornered ? wait(`They are cornered! Help ${esc(leadName())} name the bird.`) : '') + (s.cornered ? '' : gadgets()) +
        `<section class="card"><h3>Where next</h3>${list(s.next, s.atEnd ? 'Nowhere. They are in this city.' : 'No clues yet.')}<h3>About the thief</h3>${list(s.about, 'Nothing yet.')}</section>` + (L && s.modal === 'lineup' ? '' : suspects());
    }
    html = `<header class="top ${s.pct < 25 ? 'low' : ''}"><p>${top}</p>${s.view === 'city' ? `<span class="track"><span style="width:${s.pct}%"></span></span>` : ''}${ok ? '' : '<p>Reconnecting…</p>'}</header><main>${body}${teamCard()}</main>`;
  }
  if (html === last) return;
  last = html; app.innerHTML = html;
  const key = !me.in ? 'join' : s ? s.view + s.modal + s.city : 'wait';
  if (key !== shown) { shown = key; app.querySelector('main').classList.add('in'); }
  const bar = app.querySelector('.track span'); if (bar) { bar.style.setProperty('--from', pctWas + '%'); pctWas = s.pct; }
}

const LOCAL = {
  choose(d) { choice = choice === d.id ? '' : d.id; draw(); },
  level(d) { level = d.id; draw(); },
  start() { tell('start', { level: level || s.level }); },
  fly() { tell('fly', { id: choice }); }, arrest() { tell('arrest', { id: choice }); },
  answer(d) { tell('time', { a: +d.a }); },
  leave() { del(me.code, me.id).catch(() => {}); leave(); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const { act, ...d } = el.dataset;
  LOCAL[act] ? LOCAL[act](d) : tell(act, d);
});
document.addEventListener('toggle', e => { if (e.target.matches?.('.suspects')) peek = e.target.open; }, true);
document.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#name').value.trim(), code = cleanCode($('#code').value);
  if (!name) return note('Type your name first.');
  if (code.length !== 4) return note('The code has four letters.');
  me.name = name; me.code = code; me.in = true; save(); stayAwake(); last = '';
  await tell('hello', {}); connect(); draw();
});
if (me.in) { connect(); stayAwake(); }
draw();
