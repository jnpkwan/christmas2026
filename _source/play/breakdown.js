// Where a player's points came from, round by round. Read only: the points are the ones already given out, so this always
// adds up to the score on screen. The answers are only used to say why.
import { G, esc, fmt, gamesOf, elvesOf, ranking, teamOf, catGroups, voteGroups, votedFor } from './common.js';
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
      .map((r) => { const s = d.steps[r.n], pts = got(r.key); return { name: s.level ? s.level.name : s.label ? s.label : `Round ${s.n}`, about: s.prompt ? `${s.letter ? `${s.letter}: ` : ''}${s.prompt}` : '', pts, why: live(r.key) ? '' : why(pid, s, pts, d) }; });
    if (rounds.length) games.push({ id: g.id, title: g.title, emoji: g.emoji, rounds, total: rounds.reduce((n, r) => n + r.pts, 0) });
  });
  if (got('tie')) games.push({ id: 'tie', title: 'Tiebreaker', emoji: '⚡', total: got('tie'), rounds: [{ name: 'Tiebreaker', about: '', pts: got('tie'), why: 'Won the tiebreaker' }] });
  seen.add('tie');
  const rest = Object.keys(d.points).filter((k) => !seen.has(k)).reduce((n, k) => n + got(k), 0);
  if (rest) games.push({ id: 'rest', title: 'Earlier rounds', emoji: '🎲', total: rest, rounds: [{ name: 'Earlier rounds', about: '', pts: rest, why: '' }] });
  return { total: games.reduce((n, g) => n + g.total, 0), games };
}
function why(pid, s, pts, d) {
  const k = s.key, m = d.meta[k] || {}, name = (p) => (d.players[p] || {}).name || 'someone who left', A = {};
  Object.entries(d.ans[k] || {}).forEach(([p, v]) => { if (d.players[p] && v && v.c && !(m.end && v.t > m.end)) A[p] = v; });
  const mine = A[pid], say = mine ? `“${String(mine.c).trim().slice(0, 40)}”` : '', late = !mine && ((d.ans[k] || {})[pid] || {}).c;
  const missed = late ? 'Answered after time was up' : 'No answer';
  if (s.type === 'cat') {
    if (!mine) return missed;
    if (pts) return `${say} Nobody else said it`;
    const g = catGroups(A, m.letter || s.letter, d.catfix[k]).find((q) => q.items.some((i) => i.pid === pid));
    if (!g) return say;
    if (g.status === 'x') return `${say} ${g.items[0].fits ? 'Not accepted' : `Doesn’t start with ${m.letter || s.letter}`}`;
    const o = g.items.filter((i) => i.pid !== pid).map((i) => name(i.pid));
    return o.length ? `${say} ${o.length > 2 ? `${o.length} others` : o.join(' and ')} said it too` : say;
  }
  if (s.type === 'mlt') {
    if (!mine) return missed;
    // On the projector the vote itself stays private. Only my own phone names who I picked.
    if (d.room) return pts ? 'Voted with most people' : 'Voted differently from most people';
    const pick = votedFor(mine, d.players); if (pts) return `Voted for ${pick}, same as most people`;
    const top = voteGroups(A, d.players).filter((g) => g.top);
    return `Voted for ${pick}${top.length && !top.some((g) => g.items.some((i) => i.pid === pid)) ? `${/\.$/.test(pick) ? '' : '.'} Most people chose ${top.length > 2 ? 'someone else' : top.map((g) => g.name).join(' or ')}` : ''}`;
  }
  if (s.type === 'spy') {
    const spy = m.spy, elves = elvesOf(m);
    if (elves.length === 2) {
      const both = elves.map(name).join(' and ');
      if (elves.includes(pid)) return pts ? 'Was an elf, and got away!' : Object.entries(A).some(([p, v]) => p !== v.c) ? 'Was an elf, and got caught' : 'Was an elf, but nobody voted';
      if (!mine) return 'Didn’t vote';
      return pts ? `Found an elf, ${name(mine.c)}` : `Voted for ${name(mine.c)}. The elves were ${both}`;
    }
    if (spy === pid) return pts ? 'Was the elf, and got away!' : Object.entries(A).some(([p, v]) => p !== v.c) ? 'Was the elf, and got caught' : 'Was the elf, but nobody voted';
    if (!mine) return 'Didn’t vote';
    return pts ? `Caught the elf, ${name(spy)}` : `Voted for ${name(mine.c)}. The elf was ${name(spy)}`;
  }
  if (s.type === 'list') {
    const ls = m.ls || {}, n = (ls.got || {})[pid] || 0, won = (ls.win || []).includes(pid), t = n ? `Got ${n} list${n === 1 ? '' : 's'} right` : '';
    if (won) return `${t ? `${t}. ` : ''}${ls.win.length > 1 ? 'Shared the win!' : 'Last one standing!'}`;
    return t || ((m.who || {})[pid] ? 'Out on the first list' : 'Joined after it started');
  }
  if (s.type === 'tap') {
    const t = d.taps[k] || {}, n = +t[pid] || 0, best = Math.max(0, ...Object.entries(t).filter(([p]) => d.players[p]).map(([, v]) => +v || 0));
    return n ? `Whacked ${n} Santa${n === 1 ? '' : 's'}. ${n >= best ? 'The most!' : `The winner got ${best}`}` : 'Didn’t whack any';
  }
  if (s.type === 'relay') {
    const i = G.relay.points.indexOf(pts), t = m.who ? m.who[pid] : teamOf(d.players[pid]), T = G.relay.teams[t];
    if (pts) return `${T ? T.name : 'The team'} finished #${i + 1}`;
    return T ? `${T.name} didn’t score` : 'Joined after this race';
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
    const h = !b.games.length ? `${head}<p class="none">No rounds played yet.</p>`
      : all ? `${head}<div class="cols"><nav>${b.games.map(tab).join('')}<div class="sum"><b>Total</b><strong>${fmt(b.total)}</strong></div></nav><ul class="${open.rounds.length > 6 ? 'two' : ''}" style="--rows:${Math.ceil(open.rounds.length / 2)}">${open.rounds.map(row).join('')}</ul></div>`
        : `${head}<p class="tip">Tap a game to see each round.</p>${b.games.map((g) => tab(g) + (g === open ? `<ul>${g.rounds.map(row).join('')}</ul>` : '')).join('')}<div class="sum"><b>Total</b><strong>${fmt(b.total)}</strong></div>`;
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
