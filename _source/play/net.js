// One tiny data layer with two backends:
//  - Firebase Realtime Database, when play/config.js is filled in
//  - a local demo store (localStorage + BroadcastChannel) that syncs tabs in one browser
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, query, orderByValue, endAt, limitToFirst, get, set, update, remove } from 'firebase/database';

// Every group plays in a room of its own: rooms/<CODE> holds its state, scores, players and photos. room.js opens them.
let code = '';
export const roomCode = () => code;
export const useRoom = (c) => { code = c; };
export const isCode = (c) => /^[A-Z]{4}$/.test(c);
const cfg = window.FIREBASE_CONFIG || {};
export const live = !!(cfg.apiKey && !/PASTE/.test(cfg.apiKey) && cfg.databaseURL && !/PASTE/.test(cfg.databaseURL));

// The big screen gets its id from Firebase without asking anyone to sign in. It keeps that apart from the owner's own
// sign-in on the crew game's screen, which uses the same Firebase project.
function firebaseNet() {
  const app = document.getElementById('stage') ? initializeApp(cfg, 'screen') : initializeApp(cfg);
  const db = getDatabase(app);
  let offset = 0;
  onValue(ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  const r = (p) => ref(db, `rooms/${code}/${p}`);
  return {
    live: true,
    now: () => Date.now() + offset,
    on: (p, cb) => onValue(r(p), (s) => cb(s.val()), (e) => console.error(p, e)),
    // For fast-moving data: the latest value, at most once every ms.
    slow(p, cb, ms) {
      let snap = null, t = 0;
      const off = onValue(r(p), (s) => { snap = s; if (!t) t = setTimeout(() => { t = 0; cb(snap.val()); }, ms); }, (e) => console.error(p, e));
      return () => { off(); clearTimeout(t); };
    },
    set: (p, v) => set(r(p), v),
    update: (p, v) => update(r(p), v),
    remove: (p) => remove(r(p)),
    get: (p) => get(r(p)).then((s) => s.val()),
    raw: (o) => update(ref(db), o),
    // Rooms nobody has had open since t, twenty at a time.
    quiet: (t) => get(query(ref(db, 'when'), orderByValue(), endAt(t), limitToFirst(20))).then((s) => Object.keys(s.val() || {})),
    onConn: (cb) => onValue(ref(db, '.info/connected'), (s) => cb(!!s.val())),
    app
  };
}

function localNet() {
  const KEY = 'gamenight-demo';
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel(KEY) : null;
  let tree = read();
  const subs = new Set();
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } }
  const parts = (p) => (p ? p.split('/').filter(Boolean) : []);
  function get(p) { let n = tree; for (const k of parts(p)) { if (n == null || typeof n !== 'object') return null; n = n[k]; } return n === undefined ? null : n; }
  function put(p, v) {
    const ks = parts(p);
    if (!ks.length) { tree = v || {}; return; }
    let n = tree;
    ks.slice(0, -1).forEach((k) => { if (n[k] == null || typeof n[k] !== 'object') n[k] = {}; n = n[k]; });
    if (v === null || v === undefined) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v));
  }
  function fire() { subs.forEach((s) => { const j = JSON.stringify(get(s.p)); if (j !== s.last) { s.last = j; s.cb(j === undefined ? null : JSON.parse(j)); } }); }
  // Each write re-reads the shared copy first, so tabs never overwrite each other's changes.
  function commit(apply) {
    tree = read(); apply(); 
    try { localStorage.setItem(KEY, JSON.stringify(tree)); } catch {}
    if (bc) bc.postMessage(1);
    fire();
  }
  const reload = () => { tree = read(); fire(); };
  if (bc) bc.onmessage = reload;
  window.addEventListener('storage', (e) => { if (e.key === KEY) reload(); });
  return {
    live: false,
    now: () => Date.now(),
    on(p, cb) { const s = { p, cb, last: undefined }; subs.add(s); const j = JSON.stringify(get(p)); s.last = j; cb(j === undefined ? null : JSON.parse(j)); return () => subs.delete(s); },
    slow(p, cb) { return this.on(p, cb); },
    set(p, v) { commit(() => put(p, v)); return Promise.resolve(); },
    update(p, obj) { commit(() => Object.entries(obj).forEach(([k, v]) => put(p ? `${p}/${k}` : k, v))); return Promise.resolve(); },
    remove(p) { commit(() => put(p, null)); return Promise.resolve(); },
    get(p) { return Promise.resolve(get(p)); },
    raw() { return Promise.resolve(); },
    onConn: (cb) => cb(true),
    app: null
  };
}

export const net = live ? firebaseNet() : localNet();
// A new game in the same room: names, photos and scores go. The room and its code stay.
const PARTS = ['players', 'ans', 'tap', 'draw', 'points', 'meta', 'catfix', 'catres', 'hush', 'relay', 'spot', 'state'];
net.clear = () => Promise.all(PARTS.map((p) => net.remove(p)));
// Somebody else's room, to play in or to show on a projector. False when there's no such room.
export async function joinRoom(c) {
  if (!net.live) { useRoom('DEMO'); return true; }
  if (!isCode(c)) return false;
  useRoom(c); return !!(await net.get('host'));
}
export const linkTo = (page) => new URL(`${page}${net.live ? `?c=${code}` : ''}`, location.href).href;
