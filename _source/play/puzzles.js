// The relay's puzzles, as played on the runner's phone. Each one is { html, bind }.
//   html(ctx)       -> what goes on screen
//   bind(box, ctx)  -> wires it up; may return a function that runs ten times a second (hints)
// ctx: { need, n (how far already), rnd (same numbers for every team and after a refresh), on() (race is running), to(n) (I've got n now) }
export function seeded(text) {
  let h = 1779033703; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mix = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const no = (e) => { e.classList.add('no'); setTimeout(() => e.classList.remove('no'), 350); };
// One finger at a time. Stops the page from scrolling and Safari from swiping back.
function finger(box, down, move, up) {
  let id = null;
  box.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  box.addEventListener('pointerdown', (e) => { e.preventDefault(); if (id !== null || down(e) === false) return; id = e.pointerId; try { box.setPointerCapture(id); } catch (x) { /* fine */ } });
  box.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  ['pointerup', 'pointercancel'].forEach((t) => box.addEventListener(t, (e) => { if (e.pointerId === id) { id = null; up(e); } }));
}

/* ---------- fix the tree: drag each piece onto its outline ---------- */
const tier = (w, h) => `<path d="M0 ${-h / 2}L${w / 2} ${h / 2}Q0 ${h / 2 + 12} ${-w / 2} ${h / 2}Z"/>`;
const TREE = [
  { x: 160, y: 226, c: '#7A4A2B', g: '<rect x="-20" y="-22" width="40" height="44" rx="5"/>' },
  { x: 160, y: 168, c: '#2F6B46', g: tier(176, 76) },
  { x: 160, y: 114, c: '#3B8256', g: tier(136, 68) },
  { x: 160, y: 66, c: '#4C9A69', g: tier(94, 58) },
  { x: 160, y: 24, c: '#E2B86B', g: '<path d="M0 -21L6 -7L21 -6L9 4L13 19L0 11L-13 19L-9 4L-21 -6L-6 -7Z"/>' },
  // Harder races add ornaments. They hang on top of the tree.
  { x: 134, y: 180, c: '#D8203A', o: 1, g: '<circle r="13"/>' },
  { x: 186, y: 184, c: '#FFD45E', o: 1, g: '<path d="M0 -15L15 11H-15Z"/>' },
  { x: 152, y: 122, c: '#7FC0F5', o: 1, g: '<path d="M0 -16L13 0L0 16L-13 0Z"/>' },
  { x: 166, y: 74, c: '#F3EEE3', o: 1, g: '<rect x="-10" y="-10" width="20" height="20" rx="3"/>' }
];
const tree = {
  html({ need, n, rnd }) {
    const P = TREE.slice(0, need), H = need > 5 ? 480 : 430;
    const wide = rnd() < .5 ? [[1, 100, 306], [2, 244, 306]] : [[2, 80, 306], [1, 222, 306]], small = mix([0, 3, 4], rnd).map((p, i) => [p, 62 + i * 98, 388]);
    const extra = mix(P.map((_, i) => i).slice(5), rnd).map((p, i) => [p, 160 + (i - (need - 6) / 2) * 66, 448]);
    const spot = {}; [...wide, ...small, ...extra].forEach(([p, x, y]) => { spot[p] = [x, y]; });
    return `<svg class="pz tree" id="lapBox" viewBox="0 0 320 ${H}" style="--r:${320 / H}">${P.map((p, i) => `<g class="slot${p.o ? ' over' : ''}" data-s="${i}" transform="translate(${p.x} ${p.y})">${p.g}</g>`).join('')}
      ${P.map((p, i) => `<g class="piece${i < n ? ' in' : ''}" data-i="${i}" data-x="${i < n ? p.x : spot[i][0]}" data-y="${i < n ? p.y : spot[i][1]}" fill="${p.c}" transform="translate(${i < n ? `${p.x} ${p.y}` : spot[i].join(' ')})">${p.g}</g>`).join('')}</svg>`;
  },
  bind(box, c) {
    // Outlines of ornaments and loose pieces stay on top of the tree.
    const stack = () => ['.slot.over', '.piece:not(.in)'].forEach((w) => box.querySelectorAll(w).forEach((q) => { if (!w.startsWith('.slot') || !box.querySelector(`.piece.in[data-i="${q.dataset.s}"]`)) box.appendChild(q); })); stack();
    let g = null, from = null, last = Date.now();
    const at = (e) => { const m = box.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
    const put = (x, y) => { g._at = [x, y]; g.setAttribute('transform', `translate(${x} ${y})`); };
    finger(box, (e) => {
      if (!c.on()) return false;
      // The nearest loose piece, so a thumb doesn't have to be exact.
      const [x, y] = at(e); g = [...box.querySelectorAll('.piece:not(.in)')].map((q) => [Math.hypot((q.dataset.x - x) / (['1', '2'].includes(q.dataset.i) ? 1.8 : 1), q.dataset.y - y), q]).sort((a, b) => a[0] - b[0]).filter((q) => q[0] < 52).map((q) => q[1])[0];
      if (!g) return false; from = [x - g.dataset.x, y - g.dataset.y]; g.classList.add('held'); put(+g.dataset.x, +g.dataset.y); return true;
    }, (e) => { const [x, y] = at(e); put(Math.max(10, Math.min(310, x - from[0])), Math.max(10, Math.min(470, y - from[1]))); }, () => {
      const p = TREE[+g.dataset.i]; g.classList.remove('held');
      if (Math.hypot(g._at[0] - p.x, g._at[1] - p.y) < (p.o ? 26 : 40)) {
        put(p.x, p.y); g.classList.add('in'); last = Date.now(); box.querySelectorAll('.tip').forEach((q) => q.classList.remove('tip'));
        // Same stacking as a finished tree, whatever order they went in.
        [...box.querySelectorAll('.piece.in')].sort((a, b) => a.dataset.i - b.dataset.i).forEach((q) => box.appendChild(q)); stack();
        c.to(box.querySelectorAll('.piece.in').length);
      } else put(+g.dataset.x, +g.dataset.y);
    });
    return () => { if (Date.now() - last > 8000) { const q = box.querySelector('.piece:not(.in)'); if (q) { q.classList.add('tip'); box.querySelector(`[data-s="${q.dataset.i}"]`).classList.add('tip'); } } };
  }
};

/* ---------- swap: tiles that trade places until each one is right (gifts by size, picture puzzle) ---------- */
// Tap two tiles, or drag one onto another. A tile that's right locks.
function swapper(cls, face, note) {
  return {
    html({ need, n, rnd, leg }) {
      const o = [...Array(need).keys()]; do mix(o, rnd); while (o.some((v, i) => v === i));
      for (let i = 0; i < need && o.filter((v, j) => v === j).length < n; i++) { const j = o.indexOf(i); [o[i], o[j]] = [o[j], o[i]]; }
      return `${note(leg)}<div class="pz ${cls}" id="lapBox" style="--n:${cls === 'jig' ? leg.across : need}">${o.map((v, i) => `<div class="cell"><button data-v="${v}"${v === i ? ' class="ok"' : ''}>${face(v, leg)}</button></div>`).join('')}</div>`;
    },
    bind(box, c) {
      let held = null, x0 = 0, y0 = 0, moved = false, pick = null, last = Date.now();
      const cells = [...box.children], tile = (i) => cells[i].firstChild, under = (e) => cells.findIndex((q) => { const r = q.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
      const choose = (b) => { if (pick) pick.classList.remove('pick'); pick = b; if (b) b.classList.add('pick'); };
      const swap = (a, b) => {
        if (tile(b).classList.contains('ok')) { no(tile(b)); return; }
        const A = tile(a), B = tile(b); cells[a].appendChild(B); cells[b].appendChild(A); choose(null); last = Date.now(); box.querySelectorAll('.tip').forEach((q) => q.classList.remove('tip'));
        [a, b].forEach((i) => { const t = tile(i); if (+t.dataset.v === i) t.classList.add('ok'); t.animate([{ transform: 'scale(.8)' }, { transform: 'none' }], 180); });
        c.to(cells.filter((q, i) => +q.firstChild.dataset.v === i).length);
      };
      finger(box, (e) => {
        const i = under(e); if (i < 0 || !c.on() || tile(i).classList.contains('ok')) return false;
        held = i; x0 = e.clientX; y0 = e.clientY; moved = false; return true;
      }, (e) => {
        const dx = e.clientX - x0, dy = e.clientY - y0; if (!moved && Math.hypot(dx, dy) < 9) return;
        moved = true; const t = tile(held); t.classList.add('held'); t.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`;
      }, (e) => {
        const t = tile(held); t.classList.remove('held'); t.style.transform = '';
        if (moved) { const to = under(e); choose(null); if (to >= 0 && to !== held) swap(held, to); return; }
        const a = pick && cells.indexOf(pick.parentNode); if (pick === t) choose(null); else if (pick) swap(a, held); else choose(t);
      });
      return () => { if (Date.now() - last < 9000 || box.querySelector('.tip')) return; const i = cells.findIndex((q, j) => +q.firstChild.dataset.v !== j); if (i < 0) return; tile(i).classList.add('tip'); cells.map((q) => q.firstChild).find((q) => +q.dataset.v === i).classList.add('tip'); };
    }
  };
}
const GIFT = ['#94283A', '#C48A4A', '#2F6B46', '#5B7FA6', '#7A4A6B'];
const gift = (v, leg) => `<svg viewBox="0 0 100 100" style="width:${34 + (v * 66) / (leg.need - 1)}%"><rect x="8" y="34" width="84" height="62" rx="6" fill="${GIFT[(v * 2) % 5]}"/><rect x="2" y="24" width="96" height="20" rx="5" fill="${GIFT[(v * 2) % 5]}" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M50 24V96M50 24C20 24 24 2 38 6S50 24 50 24S50 2 62 6S80 24 50 24" fill="none" stroke="#F6E3B4" stroke-width="8"/></svg>`;
// One Christmas picture per race.
const SCENES = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#27406B"/><circle cx="50" cy="48" r="30" fill="#F6E3B4"/><circle cx="62" cy="40" r="25" fill="#27406B"/><g fill="#fff"><circle cx="118" cy="22" r="3"/><circle cx="186" cy="60" r="3"/><circle cx="20" cy="96" r="3"/><circle cx="110" cy="80" r="3"/></g><path d="M222 48H278Q284 62 270 64H232Q220 62 222 48Z" fill="#B3283E"/><path d="M218 72H276Q288 70 286 60" fill="none" stroke="#E2B86B" stroke-width="5"/><circle cx="240" cy="36" r="13" fill="#F4C9A8"/><path d="M227 32Q240 6 254 32Z" fill="#B3283E"/><circle cx="268" cy="38" r="13" fill="#7A4A2B"/><path d="M0 216Q80 188 150 212T300 206V300H0Z" fill="#EEF3F7"/><rect x="14" y="142" width="76" height="86" fill="#A65A1E"/><path d="M4 146L52 104L100 146Z" fill="#B3283E"/><path d="M4 146L52 104L100 146L88 146L52 116L16 146Z" fill="#fff"/><rect x="26" y="156" width="22" height="22" fill="#FFD978"/><rect x="58" y="156" width="22" height="22" fill="#FFD978"/><rect x="40" y="194" width="25" height="34" fill="#5A2E1A"/><rect x="141" y="226" width="18" height="30" fill="#7A4A2B"/><path d="M150 46L186 110H114Z" fill="#4C9A69"/><path d="M150 84L198 168H102Z" fill="#3B8256"/><path d="M150 130L208 232H92Z" fill="#2F6B46"/><path d="M150 24l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#FFD45E"/><g><circle cx="140" cy="100" r="6" fill="#E2504F"/><circle cx="166" cy="140" r="7" fill="#FFD45E"/><circle cx="128" cy="156" r="7" fill="#7FB2E5"/><circle cx="150" cy="190" r="7" fill="#E2504F"/><circle cx="184" cy="212" r="7" fill="#7FB2E5"/><circle cx="116" cy="216" r="7" fill="#FFD45E"/></g><rect x="112" y="250" width="34" height="30" fill="#B3283E"/><path d="M129 250V280M112 262H146" stroke="#FFD978" stroke-width="5"/><rect x="160" y="258" width="30" height="24" fill="#5B7FA6"/><path d="M175 258V282" stroke="#fff" stroke-width="5"/><circle cx="250" cy="240" r="38" fill="#fff"/><circle cx="250" cy="176" r="27" fill="#fff"/><circle cx="241" cy="170" r="4" fill="#222"/><circle cx="259" cy="170" r="4" fill="#222"/><path d="M250 177L276 183L250 186Z" fill="#F08A2C"/><path d="M226 196Q250 210 274 196" stroke="#B3283E" stroke-width="10" fill="none"/><rect x="230" y="128" width="40" height="24" fill="#2B2B27"/><rect x="220" y="149" width="60" height="7" fill="#2B2B27"/><g fill="#222"><circle cx="250" cy="228" r="4"/><circle cx="250" cy="246" r="4"/></g><g fill="#fff"><circle cx="20" cy="268" r="3" fill="#B9C9D8"/><circle cx="60" cy="282" r="3" fill="#B9C9D8"/></g></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#7A3B2E"/><path d="M0 40H300M0 80H300M0 120H300M0 160H300M0 200H300" stroke="#63291F" stroke-width="3"/><rect x="10" y="12" width="70" height="66" fill="#F3EEE3"/><rect x="17" y="19" width="56" height="52" fill="#27406B"/><path d="M45 19V71M17 45H73" stroke="#F3EEE3" stroke-width="5"/><circle cx="60" cy="32" r="8" fill="#F6E3B4"/><circle cx="150" cy="46" r="32" fill="none" stroke="#2F6B46" stroke-width="16"/><path d="M150 78l-18 14v-20zM150 78l18 14v-20z" fill="#D8203A"/><circle cx="122" cy="34" r="5" fill="#FFD45E"/><circle cx="178" cy="34" r="5" fill="#FFD45E"/><circle cx="252" cy="46" r="30" fill="#FFF6DA" stroke="#C48A4A" stroke-width="7"/><path d="M252 46V26M252 46L266 54" stroke="#2A211D" stroke-width="5" stroke-linecap="round"/><rect x="0" y="100" width="300" height="16" fill="#C48A4A"/><path d="M24 116h26v44h16q6 16-10 18h-32z" fill="#D8203A"/><rect x="20" y="112" width="34" height="14" fill="#fff"/><path d="M242 116h26v44h16q6 16-10 18h-32z" fill="#2F6B46"/><rect x="238" y="112" width="34" height="14" fill="#fff"/><rect x="84" y="126" width="132" height="124" fill="#2A211D"/><path d="M150 140Q190 190 172 236H128Q108 192 150 140Z" fill="#F08A2C"/><path d="M150 180Q168 206 160 236H140Q132 208 150 180Z" fill="#FFD45E"/><rect x="112" y="234" width="76" height="12" rx="6" fill="#8A5A44"/><rect x="0" y="250" width="300" height="50" fill="#D9B48F"/><ellipse cx="150" cy="276" rx="80" ry="16" fill="#94283A"/><rect x="14" y="222" width="56" height="50" fill="#5B7FA6"/><path d="M42 222V272M14 244H70" stroke="#fff" stroke-width="7"/><path d="M226 270q-6-34 22-36q30 0 30 36z" fill="#C48A4A"/><circle cx="234" cy="226" r="15" fill="#C48A4A"/><circle cx="229" cy="224" r="3" fill="#2A211D"/><path d="M222 214l4-14l10 10zM240 210l10-8l2 14z" fill="#8A5A44"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#1E3358"/><path d="M0 300Q150 262 300 300V400H0Z" fill="#EEF3F7"/><circle cx="246" cy="52" r="32" fill="#F6E3B4"/><path d="M46 20l8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2z" fill="#FFD45E"/><g fill="#fff"><circle cx="120" cy="24" r="4"/><circle cx="180" cy="66" r="3"/><circle cx="24" cy="120" r="4"/><circle cx="280" cy="122" r="4"/><circle cx="96" cy="84" r="3"/></g><path d="M48 122V182M22 137L74 167M22 167L74 137M40 128l8 8 8-8M40 176l8-8 8 8" stroke="#BFE0F5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M228 158q10-24 34-14l16 4-14 8q-8 22-36 2l-14 6z" fill="#E2504F"/><circle cx="260" cy="150" r="3" fill="#222"/><path d="M112 120Q116 62 168 62Q198 70 208 100Q190 92 188 122Z" fill="#D8203A"/><circle cx="210" cy="104" r="11" fill="#fff"/><rect x="100" y="116" width="100" height="18" rx="9" fill="#fff"/><path d="M110 134h80v30h-80z" fill="#F2BF9B"/><circle cx="134" cy="148" r="5" fill="#222"/><circle cx="166" cy="148" r="5" fill="#222"/><circle cx="150" cy="158" r="8" fill="#E58F7B"/><path d="M104 158q46 22 92 0q4 60-46 72q-50-12-46-72z" fill="#fff"/><path d="M138 182q12 10 24 0" stroke="#94283A" stroke-width="5" fill="none"/><path d="M84 330Q80 214 120 206Q150 246 180 206Q220 214 216 330Z" fill="#B3283E"/><rect x="84" y="276" width="132" height="18" fill="#2A211D"/><rect x="136" y="272" width="28" height="26" fill="#FFD45E"/><path d="M92 236L42 214" stroke="#B3283E" stroke-width="26" stroke-linecap="round"/><circle cx="34" cy="210" r="14" fill="#2F6B46"/><path d="M22 214v24" stroke="#C48A4A" stroke-width="4"/><path d="M8 240h30v34H8z" fill="#FFD45E" stroke="#8A5A44" stroke-width="5"/><path d="M212 236L244 262" stroke="#B3283E" stroke-width="26" stroke-linecap="round"/><path d="M232 252Q296 270 290 352H206Q202 280 232 252Z" fill="#8A5A44"/><path d="M226 262q20 8 40 0" stroke="#FFD45E" stroke-width="7" fill="none"/><rect x="100" y="328" width="38" height="40" fill="#2A211D"/><rect x="162" y="328" width="38" height="40" fill="#2A211D"/><rect x="92" y="358" width="50" height="16" rx="8" fill="#111"/><rect x="158" y="358" width="50" height="16" rx="8" fill="#111"/><path d="M40 296L74 356H6Z" fill="#2F6B46"/><path d="M40 270L66 320H14Z" fill="#3B8256"/><rect x="34" y="356" width="12" height="18" fill="#7A4A2B"/><rect x="228" y="358" width="44" height="32" fill="#5B7FA6"/><path d="M250 358v32" stroke="#fff" stroke-width="6"/></svg>`
].map((x) => `url("data:image/svg+xml,${encodeURIComponent(x)}")`);
const jigDown = (leg) => leg.need / leg.across;
const gifts = swapper('gifts', gift, () => '<p class="hint mid">Smallest to biggest. Drag to swap, or tap two.</p>');
const jigsaw = swapper('jig', (v, leg) => { const a = leg.across, d = jigDown(leg); return `<i style='background-image:${SCENES[leg.scene]};background-size:${a * 100}% ${d * 100}%;background-position:${((v % a) / (a - 1)) * 100}% ${(Math.floor(v / a) / (d - 1)) * 100}%;aspect-ratio:${leg.scene === 2 ? d * .75 / a : d / a}'></i>`; },
  (leg) => `<div class="goal${leg.scene === 2 ? ' tall' : ''}"><i style='background-image:${SCENES[leg.scene]}'></i><p class="hint mid">Make this picture. Drag to swap, or tap two.</p></div>`);

/* ---------- maze: slide a finger from the reindeer to the present ---------- */
let N = 7; // squares across: 5, 7 or 9
const DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, my opening, their opening
function makeMaze(rnd) {
  const lo = N * 3.2 - 5, hi = N * 4.4 - 7; // how long the way out is
  for (let go = 0; ; go++) {
    const open = Array(N * N).fill(0), seen = new Set([0]), st = [0];
    while (st.length) {
      const c = st[st.length - 1], x = c % N, y = (c - x) / N, k = DIR.filter(([dx, dy]) => x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N && !seen.has(c + dx + dy * N));
      if (!k.length) { st.pop(); continue; }
      const [dx, dy, a, b] = k[Math.floor(rnd() * k.length)], q = c + dx + dy * N; open[c] |= a; open[q] |= b; seen.add(q); st.push(q);
    }
    const path = route(open, 0, N * N - 1); if ((path.length > lo && path.length < hi) || go > 300) return { open, path };
  }
}
function route(open, a, b) {
  const prev = { [a]: -1 }, q = [a];
  for (const c of q) { if (c === b) break; DIR.forEach(([dx, dy, o]) => { const t = c + dx + dy * N; if (open[c] & o && !(t in prev)) { prev[t] = c; q.push(t); } }); }
  const L = []; for (let c = b; c !== -1; c = prev[c]) L.unshift(c); return L;
}
const xy = (c) => [(c % N) * 40 + 20, Math.floor(c / N) * 40 + 20];
const maze = {
  html(c) {
    N = c.leg.size; const m = c.lap.maze || (c.lap.maze = makeMaze(c.rnd)); let w = '';
    m.open.forEach((o, i) => { const x = (i % N) * 40, y = Math.floor(i / N) * 40; if (!(o & 1)) w += `M${x} ${y}h40`; if (!(o & 8)) w += `M${x} ${y}v40`; }); w += `M0 ${N * 40}H${N * 40}V0`;
    m.at = c.n ? m.path[Math.floor((c.n / c.need) * (m.path.length - 1))] : 0;
    return `<p class="hint mid">Slide your finger from the reindeer to the present.</p><svg class="pz maze" id="lapBox" viewBox="-12 -12 ${N * 40 + 24} ${N * 40 + 24}"><polyline class="way" points="${m.path.map((q) => xy(q).join()).join(' ')}"/><polyline class="trail" points=""/><path d="${w}"/><text x="${N * 40 - 20}" y="${N * 40 - 19}">🎁</text><text class="me" x="0" y="1">🦌</text></svg>`;
  },
  bind(box, c) {
    const m = c.lap.maze, me = box.querySelector('.me'), trail = box.querySelector('.trail'), t0 = Date.now(); let best = c.n;
    const show = () => { const [x, y] = xy(m.at); me.setAttribute('transform', `translate(${x} ${y})`); trail.setAttribute('points', route(m.open, 0, m.at).map((q) => xy(q).join()).join(' ')); };
    const follow = (e) => {
      if (!c.on()) return; const s = box.getScreenCTM(), x = Math.floor((e.clientX - s.e) / s.a / 40), y = Math.floor((e.clientY - s.f) / s.d / 40);
      if (x < 0 || y < 0 || x >= N || y >= N) return; const to = x + y * N, r = route(m.open, m.at, to); if (r.length < 2 || r.length > 4) return; // no jumping walls
      m.at = to; show(); const left = route(m.open, to, N * N - 1).length - 1, k = left ? Math.min(c.need - 1, Math.floor((1 - left / (m.path.length - 1)) * c.need)) : c.need;
      if (k > best) { best = k; c.to(k); }
    };
    show(); finger(box, (e) => { follow(e); return true; }, (e) => (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(follow), () => {});
    return () => { if (c.on() && Date.now() - Math.max(t0, c.start()) > 15000) box.classList.add('help'); };
  }
};

/* ---------- match the pairs ---------- */
const FACES = ['🎅', '⛄', '🎁', '🔔', '🍪', '⭐'];
const pairs = {
  html({ need, n, rnd }) {
    const f = mix(FACES.slice(), rnd).slice(0, need), o = mix([...f.keys(), ...f.keys()], rnd);
    return `<p class="hint mid">Peek, then find the pairs.</p><div class="pz pairs" id="lapBox" style="--n:${need === 3 ? 3 : 4}">${o.map((v) => `<button data-v="${v}" class="${v < n ? 'up done' : ''}"><i>${f[v]}</i></button>`).join('')}</div>`;
  },
  bind(box, c) {
    const all = [...box.children]; let open = [], busy = true, seen = 0;
    finger(box, (e) => {
      const b = e.target.closest('button'); if (!b || busy || !c.on() || b.classList.contains('up')) return false;
      b.classList.add('up'); open.push(b); if (open.length < 2) return false;
      const [p, q] = open; open = [];
      if (p.dataset.v === q.dataset.v) { p.classList.add('done'); q.classList.add('done'); c.to(box.querySelectorAll('.done').length / 2); } else { busy = true; setTimeout(() => { p.classList.remove('up'); q.classList.remove('up'); busy = false; }, 650); }
      return false;
    }, () => {}, () => {});
    // Everyone gets a two-second look first.
    return () => { if (seen || !c.on()) return; seen = 1; all.forEach((b) => b.classList.add('up')); setTimeout(() => { all.forEach((b) => b.classList.contains('done') || b.classList.remove('up')); busy = false; }, 2000); };
  }
};

/* ---------- spot the odd one out ---------- */
// Per race, harder to tell apart each time. '<' = the same thing, facing the other way.
const ODD = [
  [['⛄', '🐧'], ['🎁', '📦'], ['🍪', '🥮'], ['🦌', '🐑']],
  [['🎅', '🤶'], ['🔔', '🛎️'], ['🎄', '🌲'], ['⭐', '🌟'], ['🦌', '🐐']],
  [['🦌', '<'], ['🧦', '<'], ['🐑', '<'], ['🐫', '<'], ['🎄', '🌲'], ['🎅', '🤶']]
];
const odd = {
  html({ need, n, rnd, leg }) {
    const all = leg.across * leg.down, sets = mix(ODD[leg.set].slice(), rnd).slice(0, need).map((p) => { const w = Math.floor(rnd() * all); return Array.from({ length: all }, (_, i) => `<button${i === w ? ' data-odd' : ''}>${i === w && p[1] !== '<' ? p[1] : i === w ? `<span class="mirror">${p[0]}</span>` : p[0]}</button>`).join(''); });
    return `<p class="hint mid">One of these is different. Tap it.</p><div class="pz odd" id="lapBox" style="--n:${leg.across};--r:${leg.across / leg.down}">${sets.map((h, i) => `<div${i === Math.min(n, need - 1) ? '' : ' hidden'}>${h}</div>`).join('')}</div>`;
  },
  bind(box, c) {
    let i = c.n, wait = 0, last = Date.now();
    finger(box, (e) => {
      const b = e.target.closest('button'); if (!b || !c.on() || Date.now() < wait) return false;
      if (!('odd' in b.dataset)) { wait = Date.now() + 500; no(b); return false; }
      last = Date.now(); if (i + 1 < c.need) { box.children[i].hidden = true; box.children[i + 1].hidden = false; } i++; c.to(i); return false;
    }, () => {}, () => {});
    return () => { if (Date.now() - last > 10000 && box.children[i]) box.children[i].querySelector('[data-odd]').classList.add('tip'); };
  }
};

/* ---------- connect the lights: drag a wire from each bulb to its twin ---------- */
// Color and shape both count, so it works for anyone who can't tell colors apart.
const SHAPE = { star: 'M0 -19L5.5 -6.5L19 -6L8.5 3.5L12 17L0 9.5L-12 17L-8.5 3.5L-19 -6L-5.5 -6.5Z', ball: 'M0 -16A16 16 0 1 1 0 16A16 16 0 1 1 0 -16Z', tri: 'M0 -17L18 14H-18Z' };
const LIGHT = [['#D23B48', 'star'], ['#D23B48', 'ball'], ['#FFD45E', 'star'], ['#FFD45E', 'tri'], ['#7FC0F5', 'ball'], ['#7FC0F5', 'tri'], ['#FFFFFF', 'star'], ['#FFFFFF', 'ball']];
const lights = {
  html({ need, n, rnd }) {
    const L = mix([...Array(need).keys()], rnd), Q = mix([...Array(need).keys()], rnd), y = (i) => 34 + i * 64;
    const bulb = (v, x, i, side) => `<g class="bulb${v < n ? ' on' : ''}" data-v="${v}" data-side="${side}" data-x="${x}" data-y="${y(i)}" transform="translate(${x} ${y(i)})"><circle r="27"/><path d="${SHAPE[LIGHT[v][1]]}" fill="${LIGHT[v][0]}"/></g>`;
    return `<p class="hint mid">Drag a wire between the two that match.</p><svg class="pz lights" id="lapBox" viewBox="0 0 320 ${need * 64 + 6}" style="--r:${320 / (need * 64 + 6)}"><g class="wires">${[...Array(n).keys()].map((v) => `<path d="${wire(40, y(L.indexOf(v)), 280, y(Q.indexOf(v)))}" stroke="${LIGHT[v][0]}"/>`).join('')}</g><path class="live" d=""/>${L.map((v, i) => bulb(v, 40, i, 0)).join('')}${Q.map((v, i) => bulb(v, 280, i, 1)).join('')}</svg>`;
  },
  bind(box, c) {
    let from = null, last = Date.now(); const live = box.querySelector('.live'), bulbs = [...box.querySelectorAll('.bulb')];
    const at = (e) => { const m = box.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
    const near = (x, y, ok) => bulbs.filter((b) => !b.classList.contains('on') && ok(b)).map((b) => [Math.hypot(b.dataset.x - x, b.dataset.y - y), b]).sort((a, b) => a[0] - b[0]).filter((q) => q[0] < 46).map((q) => q[1])[0];
    finger(box, (e) => {
      if (!c.on()) return false; from = near(...at(e), () => true); if (!from) return false;
      live.setAttribute('stroke', LIGHT[from.dataset.v][0]); return true;
    }, (e) => live.setAttribute('d', wire(+from.dataset.x, +from.dataset.y, ...at(e))), (e) => {
      live.setAttribute('d', ''); const to = near(...at(e), (b) => b.dataset.side !== from.dataset.side); if (!to) return;
      if (to.dataset.v !== from.dataset.v) { [from, to].forEach((b) => { b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 400); }); return; }
      last = Date.now(); bulbs.forEach((b) => b.classList.remove('tip')); [from, to].forEach((b) => b.classList.add('on'));
      box.querySelector('.wires').insertAdjacentHTML('beforeend', `<path d="${wire(+from.dataset.x, +from.dataset.y, +to.dataset.x, +to.dataset.y)}" stroke="${LIGHT[to.dataset.v][0]}"/>`);
      c.to(box.querySelectorAll('.bulb.on').length / 2);
    });
    return () => { if (Date.now() - last > 8000) { const b = bulbs.find((q) => !q.classList.contains('on')); if (b) bulbs.filter((q) => q.dataset.v === b.dataset.v).forEach((q) => q.classList.add('tip')); } };
  }
};
function wire(a, b, x, y) { const m = (x - a) / 2; return `M${a} ${b}C${a + m} ${b + 14} ${x - m} ${y + 14} ${x} ${y}`; }

export const PUZZLES = { tree, lights, gifts, jigsaw, maze, pairs, odd };
