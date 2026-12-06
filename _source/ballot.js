// The ballot: used at the end of the presentation and on vote.html.
// Each round offers whichever themes the host put in it.
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { THEMES, byId } from './shared.js';

function deviceId() {
  try {
    let id = localStorage.getItem('pick-theme-device');
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
      localStorage.setItem('pick-theme-device', id);
    }
    return id;
  } catch { return 'tmp-' + Math.random().toString(36).slice(2); }
}

export function mountBallot(root, conn) {
  const $ = (c) => root.querySelector(c);
  const title = $('.b-title'), status = $('.b-status'), list = $('.b-list'), results = $('.b-results');
  const me = deviceId();
  const db = conn && conn.db;
  let st = null, choice = null, saving = false;
  // State: { r: run id, rounds: [{ids:[...]}, ...], open: bool, winner: id or '' }
  const roundNo = () => (st && st.rounds ? st.rounds.length : 0);
  const stage = () => 'round' + roundNo();
  const key = () => st ? `pick-theme-${st.r}-${stage()}` : '';
  const isOpen = () => !!(st && st.open && roundNo() > 0);

  function options() {
    if (!roundNo()) return [];
    return ((st.rounds[roundNo() - 1] || {}).ids || []).map((id) => byId[id]).filter(Boolean);
  }

  function render() {
    const opts = options();
    const open = isOpen();
    const n = roundNo();
    title.textContent = st && st.winner ? 'Voting closed' : n <= 1 ? 'Vote' : `Round ${n}`;
    status.textContent = !db ? 'Preview' : !n ? 'Opens soon' : !open && !st.winner ? 'Next round soon' : '';
    list.innerHTML = opts.map((t) => `
      <button class="opt${t.id === choice ? ' picked' : ''}" type="button" data-id="${t.id}" style="--c:${t.color}" ${!open || saving ? 'disabled' : ''} aria-pressed="${t.id === choice}">
        <span class="sw"></span><span class="tx"><b>${t.name}</b></span><span class="tick" aria-hidden="true">✓</span>
      </button>`).join('');
    results.hidden = !(choice || (st && st.winner));
  }

  list.addEventListener('click', async (e) => {
    const b = e.target.closest('.opt');
    if (!b || !isOpen() || saving || b.dataset.id === choice) return;
    if (!db) { choice = b.dataset.id; render(); return; }
    const prev = choice;
    choice = b.dataset.id; saving = true; render();
    try {
      await setDoc(doc(db, 'votes', `${st.r}_${stage()}_${me}`), { choice, stage: stage(), r: st.r, at: serverTimestamp() });
      try { localStorage.setItem(key(), choice); } catch {}
    } catch (err) {
      console.error(err); choice = prev;
      status.textContent = 'Try again';
      saving = false; list.querySelectorAll('.opt').forEach((x) => { x.disabled = false; }); return;
    }
    saving = false; render();
  });

  if (!db) st = { r: 'preview', rounds: [{ ids: THEMES.map((t) => t.id) }], open: true, winner: '' };
  render();
  if (!db) return;
  const timer = setTimeout(() => { if (!st) status.textContent = 'Check your signal'; }, 10000);
  onSnapshot(doc(db, 'state', 'current'), (snap) => {
    clearTimeout(timer);
    const prevKey = key();
    st = snap.exists() ? snap.data() : null;
    if (key() !== prevKey) { try { choice = st ? localStorage.getItem(key()) : null; } catch { choice = null; } }
    if (choice && !options().some((t) => t.id === choice)) choice = null;
    render();
  }, (err) => { clearTimeout(timer); console.error(err); status.textContent = 'Check your signal'; });
}
