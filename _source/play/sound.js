// Projector sound, made in code (no files, no songs). It's on from the start: it begins by itself where the browser
// allows that, and otherwise with the first click, tap or key anywhere on the page.
// Nothing here may ever stop the game: if sound isn't available, every call does nothing.
const KEY = 'gamenight-sound';
let vol = .7, muted = false, away = false, ctx = null, out = null, hiss = null, onChange = () => {}, last = {};
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.vol >= 0 && s.vol <= 1) vol = s.vol; } catch { /* private mode */ }
try { muted = sessionStorage.getItem(KEY) === 'muted'; } catch { /* private mode */ } // a mute lasts through a refresh, but a new tab always starts with sound
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ vol })); sessionStorage.setItem(KEY, muted ? 'muted' : ''); } catch { /* private mode */ } };
const level = () => (muted || away ? 0 : vol * vol * 1.1);

// Safari can leave sound that was set up before the first click silent for good, so that click starts it over.
let early = true, held = true; // held = the browser was still keeping the sound back when this click began
// On an iPhone this plays even with the ring switch on silent, like a video does.
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* fine */ }
function unlock(e) {
  if (e && e.type === 'pointerdown') held = !ctx || ctx.state !== 'running';
  try {
    if (e && early) { early = false; if (ctx && ctx.state !== 'running') { ctx.onstatechange = null; ctx.close().catch(() => {}); ctx = null; } }
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(ctx.destination);
      out = ctx.createGain(); out.gain.value = level(); out.connect(lim);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ctx.onstatechange = () => onChange();
    }
    if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  } catch { ctx = null; }
}
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, unlock, true));

const ok = () => ctx && ctx.state === 'running' && !muted && !away && vol > 0;
// One note: rises fast, fades out. to = where the pitch slides.
function note(f, at, len, g = .3, type = 'sine', to = 0, cut = 0) {
  const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  let end = o; if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); end = l; }
  end.connect(a); a.connect(out); o.start(t); o.stop(t + len + .05);
}
// A puff of noise through a filter: whooshes, drums, bells, cymbals.
function puff(at, len, g, type, f, to = 0, q = 1, soft = 0) {
  const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), a = ctx.createGain(), t = ctx.currentTime + at;
  s.buffer = hiss; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (soft || .005)); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(l); l.connect(a); a.connect(out); s.start(t, Math.random()); s.stop(t + len + .05);
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175];
const jingle = (at, g = .12) => { [4100, 5300, 6700].forEach((f) => note(f * (1 + Math.random() * .02), at, .16, g * .3)); puff(at, .09, g, 'highpass', 6500); };
const brass = (f, at, len, g = .16) => { note(f, at, len, g, 'sawtooth', 0, 1900); note(f * 1.004, at, len, g * .7, 'sawtooth', 0, 1400); };
const kinds = {
  beep: () => note(660, 0, .16, .28, 'triangle'),
  go: () => { note(1320, 0, .45, .3, 'triangle'); note(990, 0, .45, .18, 'triangle'); puff(0, .7, .5, 'bandpass', 400, 4200, 1.2, .25); },
  tick: () => { note(1150, 0, .06, .2, 'square', 900, 3000); },
  time: () => { note(392, 0, .5, .25, 'triangle'); note(262, .02, .6, .25, 'triangle'); },
  pop: () => { const f = SCALE[Math.floor(Math.random() * SCALE.length)]; note(f * .6, 0, .11, .22, 'sine', f * 1.5); },
  whoosh: () => puff(0, .55, .35, 'bandpass', 300, 2600, 1.4, .2),
  start: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, i * .09, .35, .22, 'triangle')); jingle(.36); jingle(.5); },
  hit: () => { note(150, 0, .5, .7, 'sine', 42); puff(0, 1.1, .3, 'highpass', 5000); [523, 659, 784].forEach((f) => note(f, .02, .8, .14, 'triangle')); },
  sparkle: () => [1047, 1319, 1568, 2093, 2637].forEach((f, i) => note(f, i * .06, .3, .1)),
  lead: () => { note(659, 0, .12, .2, 'triangle'); note(988, .1, .25, .22, 'triangle'); },
  baton: () => { jingle(0); jingle(.11); },
  bells: () => { for (let i = 0; i < 14; i++) jingle(i * .13, i % 2 ? .09 : .16); [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .12, .5, .16, 'triangle')); },
  caught: () => { note(150, 0, .5, .7, 'sine', 42); puff(0, .5, .3, 'bandpass', 1800); [392, 494, 587, 784].forEach((f, i) => brass(f, .05 + i * .1, i > 2 ? .7 : .16, .12)); },
  away: () => note(420, 0, .75, .22, 'triangle', 1500),
  climb: () => { note(330, 0, .8, .16, 'triangle', 990); puff(0, .7, .16, 'bandpass', 500, 3000, 1.5, .3); },
  fanfare: () => { [[392, 0, .16], [392, .18, .16], [392, .36, .16], [523, .54, .5], [440, 1.06, .2], [494, 1.28, .2], [523, 1.5, .25], [659, 1.76, 1.6]].forEach(([f, t, l]) => { brass(f, t, l); brass(f * .75, t, l, .07); }); [784, 1047, 1319].forEach((f) => brass(f, 1.76, 1.7, .1)); note(98, 1.76, 1, .5, 'sine', 48); puff(1.76, 1.8, .28, 'highpass', 5000); for (let i = 0; i < 12; i++) jingle(1.8 + i * .13, .1); }
};
let rolling = null;
unlock();
export const sfx = {
  play(name) { try { if (!ok() || !kinds[name]) return; const t = ctx.currentTime; if (t - (last[name] || -1) < .045) return; last[name] = t; kinds[name](); } catch { /* never stop the game */ } },
  // A drumroll that gets louder for this many milliseconds.
  roll(ms) {
    try {
      this.stop(); if (!ok() || ms < 250) return;
      const g = ctx.createGain(), t = ctx.currentTime, len = ms / 1000, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), trem = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      s.buffer = hiss; s.loop = true; l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(1300, t + len);
      trem.gain.value = .5; lfo.type = 'sawtooth'; lfo.frequency.value = 23; depth.gain.value = -.5; lfo.connect(depth); depth.connect(trem.gain);
      g.gain.setValueAtTime(.12, t); g.gain.linearRampToValueAtTime(.75, t + len); g.gain.linearRampToValueAtTime(.0001, t + len + .05);
      s.connect(l); l.connect(trem); trem.connect(g); g.connect(out); s.start(t); lfo.start(t); s.stop(t + len + .1); lfo.stop(t + len + .1); rolling = { s, lfo };
    } catch { /* never stop the game */ }
  },
  stop() { if (rolling) { try { rolling.s.stop(); rolling.lfo.stop(); } catch { /* already over */ } rolling = null; } },
  get held() { return held; }, get playing() { return !!ctx && ctx.state === 'running'; }, get muted() { return muted; }, get vol() { return vol; },
  set(v, m) { vol = Math.max(0, Math.min(1, v)); muted = m; save(); try { if (out) out.gain.setTargetAtTime(level(), ctx.currentTime, .02); } catch { /* fine */ } if (m) this.stop(); onChange(); },
  // A projector is showing the game: the sound comes from there.
  away(on) { if (on === away) return; away = on; if (on) this.stop(); try { if (out) out.gain.setTargetAtTime(level(), ctx.currentTime, .02); } catch { /* fine */ } onChange(); }, get gone() { return away; },
  onChange(f) { onChange = f; }
};
