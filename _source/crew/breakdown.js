// Where a player's points came from, round by round. Read only: the points are the ones already given out, so this always
// adds up to the score on screen. The answers are only used to say why.
import { esc, fmt, gamesOf, elvesOf, ranking, voteGroups, votedFor } from './common.js';
import { av } from './faces.js';

const OVER = ['reveal', 'done'];
// d = { steps, st, players, points, ans, catfix, meta, taps }  ->  { total, games: [{ id, title, emoji, total, rounds: [{ name, pts, why }] }] }
export function breakdown(pid, d) {
  const got = (k) => +(d.points[k] || {})[pid] || 0, cur = d.st && d.steps[d.st.step];
  const live = (k) => cur && cur.key === k && !OVER.includes(d.st.phase); // never a word about a round that's still going
  const some = (k) => [d.points, d.ans, d.taps].some((o) => o[k] && Object.keys(o[k]).length);
  const seen = new Set(), games = [];
  gamesOf(d.steps).forEach((g) => {
    const rounds = g.rounds.filter((r) => { seen.add(r.key); return got(r.key) || (some(r.key) && !live(r.key)); })
      .map((r) => { const s = d.steps[r.n], pts = got(r.key); return { name: `Round ${s.n}`, about: s.prompt ? s.prompt.b : s.level ? s.level.name : '', pts, why: live(r.key) ? '' : why(pid, s, pts, d) }; });
    if (rounds.length) games.push({ id: g.id, title: g.title, emoji: g.emoji, rounds, total: rounds.reduce((n, r) => n + r.pts, 0) });
  });
  seen.add('tie');
  const rest = Object.keys(d.points).filter((k) => !seen.has(k)).reduce((n, k) => n + got(k), 0);
  if (rest) games.push({ id: 'rest', title: 'Mga niaging round', emoji: '🎲', total: rest, rounds: [{ name: 'Mga niaging round', about: '', pts: rest, why: '' }] });
  return { total: games.reduce((n, g) => n + g.total, 0), games };
}
function why(pid, s, pts, d) {
  const k = s.key, m = d.meta[k] || {}, name = (p) => (d.players[p] || {}).name || 'nihawa na', A = {};
  Object.entries(d.ans[k] || {}).forEach(([p, v]) => { if (d.players[p] && v && v.c && !(m.end && v.t > m.end)) A[p] = v; });
  const mine = A[pid], late = !mine && ((d.ans[k] || {})[pid] || {}).c;
  const missed = late ? 'Late ang boto' : 'Wala moboto';
  if (s.type === 'mlt') {
    if (!mine) return missed;
    // On the projector the vote itself stays private. Only my own phone names who I picked.
    if (d.room) return pts ? 'Pareho sa kadaghanan' : 'Lahi sa kadaghanan';
    const pick = votedFor(mine, d.players); if (pts) return `Giboto si ${pick}, pareho sa kadaghanan`;
    const top = voteGroups(A, d.players).filter((g) => g.top);
    return `Giboto si ${pick}${top.length && !top.some((g) => g.items.some((i) => i.pid === pid)) ? `${/\.$/.test(pick) ? '' : '.'} Mas daghan ang nipili ${top.length > 2 ? 'sa uban' : `ni ${top.map((g) => g.name).join(' o ')}`}` : ''}`;
  }
  if (s.type === 'spy') {
    const spy = m.spy, elves = elvesOf(m);
    if (elves.length === 2) {
      const both = elves.map(name).join(' ug ');
      if (elves.includes(pid)) return pts ? 'Impostor, ug nakalusot!' : Object.entries(A).some(([p, v]) => p !== v.c) ? 'Impostor, pero nadakpan' : 'Impostor, pero walay niboto';
      if (!mine) return 'Wala moboto';
      return pts ? `Nadakpan ang impostor nga si ${name(mine.c)}` : `Giboto si ${name(mine.c)}. Ang mga impostor: ${both}`;
    }
    if (spy === pid) return pts ? 'Siya ang impostor, ug nakalusot!' : Object.entries(A).some(([p, v]) => p !== v.c) ? 'Siya ang impostor, pero nadakpan' : 'Siya ang impostor, pero walay niboto';
    if (!mine) return 'Wala moboto';
    return pts ? `Nadakpan ang impostor nga si ${name(spy)}` : `Giboto si ${name(mine.c)}. Ang impostor kay si ${name(spy)}`;
  }
  if (s.type === 'tap') {
    const t = d.taps[k] || {}, n = +t[pid] || 0, best = Math.max(0, ...Object.entries(t).filter(([p]) => d.players[p]).map(([, v]) => +v || 0));
    return n ? `${n} ang score sa race. ${n >= best ? 'Pinakataas!' : `${best} ang nakadaog`}` : 'Walay nahapak';
  }
  return '';
}

