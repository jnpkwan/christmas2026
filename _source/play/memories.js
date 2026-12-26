// The keepsake page: find yourself, swipe through your pictures, save or share them.
import { net, isCode, joinRoom } from './net.js';
import { esc } from './common.js';
import { cardsFor } from './cards.js';
import { initial } from './faces.js';

const $ = (id) => document.getElementById(id), once = (p) => new Promise((yes) => { let off, done = false; off = net.on(p, (v) => { if (done) return; done = true; yes(v); setTimeout(() => off && off(), 0); }); });
const pic = (src) => new Promise((yes) => { if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src || '')) return yes(null); const i = new Image(); i.onload = () => yes(i); i.onerror = () => yes(null); i.src = src; });
const mine = () => { try { return localStorage.getItem('gamenight-me') || ''; } catch { return ''; } };
// Anyone taken off the player list during the night still has their points, answers and drawings. Their name is in the votes they got.
function bringBack(d) {
  const seen = {}; Object.values(d.ans).forEach((r) => Object.values(r || {}).forEach((v) => { if (v && v.c && v.n) { const q = seen[v.c] = seen[v.c] || {}; q[v.n] = (q[v.n] || 0) + 1; } }));
  new Set(Object.values(d.points).flatMap((r) => Object.keys(r || {}))).forEach((pid) => { if (d.players[pid] || !seen[pid]) return; const name = Object.entries(seen[pid]).sort((a, b) => b[1] - a[1])[0][0]; d.players[pid] = { name, av: initial(name), left: true }; });
}
let d = null, set = null, tall = false, files = [], turn = 0;

// Which game: the link says so, or it's the last one this phone played in.
const code = () => { const c = (new URLSearchParams(location.search).get('c') || '').toUpperCase(); if (c) return c; try { return localStorage.getItem('gamenight-in') || ''; } catch { return ''; } };
async function load() {
  if (!(await joinRoom(code()))) return false;
  const [players, points, ans, catfix, meta, taps, pics] = await Promise.all(['players', 'points', 'ans', 'catfix', 'meta', 'tap', 'draw/pics'].map(once));
  d = { players: players || {}, points: points || {}, ans: ans || {}, catfix: catfix || {}, meta: meta || {}, taps: taps || {}, pics: pics || {}, faces: {} };
  bringBack(d);
  await Promise.all(Object.keys(d.players).map(async (p) => { d.faces[p] = await pic((d.pics[p] || {}).d); }));
  const F = [new FontFace('Keep Display', 'url(../fonts/bricolage.woff2) format("woff2")', { weight: '200 800' }), new FontFace('Keep Text', 'url(../fonts/inter.woff2) format("woff2")', { weight: '100 900' })];
  await Promise.all(F.map((f) => f.load().then((q) => document.fonts.add(q)).catch(() => 0)));
  return true;
}
const drawings = {}; // each round is fetched once
const getDraw = (k, pid) => { const p = pid ? `draw/${k}/${pid}` : `draw/${k}`; drawings[p] = drawings[p] || once(p); return drawings[p].then((v) => (pid ? { [pid]: v } : v)); };

