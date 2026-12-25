import { PLACES } from './places.js';
import { WORLD } from './world.js';
import { BIRDS, TRAITS, PIGEON, bird } from './birds.js';
import { scene } from './scenes.js';
import { LAND, BORDERS } from './map.js';
import { canPair, newCode, put, del, listen, stayAwake } from './net.js';
import { gadgetCards } from './gadgets.js';
import { qrcode } from './qr.js';
import { sfx, music, setMuted, isMuted } from './sound.js';

/* ---------- settings ---------- */
const STOPS = 5;           // cities in a chase, the first one included
const ASK = 2;             // hours to question one witness
const LEVELS = {
  easy: { name: 'Window seat', note: 'Famous places, plain clues, plenty of time', mix: ['easy', 'easy', 'medium'], near: 0, spare: 60 },
  medium: { name: 'Middle seat', note: 'More of the world, trickier clues', mix: ['easy', 'medium', 'hard'], near: 1, spare: 38 },
  hard: { name: 'Baggage hold', note: 'Every country, hard clues, no time to waste', mix: ['medium', 'hard', 'hard'], near: 2, spare: 16 },
};
const FAMOUS = new Set('ar at be bo br bt ca cl cn co cr cu cz de dk fi fj hr hu ie is jm jo ke kh la lk ma mc mg mm mn mv mx my no np pl pt qa ru sa se tz va za'.split(' '));
const SPOTS = [
  ['Airport desk', 'the check-in pigeon'], ['Night market', 'the stallholder'], ['Hotel lobby', 'the night porter'],
  ['Museum', 'the museum guard'], ['Train station', 'the ticket seller'], ['Corner café', 'the waiter'],
  ['Souvenir shop', 'the shopkeeper'], ['Money changer', 'the cashier'], ['Taxi rank', 'the taxi driver'],
  ['Barber shop', 'the barber'], ['Post office', 'the postmaster'], ['Bakery', 'the baker'],
];
const BASIC_LOOT = ['every spoon in', 'the doorbell off every front door in', 'the left shoe of everyone in', 'every umbrella in', 'the last page of every library book in'];

/* ---------- places ---------- */
const byId = {};
for (const [id, country, city, lat, lon, region, money, lang, near, locked, area] of WORLD)
  byId[id] = { id, country, city, lat, lon, region, money, lang, near: near ? near.split(' ') : [], locked, area };
for (const p of PLACES) byId[p.id] = { ...byId[p.id], ...p, written: true };
const ALL = Object.values(byId).sort((a, b) => a.country.localeCompare(b.country));
const famous = p => p.written || FAMOUS.has(p.id);
const flag = id => String.fromCodePoint(...[...id.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0)));
const where = p => (p.city === p.country ? p.city : `${p.city}, ${p.country}`);
const REGION = {
  'Australia and New Zealand': 'the far south of the Pacific', 'South-Eastern Asia': 'Southeast Asia', Melanesia: 'the South Pacific',
  Micronesia: 'the middle of the Pacific', Polynesia: 'the South Pacific', Caribbean: 'the Caribbean', 'Middle Africa': 'the middle of Africa',
};
const regionName = p => REGION[p.region] || p.region.replace(/^(Southeast|Northern|Southern|Eastern|Western|Central) (?=Europe|Africa|Asia)/, (_, d) =>
  ({ Southeast: 'southeast ', Northern: 'the north of ', Southern: 'the south of ', Eastern: 'the east of ', Western: 'the west of ', Central: 'the middle of ' })[d]);

