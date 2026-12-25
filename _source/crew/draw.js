// Spy drawings. Every player has their own page, 1000 x 1000. Lines are saved in small pieces as they're drawn,
// so a refresh or a slow connection never loses a whole drawing:
//   draw/<round>/<player>/s/<c00012> = "<line number>:x,y x,y x,y"
// A line number with an e ("12e:…") is a rub of the eraser: a fat line in the color of the paper.
export const PAGE = 1000;
export function readPiece(v) {
  const m = /^(\d{1,4})(e?):([\d, ]{3,4000})$/.exec(typeof v === 'string' ? v : ''); if (!m) return null;
  const pts = m[3].split(' ').map((q) => q.split(',').map(Number)).filter((q) => q.length === 2 && q.every((n) => n >= 0 && n <= PAGE));
  return pts.length ? { n: +m[1], rub: !!m[2], pts } : null;
}
// One player's saved drawing -> [{ n, pts }], one entry per line.
export function linesOf(d) {
  const out = [];
  Object.entries((d && d.s) || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).forEach(([, v]) => {
    const r = readPiece(v); if (!r) return;
    const l = out[out.length - 1]; if (l && l.n === r.n) l.pts.push(...r.pts); else out.push(r);
  });
  return out;
}
const points = (pts) => (pts.length > 1 ? pts : [pts[0], [pts[0][0] + 1, pts[0][1]]]).map((p) => p.join(',')).join(' ');
export const drawingSVG = (lines) => `<svg class="drawing" viewBox="0 0 ${PAGE} ${PAGE}" aria-hidden="true">${lines.map((l, i) => `<polyline${l.rub ? ' class="rub"' : ''} style="--i:${i}" pathLength="1" points="${points(l.pts)}"/>`).join('')}</svg>`;
// The page on a player's own phone.
export function makePad(box) {
  let lines = [], el = null; // el = the line being drawn
  const redraw = () => { box.innerHTML = drawingSVG(lines); el = null; };
  redraw();
  return {
    load(L) { lines = L; redraw(); },
    put(n, p, rub) {
      let l = lines[lines.length - 1];
      if (!l || l.n !== n || !el) { if (!l || l.n !== n) lines.push(l = { n, rub: !!rub, pts: [] }); el = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); if (rub) el.setAttribute('class', 'rub'); box.firstChild.appendChild(el); }
      l.pts.push(p); el.setAttribute('points', points(l.pts));
    },
    undo() { const l = lines.pop(); redraw(); return l; },
    get inked() { return lines.some((l) => !l.rub); },
    get lines() { return lines; }
  };
}
