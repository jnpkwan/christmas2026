// The keepsakes: one set of pictures per player, 1080 x 1350 for a post, or 1080 x 1920 for a story.
// Drawn on a canvas on the player's own phone. Nothing is uploaded or saved anywhere else.
import { G, NAMES, buildSteps, gamesOf, elvesOf, ranking, catGroups, voteGroups, teamOf, fmt } from './common.js';
import { linesOf, PAGE } from './draw.js';

export const W = 1080, H = 1350, TALL = 1920;
const M = 84, CREAM = '#FFF8EC', INK = '#2A1714', RED = '#C8203A', GOLD = '#F6CB77', WINE = '#561120';
const DISPLAY = '"Keep Display",Arial,sans-serif', TEXT = '"Keep Text",Arial,sans-serif';
const TINTS = ['#C8203A', '#2B5C47', '#B25C1C', '#66792B', '#7E1D2E', '#8A5A12'];
const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
const some = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many || `${one}s`}`;

/* ---------- what happened ---------- */
// d = { players, points, ans, catfix, meta, taps }. Everything here comes from what was saved on the night.
export function story(pid, d) {
  const steps = buildSteps(), rk = ranking(d.players, d.points), row = rk.find((r) => r.pid === pid); if (!row) return null;
  const pts = (k) => +(d.points[k] || {})[pid] || 0;
  const valid = (k) => { const end = (d.meta[k] || {}).end, o = {}; Object.entries(d.ans[k] || {}).forEach(([p, v]) => { if (d.players[p] && v && v.c && !(end && v.t > end)) o[p] = v; }); return o; };
  const only = [], voted = [], elf = [], drawn = []; let answered = 0, whacks = 0, tapped = 0, picked = 0, caught = 0, away = 0;
  const race = [];
  steps.forEach((s) => {
    const k = s.key, m = d.meta[k] || {}, A = ['cat', 'mlt', 'spy'].includes(s.type) ? valid(k) : {};
    if (s.type === 'cat' && A[pid]) {
      answered++;
      const g = catGroups(A, m.letter || s.letter, d.catfix[k]).find((q) => q.items.some((i) => i.pid === pid));
      if (g && g.status === 'u') only.push({ text: String(A[pid].c).trim(), letter: m.letter || s.letter, about: s.prompt });
    }
    if (s.type === 'mlt') {
      if (pts(k)) picked++;
      const g = voteGroups(A, d.players).find((q) => q.who === pid);
      if (g) voted.push({ text: s.prompt.replace(/^Who’s most likely to /, '').replace(/\?$/, '').replace(/\btheir own\b/, 'my own'), votes: g.items.length, top: g.top });
    }
    if (s.type === 'tap' && !s.tie && d.taps[k] && d.taps[k][pid] !== undefined) { whacks += +d.taps[k][pid] || 0; tapped++; }
    if (s.type === 'spy' && m.spy) {
      const w = G.spy.words[m.pair], elves = elvesOf(m), me = elves.includes(pid); if (!w) return;
      const mine = w[(me ? 1 : 0) ^ (m.flip ? 1 : 0)], other = w[(me ? 0 : 1) ^ (m.flip ? 1 : 0)];
      drawn.push({ key: k, word: mine, elf: me });
      if (me && Object.keys(A).length) { const by = Object.entries(A).filter(([p, v]) => v.c === pid && p !== pid).length; elf.push({ key: k, mine, other, away: !!pts(k), by, two: elves.length === 2 }); if (pts(k)) away++; } else if (pts(k)) caught++;
    }
    if (s.type === 'relay' && (d.points[k] || m.who)) { const i = G.relay.points.indexOf(pts(k)); if (i >= 0) race.push({ i, level: s.level.name }); }
  });
  voted.sort((a, b) => b.top - a.top || b.votes - a.votes);
  const ls = (d.meta.list || {}).ls || {}, lists = (ls.got || {})[pid] || 0, stood = (ls.win || []).includes(pid);
  race.sort((a, b) => a.i - b.i);
  const say = {
    cat: only.length ? `${some(only.length, 'answer')} nobody else had` : answered ? 'Great minds think alike' : '',
    tap: tapped ? `Whacked ${some(whacks, 'Santa')}` : '',
    mlt: picked ? `Agreed with the family ${times(picked)}` : '',
    list: stood ? ((ls.win || []).length > 1 ? 'One of the last ones standing' : 'Last one standing') : lists ? `Got ${some(lists, 'list')} right` : '',
    spy: [caught ? `Caught the elf ${times(caught)}` : '', away ? `${caught ? 'got' : 'Got'} away with it ${times(away)}` : ''].filter(Boolean).join(', '),
    rel: race.length ? `My team’s best finish: ${nth(race[0].i + 1)}` : ''
  };
  const games = gamesOf(steps).map((g) => ({ id: g.id, title: g.title, pts: g.rounds.reduce((n, r) => n + pts(r.key), 0), say: say[g.id] || '' })).filter((g) => g.pts || g.say);
  return { pid, name: row.p.name, place: row.place, shared: rk.filter((r) => r.place === row.place).length > 1, of: rk.length, score: row.score, games, only, voted, elf, drawn, rk };
}

/* ---------- drawing helpers ---------- */
const font = (x, size, face = DISPLAY, weight = 800) => { x.font = `${weight} ${size}px ${face}`; };
function fit(x, t, max, size, face, weight) { font(x, size, face, weight); const w = x.measureText(t).width; const s = w > max ? Math.floor(size * max / w) : size; font(x, s, face, weight); return s; }
function wrap(x, t, max) { const out = []; let l = ''; String(t).split(/\s+/).forEach((w) => { const n = l ? `${l} ${w}` : w; if (l && x.measureText(n).width > max) { out.push(l); l = w; } else l = n; }); if (l) out.push(l); return out; }
// Same number of lines, evened out, so no word ends up alone on the last one.
function even(x, t, max) { let L = wrap(x, t, max); for (let w = max * .97; w > max * .45; w *= .97) { const q = wrap(x, t, w); if (q.length > L.length || q.some((l) => x.measureText(l).width > w)) break; L = q; } return L; }
function clip(x, t, max) { if (x.measureText(t).width <= max) return t; let s = [...t]; while (s.length && x.measureText(`${s.join('').trim()}…`).width > max) s.pop(); return `${s.join('').trim()}…`; }
// The biggest size at which the words fit both ways.
function block(x, t, max, tall, size, min, lead) { for (let s = size; s > min; s -= 2) { font(x, s); const L = wrap(x, t, max); if (L.length * s * lead <= tall && L.every((l) => x.measureText(l).width <= max)) return { s, L }; } font(x, min); return { s: min, L: wrap(x, t, max) }; }
function rr(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
const text = (x, t, l, y, color, align = 'left') => { x.fillStyle = color; x.textAlign = align; x.fillText(t, l, y); };
function face(x, d, pid, cx, cy, r, ring) {
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.closePath(); x.clip();
  const img = d.faces[pid], p = d.players[pid] || {};
  if (img) { const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, q = Math.min(iw, ih); x.drawImage(img, (iw - q) / 2, (ih - q) / 2, q, q, cx - r, cy - r, r * 2, r * 2); }
  else {
    const a = String(p.av || '🎄'), letter = /^[\p{L}\p{N}]/u.test(a);
    x.fillStyle = letter ? TINTS[[...String(pid)].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length] : '#EBDCCB'; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    font(x, r * .95); x.textBaseline = 'middle'; text(x, a, cx, cy + r * .06, CREAM, 'center'); x.textBaseline = 'alphabetic';
  }
  x.restore();
  if (ring) { x.lineWidth = ring; x.strokeStyle = CREAM; x.beginPath(); x.arc(cx, cy, r + ring / 2 - 1, 0, 7); x.stroke(); }
}
function sketch(x, lines, l, t, s, paper, rad) {
  x.save(); rr(x, l, t, s, s, rad); x.fillStyle = paper; x.fill(); x.clip(); x.translate(l, t); x.scale(s / PAGE, s / PAGE); x.lineCap = x.lineJoin = 'round';
  lines.forEach((q) => { x.strokeStyle = q.rub ? paper : INK; x.lineWidth = q.rub ? 95 : 24; x.beginPath(); q.pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); if (q.pts.length === 1) x.lineTo(q.pts[0][0] + 1, q.pts[0][1]); x.stroke(); });
  x.restore();
}
function star(x, cx, cy, r, color) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * .22; x.strokeStyle = x.fillStyle = color; x.fill(); x.stroke(); }
const foot = (x, s, color) => { font(x, 30, TEXT, 600); text(x, clip(x, s.name, 520), M, H - M + 8, color); text(x, 'Christmas 2026', W - M, H - M + 8, color, 'right'); };

/* ---------- the cards ---------- */
// My face is the ornament.
function cover(x, s, d, up) {
  const r = 292, cx = W / 2, cy = 508;
  x.strokeStyle = GOLD; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, -up); x.lineTo(cx, cy - r - 72); x.stroke();
  x.lineWidth = 9; x.beginPath(); x.arc(cx, cy - r - 62, 21, 0, 7); x.stroke();
  x.fillStyle = GOLD; rr(x, cx - 50, cy - r - 44, 100, 60, 12); x.fill();
  face(x, d, s.pid, cx, cy, r, 18);
  let size = fit(x, s.name, W - M * 2, 190), L = [s.name];
  if (size < 110 && /\s/.test(s.name)) { const b = block(x, s.name, W - M * 2, 240, 150, 60, .98); size = b.s; L = b.L; font(x, size); }
  const top = 862 + (220 - L.length * size * .98) / 2; L.forEach((l, i) => text(x, l, cx, top + size * (.8 + i * .98), CREAM, 'center'));
  font(x, 50, TEXT, 600); text(x, `${s.place <= 3 ? `${s.shared ? 'Tied for ' : ''}${nth(s.place)} place, with ` : ''}${some(s.score, 'point')}`, cx, 1156, GOLD, 'center');
  font(x, 34, TEXT, 500); text(x, 'Family game night, Christmas Eve 2026', cx, H - M + 8, '#EACFC4', 'center');
}
function scores(x, s) {
  const big = fmt(s.score), size = fit(x, big, W - M * 2, 270); text(x, big, M - size * .04, M + size * .74, CREAM);
  font(x, 50, TEXT, 600); text(x, s.place <= 3 ? `points, ${s.shared ? 'tied for ' : ''}${nth(s.place)} place` : 'points', M, M + size * .74 + 104, GOLD);
  const top = 508, step = Math.min(132, (H - 190 - top) / s.games.length);
  s.games.forEach((g, i) => {
    const y = top + i * step; x.fillStyle = 'rgba(255,248,236,.24)'; x.fillRect(M, y - 48, W - M * 2, 2);
    font(x, 44); text(x, fmt(g.pts), W - M, y + 6, CREAM, 'right'); const room = W - M * 2 - x.measureText(fmt(g.pts)).width - 40;
    fit(x, g.title, room, 44); text(x, g.title, M, y + 6, CREAM);
    if (g.say) { fit(x, g.say, W - M * 2, 31, TEXT, 500); text(x, g.say, M, y + 50, '#CDE2D3'); }
  });
}
function likely(x, s) {
  const tops = s.voted.filter((v) => v.top), L = (tops.length ? tops : s.voted).slice(0, 5), more = (tops.length ? tops : s.voted).length - L.length;
  font(x, 52, TEXT, 600); [tops.length ? 'My family says' : 'Someone in my family says', 'I’m the one most likely to…'].forEach((l, i) => text(x, l, M, M + 40 + i * 64, '#6E4B44'));
  const top = 250, tall = H - 200 - top - (more ? 50 : 0), each = tall / L.length, gap = 26;
  const most = L.length === 1 ? 150 : 104, fits = L.map((v) => block(x, v.text, W - M * 2, each - 48 - gap, most, 30, 1.04)), size = Math.min(...fits.map((f) => f.s));
  let y = top; 
  const rows = L.map((v) => { font(x, size); return { v, L: even(x, v.text, W - M * 2) }; }), used = rows.reduce((n, r) => n + r.L.length * size * 1.04 + 48, 0), air = Math.min(90, (tall - used) / Math.max(1, rows.length));
  rows.forEach((r) => {
    font(x, size); r.L.forEach((l) => { y += size * 1.04; text(x, l, M, y - size * .2, WINE); });
    font(x, 32, TEXT, 600); text(x, some(r.v.votes, 'vote'), M, y + 34, RED); y += 48 + air;
  });
  if (more) { font(x, 32, TEXT, 600); text(x, `And ${more} more`, M, H - 165, '#6E4B44'); }
}
function answers(x, s) {
  font(x, 118); text(x, 'Only I said it', M - 5, M + 92, CREAM);
  const L = s.only.slice(0, 6), top = 330, step = Math.min(200, (H - 170 - top) / L.length), size = Math.min(82, step * .5);
  L.forEach((a, i) => {
    const y = top + i * step; font(x, 33, TEXT, 500); text(x, clip(x, `${a.about}, with ${a.letter}`, W - M * 2), M, y, '#FFE3C6');
    const z = fit(x, a.text, W - M * 2, size); text(x, a.text, M, y + 14 + z * .82, CREAM);
  });
  if (s.only.length > L.length) { font(x, 33, TEXT, 600); text(x, `And ${s.only.length - L.length} more`, W - M, M + 92, '#FFE3C6', 'right'); }
}
function gallery(x, s, d) {
  const all = s.art, n = Math.min(9, all.length), L = all.slice(0, n), cols = n < 2 ? 1 : n < 5 ? 2 : 3, rows = Math.ceil(n / cols);
  font(x, 118); text(x, 'My gallery', M - 5, M + 92, CREAM);
  font(x, 38, TEXT, 500); text(x, 'Drawn with one finger, against the clock', M, M + 158, '#D8D0C2');
  const top = 300, label = 58, gap = 26, wide = W - M * 2, size = Math.min((wide - gap * (cols - 1)) / cols, (H - 160 - top - rows * label) / rows - 8);
  const left = (W - size * cols - gap * (cols - 1)) / 2;
  L.forEach((a, i) => {
    const in_row = i >= (rows - 1) * cols ? n - (rows - 1) * cols : cols, shift = (cols - in_row) * (size + gap) / 2, l = left + shift + (i % cols) * (size + gap), t = top + Math.floor(i / cols) * (size + label + 8);
    sketch(x, a.lines, l, t, size, CREAM, 26); fit(x, a.word, size, cols === 1 ? 44 : 32, TEXT, 600); text(x, a.word, l + size / 2, t + size + 42, a.elf ? GOLD : CREAM, 'center');
  });
}
// The round I was the elf: everybody's drawing, with mine in the frame.
function elfCard(x, s, d, e) {
  font(x, 104); text(x, 'I was the', M - 4, M + 78, CREAM); text(x, 'undercover elf', M - 4, M + 182, CREAM);
  if (e.two) { font(x, 34, TEXT, 600); text(x, 'One of two', W - M, M + 78, GOLD, 'right'); }
  font(x, 42, TEXT, 500); const said = [`Everyone else drew: ${e.other}`, `I drew: ${e.mine}`]; said.forEach((t, i) => { fit(x, t, W - M * 2, 42, TEXT, i ? 700 : 500); text(x, t, M, M + 256 + i * 56, i ? GOLD : '#D8D0C2'); });
  const L = e.art.slice(0, 24), top = 440, bottom = H - 260, wide = W - M * 2; let size = 0, cols = 1; const gap = 16;
  for (let c = 1; c <= L.length; c++) { const r = Math.ceil(L.length / c), q = Math.min((wide - gap * (c - 1)) / c, (bottom - top - gap * (r - 1)) / r); if (q > size) { size = q; cols = c; } }
  size = Math.min(size, 340); const rows = Math.ceil(L.length / cols), l0 = (W - cols * size - (cols - 1) * gap) / 2, t0 = top + (bottom - top - rows * size - (rows - 1) * gap) / 2;
  L.forEach((a, i) => {
    const r = Math.floor(i / cols), inRow = r === rows - 1 ? L.length - r * cols : cols, l = l0 + (cols - inRow) * (size + gap) / 2 + (i % cols) * (size + gap), t = t0 + r * (size + gap);
    sketch(x, a.lines, l, t, size, CREAM, size * .1); if (a.pid === s.pid) { x.lineWidth = 12; x.strokeStyle = RED; rr(x, l - 5, t - 5, size + 10, size + 10, size * .1 + 5); x.stroke(); }
  });
  const end = e.away ? (e.by ? `Got away with it. Only ${some(e.by, 'person', 'people')} knew.` : 'Got away with it. Nobody knew.') : `Caught by ${some(e.by, 'person', 'people')}.`;
  fit(x, end, wide, 54); text(x, end, W / 2, H - 172, CREAM, 'center');
}
// Everyone, winner on top.
function tree(x, s, d) {
  const L = s.rk, n = L.length; let r = 1; while ((r + 1) * (r + 2) / 2 <= n) r++;
  const rows = Array.from({ length: r }, (_, i) => i + 1); let over = n - r * (r + 1) / 2; for (let i = Math.max(0, r - 1 - over % r); over > 0; i = (i + 1) % r) { if (i || r < 2) { rows[i]++; over--; } } rows.sort((a, b) => a - b);
  const widest = Math.max(...rows), top = 185, bottom = H - 290, dy = Math.min(230, (bottom - top) / rows.length), dx = Math.min(210, (W - 90) / widest), rad = Math.min(dx * .41, (dy - 46) / 2, 88);
  star(x, W / 2, top - 82, 36, GOLD);
  let i = 0; rows.forEach((c, q) => { for (let k = 0; k < c; k++, i++) {
    const cx = W / 2 + (k - (c - 1) / 2) * dx, cy = top + q * dy + rad * .5, p = L[i]; face(x, d, p.pid, cx, cy, rad, Math.max(5, rad * .07));
    font(x, Math.min(25, dx * .17), TEXT, 600); text(x, clip(x, p.p.name, dx - 8), cx, cy + rad + 30, p.pid === s.pid ? GOLD : CREAM, 'center');
  } });
  font(x, 118); text(x, 'Our family tree', W / 2, H - 178, CREAM, 'center');
  font(x, 34, TEXT, 500); const w = L.filter((p) => p.place === 1).map((p) => p.p.name); fit(x, `Christmas Eve 2026. Champion: ${w.join(' and ')}`, W - M * 2, 34, TEXT, 500); text(x, `Christmas Eve 2026. Champion: ${w.join(' and ')}`, W / 2, H - M + 8, '#FFE9E2', 'center');
}

// Everything this player has. getDraw(key) -> everyone's drawings of that round.
export async function cardsFor(pid, d, getDraw) {
  const s = story(pid, d); if (!s) return null;
  // Is there anything on the paper? Drawings that were rubbed out, or are only a stray dot, stay out.
  const tiny = document.createElement('canvas'); tiny.width = tiny.height = 100; const tx = tiny.getContext('2d', { willReadFrequently: true });
  const inked = (q) => { const L = linesOf(q); if (!L.some((l) => !l.rub)) return false; tx.clearRect(0, 0, 100, 100); sketch(tx, L, 0, 0, 100, CREAM, 1); const px = tx.getImageData(0, 0, 100, 100).data; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200 && px[i] < 130) n++; return n > 25; };
  const D = {}; await Promise.all(s.drawn.map(async (r) => { D[r.key] = (await getDraw(r.key, s.elf.some((e) => e.key === r.key) ? '' : pid)) || {}; }));
  s.art = s.drawn.filter((r) => inked(D[r.key][pid])).map((r) => Object.assign({ lines: linesOf(D[r.key][pid]) }, r));
  s.elf.forEach((e) => { e.art = s.rk.filter((r) => inked(D[e.key][r.pid])).map((r) => ({ pid: r.pid, lines: linesOf(D[e.key][r.pid]), at: r.p.at || 0 })).sort((a, b) => a.at - b.at); });
  const C = [{ id: 'me', bg: WINE, draw: (x, up) => cover(x, s, d, up) }];
  if (s.score && s.games.length) C.push({ id: 'scores', bg: '#163B2C', soft: '#CDE2D3', draw: (x) => scores(x, s) });
  if (s.voted.length) C.push({ id: 'most-likely', bg: '#F3EADB', soft: '#6E4B44', draw: (x) => likely(x, s) });
  if (s.art.length) C.push({ id: 'gallery', bg: '#24221F', soft: '#D8D0C2', draw: (x) => gallery(x, s, d) });
  s.elf.filter((e) => e.art.length > 2 && e.art.some((a) => a.pid === pid)).forEach((e, i) => C.push({ id: `elf${i || ''}`, bg: '#2F4A1C', soft: '#E6EBC9', draw: (x) => elfCard(x, s, d, e) }));
  if (s.only.length) C.push({ id: 'only-i-said-it', bg: '#9A480F', soft: '#FFE3C6', draw: (x) => answers(x, s) });
  if (s.rk.length > 2) C.push({ id: 'family-tree', bg: '#A11A2E', draw: (x) => tree(x, s, d) });
  return { s, cards: C.map((c) => ({ id: c.id, paint(tall) {
    const v = document.createElement('canvas'), h = tall ? TALL : H, up = (h - H) / 2; v.width = W; v.height = h; const x = v.getContext('2d');
    x.fillStyle = c.bg; x.fillRect(0, 0, W, h); x.translate(0, up); x.textBaseline = 'alphabetic'; c.draw(x, up); if (c.soft) foot(x, s, c.soft); return v;
  } })) };
}
export { NAMES };