/** Clues for a place: the written ones, or basic ones made from the facts in world.js. */
function cluesFor(p) {
  if (p.written) return { easy: p.easy, medium: p.medium, hard: p.hard, family: p.family || [] };
  const L0 = p.city.normalize('NFD')[0].toUpperCase(), letters = p.city.normalize('NFD').replace(/[^a-z]/gi, '').length;
  const nb = p.near.map(i => byId[i]).filter(Boolean), names = shuffle(nb).slice(0, 2).map(n => n.country);
  const c = { easy: [], medium: [], hard: [], family: [] };
  c.easy.push(`The flag on their luggage tag looked like this: ${flag(p.id)}`);
  c.easy.push(`They were flying to a capital in ${regionName(p)}. It starts with the letter ${L0}.`);
  if (p.money) c.medium.push(`They were off to ${regionName(p)}, and changed all their money into ${p.money}.`);
  if (p.lang) c.medium.push(`They were learning how to say hello in ${p.lang}.`);
  if (!p.near.length) c.medium.push(`They were bound for ${regionName(p)}, for a country with no land borders at all.`);
  if (c.medium.length < 2) c.medium.push(`Their ticket was for ${regionName(p)}, to a capital with ${letters} letters in its name.`);
  if (c.medium.length < 2) c.medium.push(`They said the country is ${sizeOf(p.area)}, in ${regionName(p)}.`);
  if (names.length === 2) c.hard.push(`They were planning day trips over the border, to ${names[0]} and ${names[1]}.`);
  if (names.length === 1) c.hard.push(`They said the only country next door is ${names[0]}.`);
  if (p.locked) c.hard.push(`They left their swimsuit behind. It is in ${regionName(p)}, with no coast and a capital that starts with ${L0}.`);
  c.hard.push(`I saw half a ticket: ${regionName(p)}, a capital with ${letters} letters, and the last one was ${p.city.normalize('NFD').replace(/[^a-z]/gi, '').slice(-1).toUpperCase()}.`);
  if (c.hard.length < 2) c.hard.push(`They said the whole country is ${sizeOf(p.area)}, in ${regionName(p)}. The capital starts with ${L0}.`);
  return c;
}
const sizeOf = a => { const r = a / 300000; return r >= 1.6 ? `about ${Math.round(r)} times the size of the Philippines` : r > .7 ? 'about as big as the Philippines' : r > .02 ? `small enough to fit inside the Philippines ${Math.round(1 / r)} times` : 'tiny, smaller than most islands'; };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rad = d => d * Math.PI / 180;
function km(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
const hoursTo = (a, b) => Math.round(2 + km(a, b) / 800);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* Natural Earth projection, turned so the Pacific sits in the middle (matches map.js) */
function project(lat, lon) {
  const l = rad(((lon - 150 + 540) % 360) - 180), f = rad(lat), f2 = f * f, f4 = f2 * f2;
  return [550 + 200 * l * (0.8707 - 0.131979 * f2 + f4 * (-0.013791 + f4 * (0.003971 * f2 - 0.001529 * f4))),
    300 - 200 * f * (1.007226 + f2 * (0.015085 + f4 * (-0.044475 + 0.028874 * f2 - 0.005916 * f4)))];
}
/** Points along the real shortest route, so a flight can leave one edge of the map and come back on the other. */
function arc(a, b, n = 90) {
  const v = p => [Math.cos(rad(p.lat)) * Math.cos(rad(p.lon)), Math.cos(rad(p.lat)) * Math.sin(rad(p.lon)), Math.sin(rad(p.lat))];
  const A = v(a), B = v(b), w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) || 1e-6;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = Math.sin(w * (1 - i / n)) / Math.sin(w), t = Math.sin(w * i / n) / Math.sin(w), q = A.map((x, k) => x * s + B[k] * t);
    return project(Math.atan2(q[2], Math.hypot(q[0], q[1])) * 180 / Math.PI, Math.atan2(q[1], q[0]) * 180 / Math.PI);
  });
}
const pathOf = pts => pts.map((p, i) => `${i && Math.abs(p[0] - pts[i - 1][0]) < 200 ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');

/* ---------- saved on this device ---------- */
const KEY = 'last-seen-in-v1';
const fresh = () => ({ level: 'easy', off: [], solved: 0, turn: 0, k: null, me: '', myName: '', room: '', order: [], lead: '', last: {} });
let G = fresh();
try { G = { ...G, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window: play without saving */ }
if (G.k && ![...G.k.route, G.k.at].every(id => byId[id])) G.k = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { /* same */ } };

let view = 'title', modal = null, talk = null, picks = {}, busy = false;
let way = G.room ? (G.me ? 'own' : 'phones') : '';   // '' (not chosen yet), 'one' screen, 'own' phones, or 'phones' round a big screen
let folk = {}, online = false;          // the phones in the room, straight from the database

const caller = () => (team().length && !G.me ? nameOf(G.lead) : '');
const thief = () => BIRDS.find(b => b.id === G.k.thief);
const here = () => byId[G.k.at];

/* ---------- a case ---------- */
const pool = () => ALL.filter(p => !G.off.includes(p.id));

function newCase() {
  const lv = LEVELS[G.level], on = pool();
  const known = on.filter(famous), rest = on.filter(p => !famous(p));
  const from = G.level === 'easy' && known.length >= 9 ? known : G.level === 'medium' ? shuffle([...known, ...shuffle(rest).slice(0, Math.ceil(known.length / 2) || 9)]) : on;
  const start = pick(from.filter(p => p.written)) || pick(from.filter(famous)) || pick(from);
  const route = [start.id, ...shuffle((from.length > STOPS ? from : on).filter(p => p !== start)).slice(0, STOPS - 1).map(p => p.id)];
  let best = 0;
  for (let i = 1; i < route.length; i++) best += hoursTo(byId[route[i - 1]], byId[route[i]]);
  const total = best + STOPS * 2 * ASK + Math.round(lv.spare * (team().length ? .75 : 1));   // phones earn hours back, so they start with fewer
  hoursShown = null;
  G.k = {
    thief: pick(BIRDS).id, loot: start.loot || `${pick(BASIC_LOOT)} ${start.city}`, route, idx: 0, at: start.id,
    left: total, total, traits: shuffle([0, 1, 2, 3]), notes: [], marks: [], warrant: null, legs: route.map(() => []), flown: [start.id], result: null,
  };
  land();
  view = 'brief';
}

/** Set up the city we just arrived in: who is here, what they saw, and where we can fly next. */
function land() {
  const k = G.k, on = k.at === k.route[k.idx], last = k.idx === k.route.length - 1, next = byId[k.route[k.idx + 1]];
  const spots = shuffle(SPOTS).slice(0, 3).map(([name, who]) => ({ name, who, asked: false }));
  if (on && last) {
    const hide = 1 + Math.floor(Math.random() * 2);
    k.hunt = hide;               // found at the second or third place you look
  } else if (on) {
    const c = cluesFor(next), used = [], mix = LEVELS[G.level].mix;
    spots.forEach((s, i) => {
      const own = i === 1 && c.family.length ? c.family : c[mix[i]];
      s.clue = pick(own.filter(t => !used.includes(t))) || pick([...c.easy, ...c.medium, ...c.hard].filter(t => !used.includes(t)));
      used.push(s.clue);
    });
    const t = k.traits[k.idx], v = thief().t[t];
    const w = pick(spots);
    w.trait = t; w.say = pick(TRAITS[t].say[v]);
    k.spots = shuffle(spots);
  }
  if (!on || last) k.spots = spots;
  // Departures: the right one, some decoys, and the way back if we have lost the trail.
  const must = last ? [] : [next.id];
  if (!on) must.push(k.route[k.idx]);
  const lv = LEVELS[G.level], cand = shuffle(pool().filter(p => !must.includes(p.id) && p.id !== k.at && (G.level !== 'easy' || famous(p))));
  const near = next ? cand.filter(p => p.region === next.region).slice(0, lv.near) : [];
  const far = cand.filter(p => !near.includes(p) && (!next || p.region !== next.region));
  k.board = shuffle([...new Set([...must, ...[...near, ...far, ...cand].map(p => p.id)])].slice(0, Math.max(4, must.length)));
  k.found = 0; k.crossed = []; k.stops = (k.stops ?? -1) + 1;
  k.gad = { nav: '', inf: '', quiz: null };
  talk = null;
}

function spend(h) { G.k.left = Math.max(0, G.k.left - h); G.turn++; return G.k.left > 0; }

function ask(i) {
  const k = G.k, s = k.spots[i];
  if (s.asked || busy) return;
  s.asked = true;
  const alive = spend(ASK), on = k.at === k.route[k.idx], last = k.idx === k.route.length - 1;
  if (!alive) return end('late');
  if (on && last) {
    if (k.found >= k.hunt) { sfx.sting(); k.cornered = true; talk = null; save(); modal = 'lineup'; return draw(); }
    k.found++;
    talk = { spot: s, lines: [pick(['Shh. Something with feathers is hiding close by.', 'You only just missed them. Their seat is still warm.', 'They ran out the back when they saw you. They cannot be far.'])] };
  } else if (on) {
    talk = { spot: s, lines: [s.clue, s.say].filter(Boolean) };
    k.legs[k.idx + 1].push(s.clue);
    k.notes.push({ at: k.at, text: s.clue, kind: 'place', leg: k.idx });
    if (s.say) k.notes.push({ at: k.at, text: s.say, kind: 'bird' });
  } else {
    talk = { spot: s, lines: [pick(['Nobody like that has been through here. Are you sure this is the place?', 'No suspicious birds today. Just the usual ones.', 'Never seen them. I think you took a wrong turn.'])] };
  }
  s.lines = talk.lines;
  sfx.coo(); save(); draw();
}

function fly(id) {
  if (busy || G.k.crossed.includes(id)) return;
  const k = G.k, a = here(), b = byId[id], h = hoursTo(a, b);
  busy = true; modal = null; talk = null;
  sfx.jet();
  const alive = spend(h);
  k.flown.push(id); k.at = id;
  if (alive) {
    if (id === k.route[k.idx + 1]) k.idx++;
    land();
  }
  save();
  view = 'flight'; draw({ from: a, to: b, h });
  setTimeout(() => { busy = false; if (alive) { view = 'city'; draw(); } else end('late'); }, calm ? 900 : 2700);
}

function arrest(id) {
  G.k.warrant = id;
  if (!G.k.cornered) { sfx.stamp(); modal = null; save(); return draw(); }
  end(id === G.k.thief ? 'caught' : 'wrong');
}

function end(result) {
  G.k.result = result; modal = null; talk = null; view = 'end';
  if (result === 'caught') { G.solved++; sfx.win(); } else sfx.lose();
  save(); draw();
}

/* ---------- screens ---------- */
const flap = (text, cls = '') => { let i = 0; return `<div class="flapbox ${cls}"><div class="flap" style="--n:${Math.max(4, [...text].length)}" aria-label="${esc(text)}">${text.split(' ').map(w => `<span aria-hidden="true">${[...w].map(c => `<i style="--i:${i++}">${esc(c)}</i>`).join('')}</span>`).join(' ')}</div></div>`; };
const btn = (act, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;

function map({ dots = [], lines = '', extra = '', box = '0 20 1100 490' } = {}) {
  return `<svg class="map" viewBox="${box}" role="img" aria-label="World map"><path d="${LAND}" class="land"/><path d="${BORDERS}" class="borders"/>${lines}${dots.map(d => {
    const [x, y] = project(d.p.lat, d.p.lon);
    return `<g class="dot ${d.cls || ''}" ${d.act ? `data-act="${d.act}"` : ''} data-id="${d.p.id}"><circle cx="${x}" cy="${y}" r="${d.n ? 15 : 7}"/>${d.n ? `<text x="${x}" y="${y + 6}">${d.n}</text>` : ''}</g>`;
  }).join('')}${extra}</svg>`;
}
const trail = () => G.k.flown.slice(1).map((id, i) => `<path class="trail" d="${pathOf(arc(byId[G.k.flown[i]], byId[id], 50))}"/>`).join('');

/** Numbers on the departures map must not sit on top of each other. */
function spread(list) {
  const pts = list.map(p => ({ p, xy: project(p.lat, p.lon) }));
  for (let r = 0; r < 60; r++) for (const a of pts) for (const b of pts) if (a !== b) {
    const dx = a.xy[0] - b.xy[0] || .1, dy = a.xy[1] - b.xy[1], d = Math.hypot(dx, dy);
    if (d < 34) { const m = (34 - d) / 2 / (d || 1); a.xy[0] += dx * m; a.xy[1] += dy * m; }
  }
  return pts;
}

const top = () => {
  const k = G.k, pct = Math.round(k.left / k.total * 100);
  return `<header class="bar"><strong class="brand">Last Seen In…</strong>
    <div class="clock ${pct < 25 ? 'low' : ''}" role="status"><b id="hrs">${plural(k.left, 'hour')} left</b><span class="track"><span style="--from:${Math.round((hoursShown ?? k.left) / k.total * 100)}%;width:${pct}%"></span></span></div>
    <div class="tools">${team().length || G.room ? btn('team', 'Team', 'quiet') : ''}${btn('sound', isMuted() ? 'Sound off' : 'Sound on', 'quiet')}${btn('quit', 'Leave case', 'quiet')}</div></header>`;
};

const levels = () => `<fieldset aria-label="How hard?">${Object.entries(LEVELS).map(([id, l]) => `<label class="opt"><input type="radio" name="level" value="${id}" ${G.level === id ? 'checked' : ''}><span><b>${l.name}</b>${l.note}</span></label>`).join('')}</fieldset>`;

const SCREENS = {
  title: () => `<main class="title">
    <section class="hero">
      <h1><span>Last seen in</span>${flap(pick(PLACES).city, 'big')}</h1>
      <p class="lede">Ten light-fingered birds are loose in the world. Follow the clues from country to country, work out who did it, and catch them before the trail goes cold.</p>
      <div class="gang" aria-hidden="true">${BIRDS.map((b, i) => `<div style="--bg:${b.bg};--i:${i}">${bird(b)}</div>`).join('')}</div>
    </section>
    <section class="setup">${way ? '' : G.k && !G.k.result ? `<div class="resume"><p>You left a case open in ${esc(where(here()))}.</p>${btn('resume', 'Pick up the trail', 'go')}</div>` : ''}${{
      '': () => `<h2>How do you want to play?</h2>
        ${btn('one', '<b>Just this device</b><span>Play alone, or share one screen.</span>', 'way-card')}
        ${btn('own', '<b>Each on our own phone</b><span>You lead from this one. The others scan your code.</span>', 'way-card')}
        ${btn('phones', '<b>Big screen and phones</b><span>This is the projector. Everybody joins by phone.</span>', 'way-card')}`,
      one: () => `<h2>How hard?</h2>${levels()}
        <div class="row">${btn('start', 'Start', 'go')}${btn('back', 'Back')}</div>`,
      own: () => (G.me ? `<h2>${esc(G.me)}, you are the lead detective</h2><p>The others scan this with their phone camera and type their name.</p>
        <div class="join">${qr(joinUrl())}<ul class="folk">${team().filter(id => id !== 'me').map(id => `<li><b>${esc(nameOf(id))}</b><span>is in</span></li>`).join('') || '<li>Waiting for the others…</li>'}</ul></div>
        <p class="hand">Or open ${esc(joinUrl().replace(/^https?:\/\//, '').replace(/\?.*/, ''))} and type <b>${G.room}</b></p>${levels()}
        <div class="row">${btn('start', 'Start', 'go')}${btn('nophones', 'Back')}</div>` : `<h2>What is your name?</h2><form class="named" id="mine"><label>You will be the lead detective<input id="myname" maxlength="16" autocomplete="given-name" value="${esc(G.myName)}"></label><div class="row"><button class="go">Next</button>${btn('back', 'Back')}</div></form>`),
      phones: () => teamPanel(false),
    }[way]()}
      <div class="row extras">${btn('help', 'How to play', 'quiet')}${btn('places', `Countries (${pool().length})`, 'quiet')}</div>
    </section></main>`,

  brief: () => `<main class="brief"><div class="pic">${scene(byId[G.k.route[0]])}${flap(byId[G.k.route[0]].city)}</div>
    <section class="sheet"><h2>Someone has stolen ${esc(G.k.loot)}.</h2>
      <p>One of the Flyaways was seen leaving in a hurry. You have <b>${plural(G.k.left, 'hour')}</b> before the trail goes cold.</p>
      <p>Question witnesses to learn where the thief went next, and to pick up details about who it is.</p>
      <div class="row">${btn('go', 'Start asking around', 'go')}</div></section></main>`,

  city: () => {
    const k = G.k, p = here(), name = caller(), lastLeg = k.idx === k.route.length - 1 && k.at === k.route[k.idx];
    const leg = k.notes.filter(n => n.kind === 'place' && n.leg === k.idx), about = k.notes.filter(n => n.kind === 'bird');
    return `${top()}<main class="city">
      <section class="stage">${scene(p)}
        <div class="sign">${flap(p.city)}<p>${p.city === p.country ? '' : esc(p.country) + ' '}${flag(p.id)}</p></div>
        <div class="witness ${talk ? 'talking' : ''}">${bird(PIGEON)}<blockquote aria-live="polite">${talk ? `${talk.lines.map(l => `<p>${esc(l)}</p>`).join('')}<cite>${esc(talk.spot.who)}, ${esc(talk.spot.name.toLowerCase())}</cite>` : `<p>${lastLeg ? 'The trail ends here. Search the city.' : 'Who do you want to talk to?'}</p>`}</blockquote></div>
      </section>
      <section class="desk">
        <h2>${name ? `${esc(name)} leads` : lastLeg ? 'Search the city' : 'Ask around'}</h2>
        <div class="spots">${k.spots.map((s, i) => btn('ask', `<b>${s.name}</b><span>${s.asked ? 'Asked' : plural(ASK, 'hour')}</span>`, s.asked ? 'spot done' : 'spot', `data-i="${i}" ${s.asked && !s.lines ? 'disabled' : ''}`)).join('')}</div>
        <div class="row">${btn('board', 'Fly somewhere', 'go')}${btn('lineup', k.warrant ? `Warrant: ${esc(BIRDS.find(b => b.id === k.warrant).name)}` : 'Line-up')}</div>
        ${G.me && !k.cornered ? gadgetCards(holding('me')) : ''}
        <div class="notes"><h3>Where next</h3>${leg.length ? `<ul>${leg.map(n => `<li>${esc(n.text)}</li>`).join('')}</ul>` : `<p>${lastLeg ? 'Nowhere. They are in this city.' : 'No clues yet.'}</p>`}
          <h3>About the thief</h3>${about.length ? `<ul>${about.map(n => `<li>${esc(n.text)}</li>`).join('')}</ul>` : '<p>Nothing yet.</p>'}</div>
      </section></main>`;
  },

  flight: ({ from, to, h }) => {
    const pts = arc(from, to), [x, y] = pts[0];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.min(1100, Math.max(420, (Math.max(...xs) - Math.min(...xs)) * 1.5, (Math.max(...ys) - Math.min(...ys)) * 3)), hh = w * 490 / 1100;
    const fit = (a, size, lo, hi) => Math.max(lo, Math.min(hi - size, (Math.max(...a) + Math.min(...a)) / 2 - size / 2));
    return `<main class="flight">${map({ box: `${fit(xs, w, 0, 1100)} ${fit(ys, hh, 20, 510)} ${w} ${hh}`, dots: [{ p: from }, { p: to, cls: 'to' }], lines: trail().replace(/<path class="trail"[^>]*>$/, ''), extra: `<path id="line" class="line" d=""/><g id="plane" transform="translate(${x} ${y})"><path d="M20 0Q18-4 8-4L-4-18h-6l5 14h-9l-5-7h-4l3 11-3 11h4l5-7h9l-5 14h6L8 4q10 0 12-4z"/></g>` })}
      <div class="caption">${flap(to.city)}<p>${plural(h, 'hour')} in the air</p></div></main>`;
  },

  end: () => {
    const k = G.k, t = thief(), w = BIRDS.find(b => b.id === k.warrant), ok = k.result === 'caught';
    const line = ok ? `${esc(t.name)} was carrying ${esc(k.loot)}. It is all on its way home.` :
      k.result === 'wrong' ? `You arrested ${esc(w.name)}, who was only on holiday. It was ${esc(t.name)} all along.` : `The trail went cold. It was ${esc(t.name)}, and you were ${plural(k.route.length - 1 - k.idx, 'city').replace('citys', 'cities')} behind.`;
    return `<main class="end ${ok ? 'won' : ''}"><section class="mug" style="--bg:${t.bg}">${bird(t)}<b class="stamp">${ok ? 'Caught' : 'Got away'}</b></section>
      <section class="sheet"><h2>${ok ? 'Case closed!' : 'So close.'}</h2><p>${line}</p>${ok ? `<p>${plural(k.left, 'hour')} to spare.</p>` : ''}
        <h3>The way they went</h3><ol class="way">${k.route.map((id, i) => `<li><b>${flag(id)} ${esc(where(byId[id]))}</b>${k.legs[i].map(c => `<span>${esc(c)}</span>`).join('')}</li>`).join('')}</ol>
        <div class="row">${btn('start', 'Take another case', 'go')}${btn('home', 'Back to the start')}</div></section></main>`;
  },
};

const MODALS = {
  board: () => {
    const k = G.k, from = here(), list = spread(k.board.map(id => byId[id]));
    const lines = trail() + list.map((d, i) => `<path class="maybe" data-id="${d.p.id}" d="${pathOf(arc(from, d.p, 60))}"/>`).join('');
    const [hx, hy] = project(from.lat, from.lon);
    const marks = list.map((d, i) => { const [x, y] = d.xy, [a, b] = project(d.p.lat, d.p.lon); return `<path class="pin" d="M${a} ${b}L${x} ${y}"/><g class="dot num" data-act="fly" data-id="${d.p.id}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 6}">${i + 1}</text></g>`; }).join('');
    const clues = k.notes.filter(n => n.kind === 'place' && n.leg === k.idx);
    return `<div class="board"><h2>Departures</h2>${map({ lines, extra: `<circle class="home" cx="${hx}" cy="${hy}" r="8"/>${marks}` })}
      <div class="gates">${list.map((d, i) => btn('fly', `<i>${k.crossed.includes(d.p.id) ? '×' : i + 1}</i><b>${esc(d.p.city)}</b><span>${d.p.city === d.p.country ? '' : esc(d.p.country)}</span><em>${plural(hoursTo(from, d.p), 'hour')}</em>`, k.crossed.includes(d.p.id) ? 'gate crossed' : 'gate', `data-id="${d.p.id}" ${k.crossed.includes(d.p.id) ? 'disabled' : ''}`)).join('')}</div>
      ${clues.length ? `<ul class="recap">${clues.map(n => `<li>${esc(n.text)}</li>`).join('')}</ul>` : ''}</div>`;
  },
  lineup: () => {
    const k = G.k, about = k.notes.filter(n => n.kind === 'bird');
    const fits = b => TRAITS.every((t, i) => picks[i] == null || b.t[i] === picks[i]);
    return `<div class="lineup ${team().length ? 'remote' : ''}"><h2>${k.cornered ? 'You have them cornered. Who is it?' : 'The Flyaways'}</h2>
      <p>${k.cornered ? 'Name the right bird, or they walk free.' : 'Tap what the witnesses noticed. Then put a name on the warrant. You can change it until you find them.'}</p>
      ${about.length ? `<ul class="recap">${about.map(n => `<li>${esc(n.text)}</li>`).join('')}</ul>` : ''}
      <div class="traits">${TRAITS.map((t, i) => `<div role="group" aria-label="${esc(t.label)}"><b>${esc(t.label)}</b>${t.values.map((v, j) => btn('trait', v, 'chip', `data-t="${i}" data-v="${j}" aria-pressed="${picks[i] === j}"`)).join('')}</div>`).join('')}</div>
      <div class="cards">${BIRDS.map(b => `<article class="${fits(b) ? '' : 'out'}" style="--bg:${b.bg}"><div class="mug">${bird(b)}</div><h3>${esc(b.name)}</h3><p>${b.kind}. Wears ${TRAITS[0].values[b.t[0]]}, carries ${TRAITS[1].values[b.t[1]]}. Always eating ${TRAITS[2].values[b.t[2]]}, can't stop ${TRAITS[3].values[b.t[3]]}.</p>${btn('arrest', k.cornered ? 'Arrest' : k.warrant === b.id ? 'On the warrant' : 'Write warrant', k.warrant === b.id ? 'go' : '', `data-id="${b.id}" aria-label="${k.cornered ? 'Arrest' : 'Write warrant for'} ${esc(b.name)}"`)}</article>`).join('')}</div></div>`;
  },
  places: () => {
    const groups = {};
    for (const p of ALL) (groups[continent(p)] ||= []).push(p);
    return `<div class="places"><h2>Where can they run?</h2><p>${plural(pool().length, 'country').replace('countrys', 'countries')} on. Tap to take one out or put it back. Bold ones have their own written clues, the rest use basic ones for now.</p>
      ${Object.entries(groups).sort().map(([g, ps]) => `<section><h3>${g}</h3><div class="row">${btn('all', 'All on', 'quiet', `data-g="${g}"`)}${btn('none', 'All off', 'quiet', `data-g="${g}"`)}</div><div class="chips">${ps.map(p => btn('toggle', `${flag(p.id)} ${esc(p.country)}`, `chip ${p.written ? 'own' : ''}`, `data-id="${p.id}" aria-pressed="${!G.off.includes(p.id)}"`)).join('')}</div></section>`).join('')}</div>`;
  },
  team: () => `<div class="team">${teamPanel(true)}</div>`,
  help: () => `<div class="help"><h2>How to play</h2><ol>
    <li><b>Ask around.</b> Each city has three witnesses. They tell you where the thief went next. Each one costs ${ASK} hours.</li>
    <li><b>Fly.</b> Pick the city that fits the clues. Long flights cost more hours. If nobody there has seen the thief, you took a wrong turn, so fly back.</li>
    <li><b>Work out who it is.</b> Witnesses also notice what the thief wears, carries, eats and does. Three details are enough to name one bird.</li>
    <li><b>Catch them.</b> In the last city, keep searching until you corner the thief, then name the right bird.</li></ol>
    <p><b>Just this device:</b> play alone, or gather round one screen. <b>Each on our own phone:</b> you start and lead, and the others scan your code. <b>Big screen and phones:</b> the projector shows the game, everybody scans, and the first to join leads. With phones, everyone gets gadgets with secret clues.</p><p>Keys 1, 2 and 3 pick a witness, F flies, L opens the line-up, M mutes.</p></div>`,
};
const continent = p => /Asia/.test(p.region) ? 'Asia' : /Europe/.test(p.region) ? 'Europe' : /Africa/.test(p.region) ? 'Africa' : /America|Caribbean/.test(p.region) ? 'Americas' : 'Oceania';

/* ---------- phones ---------- */
// When the lead plays on this very screen, they are 'me'; everyone else is a phone in the room.
const team = () => (G.room ? [...(G.me ? ['me'] : []), ...G.order.filter(id => folk[id])] : []);
const nameOf = id => (id === 'me' ? G.me : folk[id]?.name || '');
let unlisten = null, met = false, sent = '', lastPush = 0, pushTimer = 0;

function openRoom() {
  if (unlisten) return;
  stayAwake();
  met = false;                         // say nothing to the phones until we know who is in the room
  unlisten = listen(G.room, '', room => {
    met = true;
    const before = team().join() + Object.values(folk).map(f => f.name).join();
    folk = {};
    for (const [id, p] of Object.entries(room || {})) if (id !== 'h' && p && typeof p.name === 'string' && p.name.trim()) folk[id] = { name: p.name.trim().slice(0, 16), n: +p.n || 0, cmd: p.cmd };
    G.order = [...G.order.filter(id => folk[id]), ...Object.keys(folk).filter(id => !G.order.includes(id)).sort()];
    if (G.me) G.lead = 'me';
    else if (!folk[G.lead]) G.lead = G.order[0] || '';
    const todo = [];
    for (const id of G.order) {
      // A phone we have not met may carry an old tap. Only act on taps made after it joined.
      if (G.last[id] == null) G.last[id] = folk[id].n;
      else if (folk[id].n > G.last[id]) { G.last[id] = folk[id].n; todo.push([id, folk[id].cmd]); }
    }
    save();
    const now = team().join() + Object.values(folk).map(f => f.name).join();
    if (now !== before && view !== 'flight') { if (now.length > before.length) sfx.coo(); draw(); }
    for (const [id, cmd] of todo) try { obey(id, JSON.parse(cmd)); } catch (e) { console.error('Phone tap ignored', e); }
    share();
  }, ok => { if (ok !== online) { online = ok; document.body.classList.toggle('offline', !ok); if (ok) { sent = ''; share(); } } });
}
function closeRoom() {
  unlisten?.(); unlisten = null;
  // The rules only allow clearing a room one entry at a time.
  for (const x of ['h', ...G.order]) if (G.room) del(G.room, x).catch(() => {});
  G.me = ''; G.room = ''; G.order = []; G.lead = ''; G.last = {}; folk = {}; sent = ''; document.body.classList.remove('offline'); save();
}
function kick(id) { del(G.room, id).catch(() => note('Could not remove them. Check the Wi-Fi.')); }

const joinUrl = () => { const u = new URL('phone.html', location.href); if (new URLSearchParams(location.search).get('db')) u.search = location.search; u.searchParams.set('r', G.room); u.hash = ''; return u.href; };
function qr(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code to join" shape-rendering="crispEdges"><path d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z" fill="#fff"/><path d="${d}" fill="#0F2A32"/></svg>`;
}
const GADGETS = { nav: 'Navigator', inf: 'Informant', pro: 'Profiler', time: 'Timekeeper' };
/** Who holds what. Up to four people split the gadgets, more than four share them, and it all moves on at every stop. */
function gadgetsOf(id) {
  const t = team(), i = t.indexOf(id), all = Object.keys(GADGETS), turn = G.k?.stops || 0;
  if (i < 0) return [];
  return t.length <= 4 ? all.filter((_, g) => (g + turn) % t.length === i) : [all[(i + turn) % 4]];
}
function teamPanel(full) {
  const t = team();
  return `<h2>${full ? 'The detectives' : 'Scan to join'}</h2><div class="join">${qr(joinUrl())}<ol><li>Point your phone camera at the code.</li><li>Type your name.</li><li>${full ? 'You are in.' : 'The first to join is in charge and starts the game.'}</li></ol></div>
    <p class="hand">No camera? Open ${esc(joinUrl().replace(/^https?:\/\//, '').replace(/\?.*/, ''))} and type <b>${G.room}</b></p>
    <ul class="folk">${t.map(id => `<li><b>${esc(nameOf(id))}</b>${id === G.lead ? '<span>In charge</span>' : full && !G.me ? btn('makelead', 'Put in charge', 'quiet', `data-id="${id}"`) : ''}${full && id !== 'me' ? btn('kick', 'Remove', 'quiet', `data-id="${id}"`) : ''}</li>`).join('') || '<li>Waiting for the first player…</li>'}</ul>
    ${!full && t.length ? `<p class="ready"><b>${esc(nameOf(G.lead))}</b>, start the game from your phone when everyone is in.</p>` : ''}
    <div class="row">${btn('nophones', full ? 'Carry on without phones' : 'Back')}</div>`;
}

