// Spy: one canvas that everybody draws on at the same time. Used by the projector and the phones.
// Lines are stored in small pieces, so a phone only ever sends what's new:
//   draw/<round>/<player>/s/<c00012> = "<line number>:x,y x,y x,y"   on a 1000 x 1000 page
export const PAGE = 1000;
const LINE = 9, TAU = Math.PI * 2;
// 24 colors that stay apart on cream paper. More players than that get new ones made up.
const INK = ['#D7263D', '#1B6CA8', '#2E933C', '#F08A00', '#7B2CBF', '#00A6A6', '#E0479E', '#7A4A1E', '#161616', '#4FB9EA', '#8DB82F', '#FF5A36', '#3D348B', '#C9A400', '#0B6E4F', '#B56576', '#6C757D', '#A832FF', '#00B884', '#7A0B2E', '#4C7DFF', '#C77B30', '#FF7FB0', '#4B5D16'];
// Each player's color goes by the order they joined, so every screen agrees.
export function inkOf(players) {
  const o = {};
  Object.entries(players || {}).filter(([, p]) => p && p.name).sort((a, b) => (a[1].at || 0) - (b[1].at || 0) || (a[0] < b[0] ? -1 : 1))
    .forEach(([pid, p], i) => { o[pid] = { c: INK[i] || `hsl(${(i * 137.5) % 360} 70% 42%)`, av: p.av || '🎄' }; });
  return o;
}
export function readPiece(v) {
  const m = /^(\d{1,4}):([\d, ]{3,4000})$/.exec(typeof v === 'string' ? v : ''); if (!m) return null;
  const pts = m[2].split(' ').map((q) => q.split(',').map(Number)).filter((q) => q.length === 2 && q.every((n) => n >= 0 && n <= PAGE));
  return pts.length ? { n: +m[1], pts } : null;
}

