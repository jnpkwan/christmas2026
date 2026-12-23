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
  { x: 160, y: 24, c: '#E2B86B', g: '<path d="M0 -21L6 -7L21 -6L9 4L13 19L0 11L-13 19L-9 4L-21 -6L-6 -7Z"/>' }
];
const tree = {
  html({ n, rnd }) {
    const wide = rnd() < .5 ? [[1, 100, 306], [2, 244, 306]] : [[2, 80, 306], [1, 222, 306]], small = mix([0, 3, 4], rnd).map((p, i) => [p, 62 + i * 98, 388]);
    const spot = {}; [...wide, ...small].forEach(([p, x, y]) => { spot[p] = [x, y]; });
    return `<svg class="pz tree" id="lapBox" viewBox="0 0 320 430">${TREE.map((p, i) => `<g class="slot" data-s="${i}" transform="translate(${p.x} ${p.y})">${p.g}</g>`).join('')}
      ${TREE.map((p, i) => `<g class="piece${i < n ? ' in' : ''}" data-i="${i}" data-x="${i < n ? p.x : spot[i][0]}" data-y="${i < n ? p.y : spot[i][1]}" fill="${p.c}" transform="translate(${i < n ? `${p.x} ${p.y}` : spot[i].join(' ')})">${p.g}</g>`).join('')}</svg>`;
  },
  bind(box, c) {
    let g = null, from = null, last = Date.now();
    const at = (e) => { const m = box.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
    const put = (x, y) => { g._at = [x, y]; g.setAttribute('transform', `translate(${x} ${y})`); };
    finger(box, (e) => {
      if (!c.on()) return false;
      // The nearest loose piece, so a thumb doesn't have to be exact.
      const [x, y] = at(e); g = [...box.querySelectorAll('.piece:not(.in)')].map((q) => [Math.hypot((q.dataset.x - x) / (['1', '2'].includes(q.dataset.i) ? 1.8 : 1), q.dataset.y - y), q]).sort((a, b) => a[0] - b[0]).filter((q) => q[0] < 52).map((q) => q[1])[0];
      if (!g) return false; from = [x - g.dataset.x, y - g.dataset.y]; g.classList.add('held'); put(+g.dataset.x, +g.dataset.y); return true;
    }, (e) => { const [x, y] = at(e); put(Math.max(10, Math.min(310, x - from[0])), Math.max(10, Math.min(420, y - from[1]))); }, () => {
      const p = TREE[+g.dataset.i]; g.classList.remove('held');
      if (Math.hypot(g._at[0] - p.x, g._at[1] - p.y) < 40) {
        put(p.x, p.y); g.classList.add('in'); last = Date.now(); box.querySelectorAll('.tip').forEach((q) => q.classList.remove('tip'));
        // Same stacking as a finished tree, whatever order they went in.
        [...box.querySelectorAll('.piece.in')].sort((a, b) => a.dataset.i - b.dataset.i).forEach((q) => box.appendChild(q)); [...box.querySelectorAll('.piece:not(.in)')].forEach((q) => box.appendChild(q));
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
    html({ need, n, rnd }) {
      const o = [...Array(need).keys()]; do mix(o, rnd); while (o.some((v, i) => v === i));
      for (let i = 0; i < need && o.filter((v, j) => v === j).length < n; i++) { const j = o.indexOf(i); [o[i], o[j]] = [o[j], o[i]]; }
      return `${note}<div class="pz ${cls}" id="lapBox">${o.map((v, i) => `<div class="cell"><button data-v="${v}"${v === i ? ' class="ok"' : ''}>${face(v)}</button></div>`).join('')}</div>`;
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
const gift = (v) => `<svg viewBox="0 0 100 100" style="width:${36 + v * 16}%"><rect x="8" y="34" width="84" height="62" rx="6" fill="${GIFT[(v * 2) % 5]}"/><rect x="2" y="24" width="96" height="20" rx="5" fill="${GIFT[(v * 2) % 5]}" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M50 24V96M50 24C20 24 24 2 38 6S50 24 50 24S50 2 62 6S80 24 50 24" fill="none" stroke="#F6E3B4" stroke-width="8"/></svg>`;
// One Christmas-night picture, cut into nine.
const SCENE = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#27406B"/><circle cx="50" cy="48" r="30" fill="#F6E3B4"/><circle cx="62" cy="40" r="25" fill="#27406B"/><g fill="#fff"><circle cx="118" cy="22" r="3"/><circle cx="186" cy="60" r="3"/><circle cx="20" cy="96" r="3"/><circle cx="110" cy="80" r="3"/></g><path d="M222 48H278Q284 62 270 64H232Q220 62 222 48Z" fill="#B3283E"/><path d="M218 72H276Q288 70 286 60" fill="none" stroke="#E2B86B" stroke-width="5"/><circle cx="240" cy="36" r="13" fill="#F4C9A8"/><path d="M227 32Q240 6 254 32Z" fill="#B3283E"/><circle cx="268" cy="38" r="13" fill="#7A4A2B"/><path d="M0 216Q80 188 150 212T300 206V300H0Z" fill="#EEF3F7"/><rect x="14" y="142" width="76" height="86" fill="#A65A1E"/><path d="M4 146L52 104L100 146Z" fill="#B3283E"/><path d="M4 146L52 104L100 146L88 146L52 116L16 146Z" fill="#fff"/><rect x="26" y="156" width="22" height="22" fill="#FFD978"/><rect x="58" y="156" width="22" height="22" fill="#FFD978"/><rect x="40" y="194" width="25" height="34" fill="#5A2E1A"/><rect x="141" y="226" width="18" height="30" fill="#7A4A2B"/><path d="M150 46L186 110H114Z" fill="#4C9A69"/><path d="M150 84L198 168H102Z" fill="#3B8256"/><path d="M150 130L208 232H92Z" fill="#2F6B46"/><path d="M150 24l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#FFD45E"/><g><circle cx="140" cy="100" r="6" fill="#E2504F"/><circle cx="166" cy="140" r="7" fill="#FFD45E"/><circle cx="128" cy="156" r="7" fill="#7FB2E5"/><circle cx="150" cy="190" r="7" fill="#E2504F"/><circle cx="184" cy="212" r="7" fill="#7FB2E5"/><circle cx="116" cy="216" r="7" fill="#FFD45E"/></g><rect x="112" y="250" width="34" height="30" fill="#B3283E"/><path d="M129 250V280M112 262H146" stroke="#FFD978" stroke-width="5"/><rect x="160" y="258" width="30" height="24" fill="#5B7FA6"/><path d="M175 258V282" stroke="#fff" stroke-width="5"/><circle cx="250" cy="240" r="38" fill="#fff"/><circle cx="250" cy="176" r="27" fill="#fff"/><circle cx="241" cy="170" r="4" fill="#222"/><circle cx="259" cy="170" r="4" fill="#222"/><path d="M250 177L276 183L250 186Z" fill="#F08A2C"/><path d="M226 196Q250 210 274 196" stroke="#B3283E" stroke-width="10" fill="none"/><rect x="230" y="128" width="40" height="24" fill="#2B2B27"/><rect x="220" y="149" width="60" height="7" fill="#2B2B27"/><g fill="#222"><circle cx="250" cy="228" r="4"/><circle cx="250" cy="246" r="4"/></g><g fill="#fff"><circle cx="20" cy="268" r="3" fill="#B9C9D8"/><circle cx="60" cy="282" r="3" fill="#B9C9D8"/></g></svg>`)}")`;
const gifts = swapper('gifts', gift, '<p class="hint mid">Smallest to biggest. Drag to swap, or tap two.</p>');
const jigsaw = swapper('jig', (v) => `<i style='background-image:${SCENE};background-position:${(v % 3) * 50}% ${Math.floor(v / 3) * 50}%'></i>`, `<div class="goal"><i style='background-image:${SCENE}'></i><p class="hint mid">Make this picture. Drag to swap, or tap two.</p></div>`);

/* ---------- maze: slide a finger from the reindeer to the present ---------- */
const N = 7, DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, my opening, their opening
function makeMaze(rnd) {
  for (let go = 0; ; go++) {
    const open = Array(N * N).fill(0), seen = new Set([0]), st = [0];
    while (st.length) {
      const c = st[st.length - 1], x = c % N, y = (c - x) / N, k = DIR.filter(([dx, dy]) => x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N && !seen.has(c + dx + dy * N));
      if (!k.length) { st.pop(); continue; }
      const [dx, dy, a, b] = k[Math.floor(rnd() * k.length)], q = c + dx + dy * N; open[c] |= a; open[q] |= b; seen.add(q); st.push(q);
    }
    const path = route(open, 0, N * N - 1); if ((path.length >= 19 && path.length <= 25) || go > 300) return { open, path };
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
    const m = c.lap.maze || (c.lap.maze = makeMaze(c.rnd)); let w = '';
    m.open.forEach((o, i) => { const x = (i % N) * 40, y = Math.floor(i / N) * 40; if (!(o & 1)) w += `M${x} ${y}h40`; if (!(o & 8)) w += `M${x} ${y}v40`; }); w += `M0 ${N * 40}H${N * 40}V0`;
    m.at = c.n ? m.path[Math.floor((c.n / c.need) * (m.path.length - 1))] : 0;
    return `<p class="hint mid">Slide your finger from the reindeer to the present.</p><svg class="pz maze" id="lapBox" viewBox="-12 -12 304 304"><polyline class="way" points="${m.path.map((q) => xy(q).join()).join(' ')}"/><polyline class="trail" points=""/><path d="${w}"/><text x="260" y="261">🎁</text><text class="me" x="0" y="1">🦌</text></svg>`;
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
    return `<p class="hint mid">Peek, then find the pairs.</p><div class="pz pairs" id="lapBox">${o.map((v) => `<button data-v="${v}" class="${v < n ? 'up done' : ''}"><i>${f[v]}</i></button>`).join('')}</div>`;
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
const ODD = [['🎅', '🤶'], ['🎄', '🌲'], ['⛄', '🐧'], ['🦌', '🐐'], ['🎁', '📦'], ['🍪', '🥮'], ['🔔', '🛎️'], ['⭐', '🌟']];
const odd = {
  html({ need, n, rnd }) {
    const sets = mix(ODD.slice(), rnd).slice(0, need).map((p) => { const w = Math.floor(rnd() * 20); return Array.from({ length: 20 }, (_, i) => `<button${i === w ? ' data-odd' : ''}>${i === w ? p[1] : p[0]}</button>`).join(''); });
    return `<p class="hint mid">One of these is different. Tap it.</p><div class="pz odd" id="lapBox">${sets.map((h, i) => `<div${i === Math.min(n, need - 1) ? '' : ' hidden'}>${h}</div>`).join('')}</div>`;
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
const LIGHT = [['#D23B48', 'star'], ['#D23B48', 'ball'], ['#FFD45E', 'star'], ['#FFD45E', 'tri'], ['#7FC0F5', 'ball'], ['#7FC0F5', 'tri']];
const lights = {
  html({ need, n, rnd }) {
    const L = mix([...Array(need).keys()], rnd), Q = mix([...Array(need).keys()], rnd), y = (i) => 34 + i * 64;
    const bulb = (v, x, i, side) => `<g class="bulb${v < n ? ' on' : ''}" data-v="${v}" data-side="${side}" data-x="${x}" data-y="${y(i)}" transform="translate(${x} ${y(i)})"><circle r="27"/><path d="${SHAPE[LIGHT[v][1]]}" fill="${LIGHT[v][0]}"/></g>`;
    return `<p class="hint mid">Drag a wire between the two that match.</p><svg class="pz lights" id="lapBox" viewBox="0 0 320 390"><g class="wires">${[...Array(n).keys()].map((v) => `<path d="${wire(40, y(L.indexOf(v)), 280, y(Q.indexOf(v)))}" stroke="${LIGHT[v][0]}"/>`).join('')}</g><path class="live" d=""/>${L.map((v, i) => bulb(v, 40, i, 0)).join('')}${Q.map((v, i) => bulb(v, 280, i, 1)).join('')}</svg>`;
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