/* The gadgets themselves. Answers stay here on the projector's computer; a phone only gets what its owner may see. */
const onTrail = () => G.k.at === G.k.route[G.k.idx], atEnd = () => onTrail() && G.k.idx === G.k.route.length - 1;
function makeQuiz() {
  const known = ALL.filter(famous), pickFrom = G.level === 'hard' ? ALL : known, right = pick(pickFrom), others = shuffle(pickFrom.filter(p => p.id !== right.id));
  const same = [...others.filter(p => p.region === right.region), ...others].slice(0, 3), mix = shuffle([right, ...new Set(same)]);
  const cap = p => WORLD.find(w => w[0] === p.id)[2];
  const kind = right.city === right.country || cap(right) === right.country ? 0 : Math.floor(Math.random() * 3);
  return { ok: mix.indexOf(right), said: null, by: '',
    q: ['Whose flag is this?', `${cap(right)} is the capital of which country?`, `What is the capital of ${right.country}?`][kind], flag: kind ? '' : flag(right.id),
    a: mix.map(p => (kind === 2 ? cap(p) : p.country)) };
}
const BONUS = 4;
function gadget(id, what, d) {
  const k = G.k, g = k.gad;
  if (!gadgetsOf(id).includes(what) || view !== 'city' || k.cornered) return;
  if (what === 'nav' && !g.nav && !atEnd()) {
    const good = [k.route[k.idx], k.route[k.idx + 1]], bad = pick(k.board.filter(x => !good.includes(x)));
    if (!bad) return;
    k.crossed.push(bad); g.nav = `You crossed out ${where(byId[bad])}. The thief is not there.`;
    note(`${nameOf(id)} crossed ${byId[bad].city} off the board.`); sfx.stamp();
  }
  if (what === 'inf' && !g.inf) {
    if (!onTrail()) g.inf = 'Coo. No thief ever came through here. Turn around.';
    else if (atEnd()) g.inf = tipAboutBird();
    else {
      const c = cluesFor(byId[k.route[k.idx + 1]]), told = k.spots.map(s => s.clue);
      g.inf = pick(c.easy.filter(t => !told.includes(t))) || pick([...c.medium, ...c.hard].filter(t => !told.includes(t))) || tipAboutBird();
    }
    note(`${nameOf(id)} is listening to a pigeon.`); sfx.coo();
  }
  if (what === 'time') {
    if (!g.quiz) g.quiz = makeQuiz();
    else if (g.quiz.said == null && g.quiz.a[d.a] != null) {
      g.quiz.said = +d.a; g.quiz.by = nameOf(id);
      if (g.quiz.said === g.quiz.ok) { k.left = Math.min(k.total, k.left + BONUS); note(`${nameOf(id)} won back ${BONUS} hours!`); sfx.win(); } else { note(`${nameOf(id)} got the time question wrong.`); sfx.lose(); }
    }
  }
  save(); draw();
}
function tipAboutBird() {
  const heard = G.k.notes.filter(n => n.kind === 'bird').map(n => n.text), t = thief();
  const left = TRAITS.map((x, i) => x.say[t.t[i]]).filter(say => !say.some(s => heard.includes(s)));
  return pick(left.length ? pick(left) : pick(TRAITS.map((x, i) => x.say[t.t[i]])));
}

