// Results, most important first: the winner, then the current round, then earlier rounds tucked away.
// A round shows only its lineup and vote count while open; bars race up when the host closes it.
import { doc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { THEMES, byId, connect, tally, esc } from './shared.js';

const $ = (id) => document.getElementById(id);
const conn = connect();
let st = null, docs = [], unsub = null;
const raced = new Set(); // "run:round" keys whose bars already raced up

function bars(counts, ids, tagFor) {
  const total = ids.reduce((a, id) => a + (counts[id] || 0), 0);
  const max = Math.max(1, ...ids.map((id) => counts[id] || 0));
  return [...ids].sort((a, b) => (counts[b] || 0) - (counts[a] || 0)).map((id, i) => {
    const t = byId[id], v = counts[id] || 0, pct = total ? Math.round(v / total * 100) : 0;
    const tag = tagFor(id);
    return `<div class="bar${tag || v === max ? ' hi' : ''}" style="--i:${i}">
      <div class="lbl"><span class="nm">${esc(t.name)}${tag ? `<span class="tag">${tag}</span>` : ''}</span><span class="ct">${v}<small> · ${pct}%</small></span></div>
      <div class="track"><div class="fill" data-w="${v / max * 100}" style="background:${t.color}"></div></div></div>`;
  }).join('');
}

// Fill widths race from 0 to their value, or jump straight there.
function race(box, animate) {
  const fills = box.querySelectorAll('.fill');
  if (!animate) { fills.forEach((f) => { f.style.transition = 'none'; f.style.width = f.dataset.w + '%'; }); return; }
  fills.forEach((f) => { f.style.transition = 'none'; f.style.width = '0%'; });
  requestAnimationFrame(() => requestAnimationFrame(() => fills.forEach((f) => { f.style.transition = ''; f.style.width = f.dataset.w + '%'; })));
}

const votes = (n) => (n === 1 ? '1 vote' : `${n} votes`);
const sum = (c) => Object.values(c).reduce((a, b) => a + b, 0);
const lineup = (ids) => ids.length === 2
  ? `<div class="vs">${ids.map((id) => `<div class="t" style="background:${byId[id].bg}">${esc(byId[id].name)}</div>`).join('<i>vs</i>')}</div>`
  : `<div class="vs many">${ids.map((id) => `<div class="t" style="background:${byId[id].bg}">${esc(byId[id].name)}</div>`).join('')}</div>`;

// Earlier rounds race the first time their drawer opens.
$('past').addEventListener('toggle', (e) => {
  const d = e.target;
  if (d.tagName !== 'DETAILS' || !d.open || !st) return;
  const k = st.r + ':' + d.dataset.n;
  race(d.querySelector('.bars'), !raced.has(k)); raced.add(k);
}, true);

function render() {
  if (!conn && !st) st = { r: 'preview', rounds: [{ ids: THEMES.map((t) => t.id) }], open: true, winner: '' };
  const rounds = (st && st.rounds) || [];
  const n = rounds.length;
  $('stage').textContent = !conn ? 'Preview' : !n ? 'Opens soon' : '';
  if (!n) { ['winner', 'cur'].forEach((id) => { $(id).hidden = true; }); $('past').innerHTML = ''; return; }

  // Winner on top, once the host announces one
  const w = byId[st.winner];
  if (w) {
    $('wName').textContent = w.name;
    $('winner').style.background = w.bg;
    if ($('winner').hidden) $('winner').classList.add('late');
  }
  $('winner').hidden = !w;

  // The current round
  const ids = rounds[n - 1].ids || [];
  const c = tally(docs, 'round' + n);
  $('cur').hidden = false;
  $('curT').textContent = n === 1 ? 'Round 1' : `Round ${n}`;
  $('curN').textContent = votes(sum(c));
  $('curLine').innerHTML = st.open ? lineup(ids) : '';
  $('sealed').hidden = !st.open;
  $('curBars').hidden = st.open;
  if (!st.open) {
    $('curBars').innerHTML = bars(c, ids, (id) => (id === st.winner ? 'Winner' : ''));
    const k = st.r + ':' + n;
    race($('curBars'), !raced.has(k)); raced.add(k);
  }

  // Earlier rounds, newest first, folded away. Keep whichever drawers are open.
  const openNow = new Set([...$('past').querySelectorAll('details[open]')].map((d) => d.dataset.n));
  let html = '';
  for (let i = n - 1; i >= 1; i--) {
    const pc = tally(docs, 'round' + i), pids = rounds[i - 1].ids || [];
    html += `<details data-n="${i}"${openNow.has(String(i)) ? ' open' : ''}><summary>Round ${i} <span>${votes(sum(pc))}</span></summary><div class="bars">${bars(pc, pids, () => '')}</div></details>`;
  }
  $('past').innerHTML = html;
  $('past').querySelectorAll('details[open] .bars').forEach((b) => race(b, false));
}

if (conn) {
  onSnapshot(doc(conn.db, 'state', 'current'), (snap) => {
    const next = snap.exists() ? snap.data() : null;
    if (!next || !st || next.r !== st.r) {
      if (unsub) { unsub(); unsub = null; }
      docs = [];
      if (next) unsub = onSnapshot(query(collection(conn.db, 'votes'), where('r', '==', next.r)), (qs) => { docs = qs.docs; render(); },
        (err) => { console.error(err); $('stage').textContent = 'Check your signal'; });
    }
    st = next; render();
  }, (err) => { console.error(err); $('stage').textContent = 'Check your signal'; });
}
render();
