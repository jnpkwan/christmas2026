// Everything you hear is made here in code: a sneaky little walking tune, and the effects.
let ctx, out, muted = false, timer, step = 0, next = 0;
try { muted = localStorage.getItem('last-seen-in-muted') === '1'; } catch { /* no storage */ }

function start() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC(); out = ctx.createGain(); out.gain.value = muted ? 0 : .6; out.connect(ctx.destination);
  next = ctx.currentTime + .1; timer = setInterval(tune, 60);
}
function tone(f, t, len, { type = 'triangle', vol = .2, to } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function hiss(t, len, vol, f0, f1 = f0) {
  const n = Math.ceil(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t);
}
const hz = n => 440 * 2 ** ((n - 69) / 12);
const BASS = [38, 0, 45, 41, 43, 0, 50, 46, 36, 0, 43, 40, 41, 0, 45, 49];
const TUNE = [0, 0, 74, 0, 0, 72, 70, 0, 0, 0, 67, 0, 69, 0, 0, 0, 0, 0, 74, 0, 77, 0, 75, 0, 0, 72, 0, 0, 69, 0, 0, 0];
function tune() {
  if (!ctx || muted || document.hidden) { if (ctx) next = Math.max(next, ctx.currentTime + .1); return; }
  while (next < ctx.currentTime + .2) {
    const b = BASS[step % 16], m = TUNE[step % 32], bar = Math.floor(step / 32) % 3;
    if (b) tone(hz(b), next, .26, { vol: .13 });
    if (m && bar) tone(hz(m - (bar === 2 ? 12 : 0)), next, .3, { type: 'square', vol: .018 });
    if (step % 2) hiss(next, .04, .025, 7000);
    next += step % 2 ? .17 : .25; step++;
  }
}
const play = f => (...a) => { if (ctx && !muted) f(ctx.currentTime + .01, ...a); };
export const sfx = {
  arrive: play(t => { hiss(t, .5, .035, 900, 3200); tone(587, t + .12, .5, { type: 'sine', vol: .06 }); tone(880, t + .2, .7, { type: 'sine', vol: .05 }); }),
  coo: play(t => { tone(330, t, .16, { type: 'sine', to: 420, vol: .16 }); tone(400, t + .18, .3, { type: 'sine', to: 300, vol: .16 }); }),
  jet: play(t => hiss(t, 2.4, .22, 300, 1800)),
  stamp: play(t => { tone(120, t, .16, { vol: .5, to: 50 }); hiss(t, .06, .2, 900); }),
  sting: play(t => [50, 56, 62, 68].forEach((n, i) => tone(hz(n), t + i * .09, .7, { type: 'sawtooth', vol: .07 }))),
  win: play(t => [62, 66, 69, 74, 69, 74, 78].forEach((n, i) => tone(hz(n), t + i * .11, .4, { vol: .2 }))),
  lose: play(t => [57, 56, 55, 50].forEach((n, i) => tone(hz(n), t + i * .24, .4, { vol: .2 }))),
};
export const music = { wake: start };
export const isMuted = () => muted;
export function setMuted(v) { muted = v; if (out) out.gain.value = v ? 0 : .6; try { localStorage.setItem('last-seen-in-muted', v ? '1' : '0'); } catch { /* no storage */ } }