/** A tap that came in from a phone. Only the lead runs the game; everyone may use their own gadgets. */
function obey(id, { act, d = {} }) {
  if (GADGETS[act]) return G.k && gadget(id, act, d);
  if (act === 'takelead' && !G.me) { G.lead = id; save(); return draw(); }
  if (id !== G.lead || busy) return;
  const inCity = view === 'city' && G.k && !G.k.cornered;
  if (act === 'start' && (view === 'title' || view === 'end')) {
    if (LEVELS[d.level]) { G.level = d.level; const r = $(`input[name=level][value=${d.level}]`); if (r) r.checked = true; }
    modal = null; return ACT.start();
  }
  if (act === 'resume' && view === 'title' && G.k && !G.k.result) return ACT.resume();
  if (act === 'go' && view === 'brief') return ACT.go();
  if (act === 'home' && view !== 'flight') return ACT.quit();
  if (act === 'makelead' && folk[d.id]) return ACT.makelead(d);
  if (act === 'sound') return ACT.sound();
  if (act === 'trait' && modal === 'lineup' && TRAITS[d.t]?.values[d.v]) return ACT.trait(d);
  if (act === 'arrest' && modal === 'lineup' && BIRDS.some(b => b.id === d.id)) return arrest(d.id);
  if (!inCity) return;
  if (act === 'ask' && G.k.spots[d.i]) { modal = null; return ACT.ask(d); }
  if (act === 'board' || act === 'lineup' || act === 'close') return ACT[act]();
  if (act === 'fly' && G.k.board.includes(d.id)) return fly(d.id);
}

