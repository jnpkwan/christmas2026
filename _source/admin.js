// Host controls: only the email(s) listed in firestore.rules can change the state.
// Any number of rounds; each round is whichever themes the host ticks.
// State: { r: run id, rounds: [{ids:[...]}, ...], open: bool, winner: id or '' }
import { doc, setDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut } from 'firebase/auth';
import { THEMES, byId, connect, tally, esc } from './shared.js';

const $ = (id) => document.getElementById(id);
const conn = connect();
let st = null, docs = [], unsub = null, user = null, picks = [], manual = false;

function say(msg) { $('msg').textContent = msg; }
const newRun = () => 'r' + Date.now().toString(36);
const rounds = () => (st && st.rounds) || [];
const nowIds = () => { const r = rounds(); return r.length ? r[r.length - 1].ids || [] : []; };
const names = (ids) => ids.map((id) => byId[id].short).join(' vs ');

// Default ticks: everyone before round 1; afterwards the leaders of the latest round, ties included.
function autoPicks(counts) {
  if (!rounds().length) return THEMES.map((t) => t.id);
  const ids = [...nowIds()].sort((a, b) => (counts[b] || 0) - (counts[a] || 0));
  if (ids.length <= 2) return ids;
  const cut = counts[ids[1]] || 0;
  return ids.filter((id, i) => i < 2 || (counts[id] || 0) === cut);
}

function render() {
  $('who').textContent = user ? `Signed in as ${user.email}` : 'Not signed in';
  $('signin').hidden = !!user; $('signout').hidden = !user;
  $('controls').hidden = !user;

  const n = rounds().length, open = !!(st && st.open), w = st && byId[st.winner];
  $('stage').textContent = !n ? 'Not started' : w ? `Winner: ${w.name}` : open ? `Round ${n} is open` : `Round ${n} is closed`;

  const c = tally(docs, 'round' + n), live = nowIds();
  if (!manual) picks = autoPicks(c);
  const order = [...THEMES.map((t) => t.id)].sort((a, b) => (live.includes(b) - live.includes(a)) || ((c[b] || 0) - (c[a] || 0)));
  $('list').innerHTML = order.map((id) => `<label class="row"><input type="checkbox" data-id="${id}" ${picks.includes(id) ? 'checked' : ''}>
    <span class="sw" style="background:${byId[id].color}"></span><span class="nm">${esc(byId[id].name)}</span>
    <span class="ct">${live.includes(id) ? (c[id] || 0) : ''}</span></label>`).join('');
  $('listT').textContent = n ? `Round ${n} votes · tick who's in next` : "Tick who's in round 1";

  // Tie note: when the ticks were pulled in by a tie
  const sorted = live.map((id) => c[id] || 0).sort((a, b) => b - a);
  $('tie').hidden = !(n && sorted.length > 2 && sorted[1] > 0 && sorted[1] === sorted[2]);

  $('next').disabled = picks.length < 2;
  $('next').textContent = picks.length < 2 ? 'Tick at least two' : `Start round ${n + 1}: ${picks.length === 2 ? names(picks) : picks.length + ' themes'}`;
  $('close').hidden = !open;
  $('close').textContent = `Close round ${n} and show results`;
  $('crown').disabled = picks.length !== 1;
  $('crown').textContent = picks.length === 1 ? `Announce winner: ${byId[picks[0]].short}` : 'Tick one to announce a winner';
}

$('list').addEventListener('change', (e) => {
  const id = e.target.dataset.id; if (!id) return;
  manual = true;
  picks = e.target.checked ? [...new Set([...picks, id])] : picks.filter((x) => x !== id);
  render();
});

let armed = '';
function twice(btn, label) {
  if (armed === btn.id) { armed = ''; return true; }
  armed = btn.id; btn.textContent = label;
  setTimeout(() => { if (armed === btn.id) { armed = ''; render(); } }, 3500);
  return false;
}

async function write(next) {
  try { await setDoc(doc(conn.db, 'state', 'current'), next); say(''); manual = false; }
  catch (e) { console.error(e); say('Not allowed. Is your email the one listed in the Firestore rules?'); }
}

if (!conn) {
  say('Fill in config.js first.');
} else {
  const auth = getAuth(conn.app);
  onAuthStateChanged(auth, (u) => { user = u; render(); });
  $('signin').onclick = async () => {
    const p = new GoogleAuthProvider();
    try { await signInWithPopup(auth, p); } catch (e) { if (e.code === 'auth/popup-blocked') signInWithRedirect(auth, p); else say(e.message); }
  };
  $('signout').onclick = () => signOut(auth);

  // Starting a round also closes the one before it.
  $('next').onclick = () => {
    const r = st && st.r ? st.r : newRun();
    write({ r, rounds: [...rounds(), { ids: [...picks] }], open: true, winner: '' });
  };
  $('close').onclick = () => write({ ...st, open: false });
  $('crown').onclick = (e) => { if (twice(e.target, 'Tap again to announce')) write({ ...st, open: false, winner: picks[0] }); };
  $('reset').onclick = (e) => { if (twice(e.target, 'Tap again: this clears every vote')) write({ r: newRun(), rounds: [], open: false, winner: '' }); };

  onSnapshot(doc(conn.db, 'state', 'current'), (snap) => {
    const next = snap.exists() ? snap.data() : null;
    if (!next || !st || next.r !== st.r) {
      if (unsub) { unsub(); unsub = null; }
      docs = [];
      if (next) unsub = onSnapshot(query(collection(conn.db, 'votes'), where('r', '==', next.r)), (qs) => { docs = qs.docs; render(); });
    }
    if (next && st && (next.rounds || []).length !== rounds().length) manual = false;
    st = next; render();
  }, (e) => { console.error(e); say('Can’t reach Firestore. Check config.js and the rules.'); });
}
render();