function choose() {
  turn++; const L = Object.entries(d.players).filter(([, p]) => p && p.name).sort((a, b) => a[1].name.localeCompare(b[1].name));
  $('app').innerHTML = L.length ? `<h1>Who are you?</h1><p class="lead">Tap your name to see your pictures from the games.</p><div class="names">${L.map(([pid, p]) => `<button data-p="${esc(pid)}">${d.faces[pid] ? `<img src="${d.faces[pid].src}" alt="">` : `<i>${esc(p.av || '🎄')}</i>`}<span>${esc(p.name)}</span></button>`).join('')}</div>`
    : '<h1>These pictures are gone</h1><p class="lead">The game has been cleared. Merry Christmas!</p>';
  scrollTo(0, 0);
}
const canShare = () => { try { return !!(navigator.canShare && navigator.share && files.length && navigator.canShare({ files: [files[0].file] })); } catch { return false; } };
async function open(pid) {
  const t = ++turn; $('app').innerHTML = '<p class="wait">Making your pictures…</p>'; scrollTo(0, 0);
  set = await cardsFor(pid, d, getDraw); if (t !== turn) return; if (!set) return choose();
  $('app').innerHTML = `<header><h1>${esc(set.s.name)}</h1><button id="other">Someone else</button></header>${d.faces[pid] && !d.players[pid].own ? '' : `<label class="photo">${d.faces[pid] ? 'Change' : 'Add'} my photo<input type="file" accept="image/*"></label>`}
    <div class="size" role="group" aria-label="Size"><button data-tall="" class="on">Post</button><button data-tall="1">Story</button></div>
    <div id="strip"></div><footer><button id="all" class="go" disabled>One moment…</button><p id="how"></p></footer>`;
  await paint(t);
}
async function paint(t) {
  files = []; $('strip').innerHTML = ''; $('strip').className = tall ? 'tall' : ''; $('all').disabled = true; $('strip').scrollLeft = 0;
  const who = set.s.name.normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'me';
  for (const [i, c] of set.cards.entries()) {
    const v = c.paint(tall), b = await new Promise((yes) => v.toBlob(yes, 'image/jpeg', .94)); v.width = v.height = 0; if (t !== turn) return;
    const name = `christmas-2026-${who}-${i + 1}-${c.id}.jpg`, file = new File([b], name, { type: 'image/jpeg' });
    const src = await new Promise((yes) => { const r = new FileReader(); r.onload = () => yes(r.result); r.readAsDataURL(b); }); if (t !== turn) return;
    files.push({ file, src, name });
    const f = document.createElement('figure'); f.innerHTML = `<img alt="Picture ${i + 1} of ${set.cards.length}" src="${src}"><button data-one="${i}"></button>`; $('strip').appendChild(f);
  }
  const share = canShare(); document.querySelectorAll('[data-one]').forEach((b) => { b.textContent = share ? 'Share' : 'Save'; });
  $('all').disabled = false; $('all').textContent = share ? `Share or save all ${files.length}` : `Save all ${files.length}`;
  $('how').textContent = share ? 'Pick Instagram, or save them to your photos first and post them together.' : 'If nothing happens, press and hold a picture to save it.';
}
async function send(list) {
  if (canShare()) { try { if (navigator.canShare({ files: list.map((f) => f.file) })) { await navigator.share({ files: list.map((f) => f.file) }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } }
  for (const f of list) { const a = document.createElement('a'); a.href = f.src; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); await new Promise((r) => setTimeout(r, 350)); }
}
// A photo for someone whose selfie is gone. It stays on this phone.
document.addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0]; if (!f || !set) return; const pid = set.s.pid, url = URL.createObjectURL(f), i = new Image();
  i.onload = () => { const q = Math.min(i.naturalWidth, i.naturalHeight), v = document.createElement('canvas'); v.width = v.height = 600; v.getContext('2d').drawImage(i, (i.naturalWidth - q) / 2, (i.naturalHeight - q) / 2, q, q, 0, 0, 600, 600); URL.revokeObjectURL(url); const k = new Image(); k.onload = () => { d.faces[pid] = k; d.players[pid].own = true; if (set.s.pid === pid) open(pid); }; k.src = v.toDataURL('image/jpeg', .92); };
  i.onerror = () => { URL.revokeObjectURL(url); $('how').textContent = 'That photo didn’t open. Try another one.'; }; i.src = url;
});
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.p) return open(b.dataset.p);
  if (b.id === 'other') return choose();
  if (b.id === 'stay') return start();
  if (b.id === 'all') return send(files);
  if (b.dataset.one) return send([files[+b.dataset.one]]);
  if ('tall' in b.dataset) { tall = !!b.dataset.tall; document.querySelectorAll('[data-tall]').forEach((q) => q.classList.toggle('on', q === b)); paint(++turn); }
});

/* ---------- out of Messenger ---------- */
// Messenger, Facebook and Instagram open links in a browser of their own, where pictures don't save. Hand the page to the real one.
const UA = navigator.userAgent, inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram/.test(UA), android = /Android/.test(UA);
function outside() {
  const u = new URL(location.href), p = u.searchParams.get('p') || mine(); if (p) u.searchParams.set('p', p); if (isCode(code())) u.searchParams.set('c', code()); u.hash = ''; // so their own pictures open there
  const bare = u.href.replace(/^https?:\/\//, ''), how = u.protocol.slice(0, -1);
  return android ? `intent://${bare}#Intent;scheme=${how};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end` : `x-safari-${how}://${bare}`;
}
function leave() {
  const to = outside(), name = android ? 'your browser' : 'Safari';
  $('app').innerHTML = `<div class="out"><h1>Open this in ${name}</h1><p class="lead">Your pictures won’t save properly inside this app.</p><a class="go" href="${esc(to)}">Open in ${name}</a><p class="lead">Nothing happened? Tap the ••• menu on this screen, then choose to open it in your browser.</p><button id="stay">Stay here</button></div>`;
  let tried = false; try { tried = !!sessionStorage.getItem('keep-out'); sessionStorage.setItem('keep-out', '1'); } catch { /* try anyway */ }
  if (!tried) setTimeout(() => { location.href = to; }, 250); // once by itself, then it's their tap
}
function start() {
  $('app').innerHTML = '<p class="wait">Getting your pictures…</p>';
  const slow = setTimeout(() => { const w = document.querySelector('.wait'); if (w && !d) w.textContent = 'Still loading. Check your connection…'; }, 9000);
  load().then((there) => { clearTimeout(slow); if (!there) { $('app').innerHTML = '<h1>These pictures are gone</h1><p class="lead">A game’s pictures are kept for three days. Still playing? Ask the host for the link again.</p>'; return; } const p = new URLSearchParams(location.search).get('p') || mine(); if (d.players[p] && d.players[p].name) open(p); else choose(); });
}
if (inApp) leave(); else start();