/** One player's gadgets, with only what that player may see. */
function holding(id) {
  const k = G.k, mine = gadgetsOf(id), o = {}, q = k.gad.quiz;
  if (mine.includes('nav')) o.nav = atEnd() ? 'No more flights. The thief is in this city.' : k.gad.nav;
  if (mine.includes('inf')) o.inf = k.gad.inf;
  if (mine.includes('pro')) o.pro = [k.thief, k.idx];
  if (mine.includes('time')) o.time = q ? { q: q.q, flag: q.flag, a: q.a, said: q.said, by: q.by, ok: q.said == null ? null : q.ok } : 0;
  return o;
}

/** What the phones need to draw themselves, sent whenever it changes. */
function snapshot() {
  const k = G.k, t = team(), s = { view, modal, lead: G.lead, own: !!G.me, level: G.level, muted: isMuted(), folk: t.map(id => [id, nameOf(id)]), open: !!(k && !k.result), who: {} };
  if (!k || view === 'title') return s;
  const p = here();
  Object.assign(s, { city: p.city, country: p.city === p.country ? '' : p.country, flag: flag(p.id), left: k.left, pct: Math.round(k.left / k.total * 100), cornered: !!k.cornered, atEnd: atEnd(), loot: k.loot,
    spots: k.spots.map(x => [x.name, x.asked]), warrant: k.warrant, picks, result: k.result, thief: k.result ? k.thief : '',
    gates: k.board.map(id => [id, byId[id].city, byId[id].city === byId[id].country ? '' : byId[id].country, hoursTo(p, byId[id]), k.crossed.includes(id)]),
    next: k.notes.filter(n => n.kind === 'place' && n.leg === k.idx).map(n => n.text), about: k.notes.filter(n => n.kind === 'bird').map(n => n.text) });
  if (view === 'city') for (const id of t) if (id !== 'me') s.who[id] = holding(id);
  return s;
}
function share() {
  if (!unlisten || !met || pushTimer) return;
  pushTimer = setTimeout(() => {
    pushTimer = 0;
    if (!unlisten || !met) return;
    const s = JSON.stringify(snapshot());
    if (s === sent) return;
    sent = s; lastPush = Date.now();
    put(G.room, 'h', s).catch(() => { sent = ''; setTimeout(share, 2000); });
  }, Math.max(30, 120 - (Date.now() - lastPush)));
}