// own = the player holding this phone. Their lines are drawn by the finger, not by what comes back from the database.
export function makeBoard(box, { own = null, rider = 60 } = {}) {
  const ink = document.createElement('canvas'), top = document.createElement('canvas'), a = ink.getContext('2d'), b = top.getContext('2d');
  box.classList.add('paper'); box.append(ink, top);
  const P = new Map(); // player -> { keys, lines: [{ n, pts }], queue: [{ n, p }], at, seen }
  let look = {}, sig = '', first = true, raf = 0, last = 0, focus = null, focusAt = 0, S = 0;
  const get = (pid) => { let q = P.get(pid); if (!q) P.set(pid, q = { keys: new Set(), lines: [], queue: [], at: null, seen: 0 }); return q; };
  const color = (pid) => (look[pid] || {}).c || '#2A211D';

  function size() {
    const w = Math.round(box.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!w || w === S) return;
    S = w; [ink, top].forEach((c) => { c.width = c.height = w; });
    redraw(); go();
  }
  const ro = new ResizeObserver(size); ro.observe(box);
  const pen = (x, c, wide = LINE) => { x.setTransform(S / PAGE, 0, 0, S / PAGE, 0, 0); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = c; x.lineWidth = wide; };
  function trace(x, pts) {
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 1) x.lineTo(pts[0][0] + .1, pts[0][1]); else for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.stroke();
  }
  function redraw() {
    if (!S) return;
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, S, S);
    a.globalAlpha = focus ? .13 : 1;
    P.forEach((q, pid) => { if (pid !== focus) { pen(a, color(pid)); q.lines.forEach((l) => trace(a, l.pts)); } });
    a.globalAlpha = 1;
  }
  // Add one point to a player's lines and ink it.
  function put(pid, n, p) {
    const q = get(pid); let l = q.lines[q.lines.length - 1];
    if (!l || l.n !== n) q.lines.push(l = { n, pts: [] });
    const from = l.pts[l.pts.length - 1]; l.pts.push(p); q.at = p; q.seen = performance.now();
    if (!focus && S) { pen(a, color(pid)); trace(a, from ? [from, p] : [p]); }
    go();
  }
  // Everyone's lines as they are now. New pieces get drawn on, one point at a time.
  function sync(draws, players) {
    look = inkOf(players); let dirty = false;
    const s2 = Object.keys(look).map((p) => p + look[p].c).join(); if (s2 !== sig) { sig = s2; dirty = true; }
    new Set([...P.keys(), ...Object.keys(draws || {})]).forEach((pid) => {
      if (pid === own && !first) return;
      const src = look[pid] ? ((draws || {})[pid] || {}).s || {} : {}, keys = Object.keys(src).sort(), q = get(pid);
      const have = new Set(keys);
      if ([...q.keys].some((k) => !have.has(k))) { q.keys.clear(); q.lines = []; q.queue = []; dirty = true; // an undo
        keys.forEach((k) => { const r = readPiece(src[k]); q.keys.add(k); if (r) r.pts.forEach((p) => add(q, r.n, p)); });
      } else keys.forEach((k) => {
        if (q.keys.has(k)) return; q.keys.add(k);
        const r = readPiece(src[k]); if (!r) return;
        if (first) { r.pts.forEach((p) => add(q, r.n, p)); dirty = true; } else r.pts.forEach((p) => q.queue.push({ n: r.n, p }));
      });
    });
    first = false;
    if (dirty) redraw();
    go();
  }
  const add = (q, n, p) => { let l = q.lines[q.lines.length - 1]; if (!l || l.n !== n) q.lines.push(l = { n, pts: [] }); l.pts.push(p); };
  function undo(pid) { const q = get(pid), l = q.lines.pop(); redraw(); go(); return l; }

  function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(t) {
    raf = 0; if (!box.isConnected) { ro.disconnect(); return; }
    const dt = Math.min(.1, (t - last) / 1000); last = t; let busy = false;
    P.forEach((q, pid) => {
      if (!q.queue.length) return; busy = true;
      // Catch up within about a quarter of a second, so lines glide instead of jumping.
      let n = Math.max(1, Math.ceil(q.queue.length * Math.min(1, dt / .22)));
      while (n-- && q.queue.length) { const e = q.queue.shift(); put(pid, e.n, e.p); }
    });
    if (S) {
      b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, S, S);
      if (focus) busy = spotlight(t) || busy;
      else P.forEach((q, pid) => { if (q.at && pid !== own && t - q.seen < 1100) { busy = true; ride(q.at, pid, Math.min(1, (1100 - (t - q.seen)) / 300)); } });
    }
    if (busy) go();
  }
  // The avatar rides on the tip of the line.
  function ride(p, pid, alpha = 1, k = 1) {
    b.setTransform(S / PAGE, 0, 0, S / PAGE, 0, 0); b.globalAlpha = alpha;
    const r = rider * k, x = Math.min(PAGE - r * .6, Math.max(r * .6, p[0])), y = Math.min(PAGE - r * .6, Math.max(r * .6, p[1] - r * .75));
    b.beginPath(); b.arc(x, y, r * .62, 0, TAU); b.fillStyle = '#fff'; b.fill(); b.lineWidth = r * .1; b.strokeStyle = color(pid); b.stroke();
    b.font = `${r * .8}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillStyle = '#000'; b.fillText((look[pid] || {}).av || '🎄', x, y + r * .05);
    b.globalAlpha = 1;
  }
  // One player's lines in full color, drawn again from the start. Everyone else fades back.
  function spotlight(t) {
    const q = P.get(focus); if (!q) return false;
    const total = q.lines.reduce((n, l) => n + l.pts.length, 0), k = Math.min(1, (t - focusAt) / 1100); let left = Math.ceil(total * k), tip = null;
    [['#F3EEE3', LINE * 3], [color(focus), LINE * 1.5]].forEach(([c, w]) => { pen(b, c, w); let m = left; for (const l of q.lines) { if (m <= 0) break; const pts = l.pts.slice(0, m); trace(b, pts); m -= l.pts.length; tip = pts[pts.length - 1]; } });
    if (tip) ride(tip, focus, 1, 1.25);
    return k < 1;
  }
  function show(pid) { if (focus === (pid || null)) return; focus = pid || null; focusAt = performance.now(); P.forEach((q) => { q.seen = 0; }); redraw(); go(); }
  // Finish anything still being drawn on.
  function settle() { P.forEach((q) => { q.queue.forEach((e) => add(q, e.n, e.p)); q.queue = []; }); redraw(); }
  size();
  return { sync, put, undo, show, settle, has: (pid) => !!(P.get(pid) && (P.get(pid).lines.length || P.get(pid).queue.length)), lines: (pid) => get(pid).lines, active: (pid) => { const q = P.get(pid); return !!q && performance.now() - q.seen < 600; } };
}