/* ---------- the panel, on phones and on the projector ---------- */
// data() gives the latest numbers. all = true adds ‹ › to go through everyone (projector).
export function makePanel(data, all, onClose) {
  const box = document.createElement('div'); box.className = `bd${all ? ' wide' : ''}`; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Score breakdown'); document.body.appendChild(box);
  let who = null, game = null, sig = '';
  const row = (r) => `<li class="${r.pts ? '' : 'zero'}"><div><h3><b>${esc(r.name)}</b>${r.about ? ` <span>${esc(r.about)}</span>` : ''}</h3><p>${esc(r.why)}</p></div><strong>${r.pts ? `+${fmt(r.pts)}` : '0'}</strong></li>`;
  const list = () => ranking(data().players, data().points);
  function draw() {
    if (!who) return;
    const d = data(), r = list().find((q) => q.pid === who); if (!r) return close();
    const b = breakdown(who, d), open = b.games.find((g) => g.id === game) || (all ? b.games[0] : null);
    const head = `<header>${all ? '<button data-go="-1" aria-label="Previous player">‹</button>' : ''}<div><h2>${av(r.p)} ${esc(r.p.name)}</h2><p>#${r.place} · ${fmt(r.score)} points</p></div>${all ? '<button data-go="1" aria-label="Next player">›</button>' : ''}<button data-close>✕ Close</button></header>`;
    const tab = (g) => `<button class="g${g === open ? ' on' : ''}" data-g="${g.id}"><i>${g.emoji}</i><b>${esc(g.title)}</b><strong>${fmt(g.total)}</strong></button>`;
    const h = !b.games.length ? `${head}<p class="none">Wala pay nahuman nga round.</p>`
      : all ? `${head}<div class="cols"><nav>${b.games.map(tab).join('')}<div class="sum"><b>Total</b><strong>${fmt(b.total)}</strong></div></nav><ul class="${open.rounds.length > 6 ? 'two' : ''}" style="--rows:${Math.ceil(open.rounds.length / 2)}">${open.rounds.map(row).join('')}</ul></div>`
        : `${head}<p class="tip">I-tap ang game para makita ang kada round.</p>${b.games.map((g) => tab(g) + (g === open ? `<ul>${g.rounds.map(row).join('')}</ul>` : '')).join('')}<div class="sum"><b>Total</b><strong>${fmt(b.total)}</strong></div>`;
    if (h !== sig) { sig = h; box.innerHTML = h; }
  }
  function close() { if (!who) return; who = null; sig = ''; box.hidden = true; box.innerHTML = ''; if (onClose) onClose(); }
  function move(n) { const L = list(), i = L.findIndex((r) => r.pid === who); if (L.length) { who = L[(i + n + L.length) % L.length].pid; draw(); } }
  box.addEventListener('click', (e) => {
    e.stopPropagation(); const b = e.target.closest('button'); if (!b) return;
    if ('close' in b.dataset) return close();
    if (b.dataset.go) return move(+b.dataset.go);
    game = !all && game === b.dataset.g ? null : b.dataset.g; draw();
  });
  return { open(pid) { who = pid; game = null; box.hidden = false; box.scrollTop = 0; draw(); }, draw, close, move, get on() { return !!who; } };
}