/* ---------- drawing and input ---------- */
let shown = '', lastSaid = '';
function draw(data) {
  const app = $('#app'), dlg = $('#modal');
  app.innerHTML = SCREENS[view](data || {});
  app.classList.remove('in', 'fresh');
  const said = talk ? G.k.at + talk.spot.name : '';
  if (said && said !== lastSaid) { void app.offsetWidth; app.classList.add('fresh'); }
  lastSaid = said;
  document.body.dataset.view = view;
  const key = view + (G.k ? G.k.at + G.k.flown.length : '');
  if (key !== shown) { shown = key; sfx.arrive(); scrollTo(0, 0); void app.offsetWidth; app.classList.add('in'); }
  if (view === 'flight') animatePlane(data);
  share();
  if (modal) {
    const y = dlg.open ? $('#sheet').scrollTop : 0;
    dlg.className = modal;
    const locked = G.k?.cornered && modal === 'lineup';
    dlg.innerHTML = `<div id="sheet">${MODALS[modal]()}</div>${locked ? '' : btn('close', 'Close', 'x')}`;
    if (!dlg.open) dlg.showModal();
    $('#sheet').scrollTop = y;
  } else if (dlg.open) dlg.close();
  fit(); countHours();
}

/** On a big screen nobody scrolls, so shrink whatever is too tall until it fits. */
function fit() {
  if (innerWidth < 1000) return;
  const shrink = (els, tooTall) => { for (const e of els) e.style.zoom = ''; for (let z = .96; z >= .68 && tooTall(); z -= .04) for (const e of els) e.style.zoom = z; };
  const over = e => e.scrollHeight > e.clientHeight + 1, desk = $('.desk'), sheet = $('#sheet');
  if (desk) shrink([...desk.children], () => over(desk));
  if (sheet && modal && !['places', 'help'].includes(modal)) shrink([sheet.firstElementChild], () => over(sheet));
  const cols = document.querySelectorAll('.setup, .hero, .end .sheet, .brief .sheet');
  if (cols.length) shrink(cols, () => document.documentElement.scrollHeight > innerHeight + 1);
}
addEventListener('resize', fit); document.fonts?.ready.then(fit);

