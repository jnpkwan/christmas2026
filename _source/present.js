import { connect } from './shared.js';
import { mountBallot } from './ballot.js';

const $ = (id) => document.getElementById(id);
const scenes = [...document.querySelectorAll('.scene')];
const last = scenes.length - 1;
let cur = -1;

/* ---------------- particles ---------------- */
const cv = $('fx'), cx = cv.getContext('2d');
let W = 0, H = 0, mode = 'none', parts = [];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth < 700;
function size() { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); }
size(); addEventListener('resize', size);
const rnd = (a, b) => a + Math.random() * (b - a);
function spawn(m) {
  let n = { snow: 140, snowlite: 50, stars: 170, sparks: 60, fireflies: 40 }[m] || 0;
  if (small()) n = Math.round(n * .45);
  parts = Array.from({ length: n }, () =>
    m === 'stars' ? { x: rnd(0, W), y: rnd(0, H * .75), r: rnd(.4, 1.8), p: rnd(0, 6.28), s: rnd(.01, .04) }
    : m === 'sparks' || m === 'fireflies' ? { x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 2.4), vy: rnd(-.5, -.12), vx: rnd(-.2, .2), a: rnd(.2, .9), p: rnd(0, 6.28) }
    : { x: rnd(0, W), y: rnd(-H, H), r: rnd(1, m === 'snow' ? 3.2 : 2.3), vy: rnd(.4, 1.4), vx: rnd(-.3, .3), p: rnd(0, 6.28) });
}
function tick() {
  cx.clearRect(0, 0, W, H);
  for (const q of parts) {
    if (mode === 'stars') { q.p += q.s; cx.globalAlpha = .35 + .65 * Math.abs(Math.sin(q.p)); cx.fillStyle = '#FFF6E0'; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill(); }
    else if (mode === 'sparks' || mode === 'fireflies') { q.p += .03; q.x += q.vx + (mode === 'fireflies' ? Math.sin(q.p) * .4 : 0); q.y += q.vy; if (q.y < -10) { q.y = H + 10; q.x = rnd(0, W); } cx.globalAlpha = mode === 'fireflies' ? q.a * (.5 + .5 * Math.sin(q.p * 2)) : q.a; cx.fillStyle = mode === 'fireflies' ? '#FFD98A' : '#E2B86B'; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill(); }
    else { q.p += .02; q.x += q.vx + Math.sin(q.p) * .3; q.y += q.vy; if (q.y > H + 5) { q.y = -5; q.x = rnd(0, W); } cx.globalAlpha = .8; cx.fillStyle = '#FFFFFF'; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill(); }
  }
  cx.globalAlpha = 1;
  if (!reduce) requestAnimationFrame(tick);
}
function setFx(m) { mode = m; spawn(m); if (reduce) tick(); }
if (!reduce) requestAnimationFrame(tick);

/* ---------------- navigation ---------------- */
const dots = $('dots');
dots.innerHTML = scenes.map((_, i) => `<button class="dot" type="button" aria-label="Go to scene ${i + 1}"></button>`).join('');
const dotEls = [...dots.children];
let flyTimer;
function go(i) {
  i = Math.max(0, Math.min(i, last));
  if (i === cur) return;
  if (cur >= 0) scenes[cur].classList.remove('on');
  cur = i;
  const s = scenes[cur];
  s.scrollTop = 0;
  void s.offsetWidth; s.classList.add('on');
  setFx(s.dataset.fx || 'none');
  const am = s.querySelector('animateMotion');
  clearTimeout(flyTimer);
  if (am) flyTimer = setTimeout(() => { try { am.beginElement(); } catch {} }, 1000);
  dotEls.forEach((d, k) => d.classList.toggle('on', k === cur));
  $('prev').disabled = cur === 0;
  $('next').disabled = cur === last;
  document.body.classList.toggle('at-end', cur === last);
  try { history.replaceState(null, '', cur ? '#scene-' + (cur + 1) : location.pathname); } catch {}
}
$('next').onclick = () => go(cur + 1);
$('prev').onclick = () => go(cur - 1);
dotEls.forEach((d, k) => d.onclick = () => go(k));
$('skip').onclick = () => go(last);

// Mouse: click anywhere to advance. Touch: swipe left or right.
document.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  if (e.target.closest('button,a,.ballot')) return;
  go(cur + 1);
});
let sx = 0, sy = 0, st = 0;
document.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
document.addEventListener('touchend', (e) => {
  const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
  if (Date.now() - st > 800 || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  if (e.target.closest && e.target.closest('.ballot .opt')) return;
  go(cur + (dx < 0 ? 1 : -1));
}, { passive: true });
document.addEventListener('keydown', (e) => {
  if (['ArrowRight', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
});

/* ---------------- ballot at the end ---------------- */
mountBallot($('ballot'), connect());

const start = /^#scene-(\d+)$/.exec(location.hash);
go(start ? Number(start[1]) - 1 : 0);
