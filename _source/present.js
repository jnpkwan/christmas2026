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
  let n = { snow: 140, snowlite: 50, stars: 170, sparks: 60, fireflies: 40 , confetti: 150 }[m] || 0;
  if (small()) n = Math.round(n * .45);
  parts = Array.from({ length: n }, () =>
    m === 'confetti' ? { x: rnd(0, W), y: rnd(-H * 1.2, -10), w: rnd(6, 11), h: rnd(10, 18), vy: rnd(1.6, 3.6), vx: rnd(-.6, .6), r: rnd(0, 6.28), vr: rnd(-.12, .12), p: rnd(0, 6.28), c: ['#FF2D55', '#FF5FA2', '#19E6A0', '#FFE3B8', '#FFFFFF', '#7C5CFF', '#FF9E7A'][Math.floor(rnd(0, 7))] }
    : m === 'stars' ? { x: rnd(0, W), y: rnd(0, H * .75), r: rnd(.4, 1.8), p: rnd(0, 6.28), s: rnd(.01, .04) }
    : m === 'sparks' || m === 'fireflies' ? { x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 2.4), vy: rnd(-.5, -.12), vx: rnd(-.2, .2), a: rnd(.2, .9), p: rnd(0, 6.28) }
    : { x: rnd(0, W), y: rnd(-H, H), r: rnd(1, m === 'snow' ? 3.2 : 2.3), vy: rnd(.4, 1.4), vx: rnd(-.3, .3), p: rnd(0, 6.28) });
}
function tick() {
  cx.clearRect(0, 0, W, H);
  for (const q of parts) {
    if (mode === 'confetti') { q.p += .05; q.r += q.vr; q.x += q.vx + Math.sin(q.p) * .6; q.y += q.vy; if (q.y > H + 20) { q.y = rnd(-80, -10); q.x = rnd(0, W); } cx.save(); cx.translate(q.x, q.y); cx.rotate(q.r); cx.scale(1, Math.cos(q.p * 1.6)); cx.globalAlpha = .95; cx.fillStyle = q.c; cx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); cx.restore(); continue; }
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
let flyTimer, cueTimer, settled = false;
const cue = $('cue'), cueT = cue.querySelector('.cue-t'), cueI = cue.querySelector('i');
const touch = matchMedia('(pointer: coarse)').matches;
// More to read below? (A few pixels of slack doesn't count.)
const more = (sc) => sc.scrollHeight - sc.clientHeight - sc.scrollTop > 8;
function updateCue() {
  const sc = scenes[cur];
  if (!settled) { cue.classList.remove('show'); return; }
  const down = more(sc);
  if (!down && cur === last) { cue.classList.remove('show'); return; }
  cueT.textContent = down ? 'Scroll for more' : cur === 0 ? (touch ? 'Tap to begin' : 'Click to begin') : (touch ? 'Tap for next' : 'Click for next');
  cueI.textContent = down ? '↓' : '›';
  cue.classList.toggle('down', down);
  cue.classList.add('show');
}
cue.onclick = () => {
  const sc = scenes[cur];
  if (more(sc)) sc.scrollBy({ top: sc.clientHeight * 0.7, behavior: 'smooth' }); else go(cur + 1);
};
scenes.forEach((sc) => sc.addEventListener('scroll', () => { if (sc === scenes[cur]) updateCue(); }, { passive: true }));

// When does this slide finish animating? Longest finite CSS animation, or the map's star flight.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function settleTime(s) {
  if (calm) return 0;
  let end = 0;
  try {
    s.getAnimations({ subtree: true }).forEach((a) => {
      const t = a.effect && a.effect.getComputedTiming();
      if (t && isFinite(t.endTime)) end = Math.max(end, t.endTime);
    });
  } catch {}
  s.querySelectorAll('[style*="--d"]').forEach((el) => {
    const d = parseFloat(el.style.getPropertyValue('--d')); if (!isNaN(d)) end = Math.max(end, (d + 1) * 1000);
  });
  if (s.querySelector('animateMotion')) end = Math.max(end, 6500);
  return Math.min(end, 9000);
}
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
  document.body.classList.toggle('at-end', cur === last);
  settled = false; updateCue(); clearTimeout(cueTimer);
  cueTimer = setTimeout(() => { settled = true; updateCue(); }, settleTime(s) + 300);
  try { history.replaceState(null, '', cur ? '#scene-' + (cur + 1) : location.pathname); } catch {}
}
dotEls.forEach((d, k) => d.onclick = () => go(k));

// Mouse: click anywhere to advance. Touch: swipe either way, or tap (left edge goes back).
document.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  if (e.target.closest('button,a')) return;
  go(cur + 1);
});
let sx = 0, sy = 0, st = 0;
document.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
document.addEventListener('touchend', (e) => {
  const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
  if (e.target.closest && e.target.closest('button,a')) return;
  if (Date.now() - st < 400 && Math.abs(dx) < 10 && Math.abs(dy) < 10) { go(cur + (t.clientX < innerWidth * 0.25 ? -1 : 1)); return; }
  if (Date.now() - st > 800 || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  go(cur + (dx < 0 ? 1 : -1));
}, { passive: true });
document.addEventListener('keydown', (e) => {
  if (['ArrowRight', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
});

const start = /^#scene-(\d+)$/.exec(location.hash);
go(start ? Number(start[1]) - 1 : 0);