/** Count the hours down instead of jumping. */
let hoursShown = null;
function countHours() {
  const el = $('#hrs'); if (!el) return;
  const from = hoursShown ?? G.k.left, to = G.k.left; hoursShown = to;
  if (calm || from === to) return;
  const t0 = performance.now(), step = now => {
    if (!el.isConnected) return;
    const f = Math.min(1, Math.max(0, now - t0) / 800), v = Math.round(from + (to - from) * (1 - (1 - f) ** 3));
    el.textContent = `${plural(v, 'hour')} left`;
    if (f < 1) requestAnimationFrame(step);
  };
  el.textContent = `${plural(from, 'hour')} left`; requestAnimationFrame(step);
}

function animatePlane({ from, to }) {
  const pts = arc(from, to), line = $('#line'), plane = $('#plane'), zoom = $('.flight .map').viewBox.baseVal.width / 1000, T = calm ? 1 : 2200, t0 = performance.now();
  const step = now => {
    if (!plane.isConnected) return;
    const f = Math.min(1, Math.max(0, (now - t0) / T)), e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2, i = Math.min(pts.length - 1, Math.round(e * (pts.length - 1)));
    const a = pts[Math.max(0, i - 1)], b = pts[i] === a ? pts[1] : pts[i];
    line.setAttribute('d', pathOf(pts.slice(0, i + 1)));
    const jump = Math.abs(b[0] - a[0]) > 200;
    if (!jump) plane.setAttribute('transform', `translate(${pts[i][0]} ${pts[i][1]}) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI}) scale(${zoom})`);
    if (f < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const MIN_PLACES = 8;
const ACT = {
  start() { readSetup(); if (pool().length < MIN_PLACES) return note(`Turn on at least ${MIN_PLACES} countries first.`); newCase(); save(); draw(); },
  resume() { readSetup(); view = 'city'; if (G.k.cornered) modal = 'lineup'; draw(); },
  go() { view = 'city'; picks = {}; draw(); },
  home() { view = 'title'; draw(); },
  quit() { view = 'title'; modal = null; draw(); },
  sound() { setMuted(!isMuted()); draw(); },
  ask(d) { const s = G.k.spots[d.i]; if (s.asked) { if (s.lines) { talk = { spot: s, lines: s.lines }; draw(); } } else ask(+d.i); },
  board() { modal = 'board'; draw(); }, lineup() { modal = 'lineup'; draw(); },
  places() { readSetup(); modal = 'places'; draw(); }, help() { readSetup(); modal = 'help'; draw(); },
  close() { modal = null; draw(); }, team() { modal = 'team'; draw(); },
  phones() { readSetup(); if (!canPair) return note('Phones only work once the game is on your website. Play on this screen for now.'); way = 'phones'; G.room ||= newCode(); save(); openRoom(); draw(); },
  one() { way = 'one'; draw(); },
  own() { if (!canPair) return note('Phones only work once the game is on your website. Play on this device for now.'); way = 'own'; draw(); $('#myname')?.focus(); },
  nav() { gadget('me', 'nav', {}); }, inf() { gadget('me', 'inf', {}); }, time() { gadget('me', 'time', {}); }, answer(d) { gadget('me', 'time', d); },
  back() { way = ''; draw(); },
  nophones() { closeRoom(); way = view === 'title' ? '' : 'one'; modal = null; draw(); },
  makelead(d) { G.lead = d.id; save(); draw(); },
  kick(d) { kick(d.id); },
  fly(d) { fly(d.id); }, arrest(d) { arrest(d.id); },
  trait(d) { picks[d.t] = picks[d.t] === +d.v ? null : +d.v; draw(); },
  toggle(d) { G.off = G.off.includes(d.id) ? G.off.filter(x => x !== d.id) : [...G.off, d.id]; save(); draw(); },
  all(d) { G.off = G.off.filter(id => continent(byId[id]) !== d.g); save(); draw(); },
  none(d) { G.off = [...new Set([...G.off, ...ALL.filter(p => continent(p) === d.g).map(p => p.id)])]; save(); draw(); },
};
function readSetup() { const l = $('input[name=level]:checked'); if (l) G.level = l.value; save(); }
function note(t) { const n = $('#note'); n.textContent = t; try { n.hidePopover(); n.showPopover(); } catch { /* older browser: plain toast */ } n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 3500); }

document.addEventListener('click', e => {
  music.wake();
  const el = e.target.closest('[data-act]');
  if (!el || busy) return;
  const key = `[data-act="${el.dataset.act}"]` + ['id', 'i', 't', 'v', 'g'].filter(a => el.dataset[a] != null).map(a => `[data-${a}="${el.dataset[a]}"]`).join('');
  ACT[el.dataset.act](el.dataset);
  const again = (modal ? $('#modal') : $('#app')).querySelector(key);
  if (again && again.focus) again.focus({ preventScroll: true });
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#myname').value.trim();
  if (!name) return note('Type your name first.');
  G.me = G.myName = name; G.lead = 'me'; G.room ||= newCode(); save(); openRoom(); draw();
});
document.addEventListener('change', e => { if (e.target.closest('.setup')) readSetup(); });
document.addEventListener('mouseover', e => { const id = e.target.closest('.gate, .num')?.dataset.id; if (modal === 'board') document.querySelectorAll('#modal [data-id]').forEach(n => n.classList.toggle('hot', !!id && n.dataset.id === id)); });
document.addEventListener('keydown', e => {
  if (e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey || busy) return;
  const key = e.key.toLowerCase();
  if (key === 'm') return ACT.sound();
  if (view !== 'city') return;
  if (modal === 'board' && G.k.board[+key - 1]) return fly(G.k.board[+key - 1]);
  if (modal) return;
  if (G.k.spots[+key - 1]) ACT.ask({ i: +key - 1 });
  if (key === 'f') ACT.board();
  if (key === 'l') ACT.lineup();
});
$('#modal').addEventListener('cancel', e => { e.preventDefault(); if (!(G.k?.cornered && modal === 'lineup')) ACT.close(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !(G.k?.cornered && modal === 'lineup')) ACT.close(); });

setInterval(() => { if (view !== 'title' || modal || calm) return; const box = $('.title .flapbox'); if (!box) return; $('#app').classList.remove('in'); box.outerHTML = flap(pick(ALL.filter(famous)).city, 'big'); $('.title .flap').classList.add('go'); }, 4200);
if (G.room && canPair) openRoom(); else { G.room = ''; G.order = []; G.lead = ''; way = ''; }
draw();
