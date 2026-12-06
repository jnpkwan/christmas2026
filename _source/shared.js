// Shared by every page: the presentation, the ballot, the results and the host page.
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const THEMES = [
  { id: 'seville',   name: 'A Seville Christmas',   short: 'Seville',   color: '#E0782A', bg: '#6A3418', line: 'Late nights, long tables and the feast that gave us Noche Buena.', win: '¡Feliz Navidad! Glazed ham, paella and churros.' },
  { id: 'bethlehem', name: 'A Bethlehem Christmas', short: 'Bethlehem', color: '#C9A54E', bg: '#3F4720', line: 'The food of the land where Christmas began.', win: 'Back to where it all began. Kebabs, kofta and baklava.' },
  { id: 'kyoto',     name: 'A Kyoto Christmas',     short: 'Kyoto',     color: '#C0392B', bg: '#5C1520', line: 'Crispy, glossy, beautifully made: the way Japan celebrates.', win: 'Itadakimasu! Katsu, karaage and strawberry cake.' },
  { id: 'pampanga',  name: 'A Pampanga Christmas', short: 'Pampanga', color: '#C8437E', bg: '#3A1530', line: 'Favorites from the Christmas capital and the kitchen of the Philippines.', win: 'Fiesta time! Sisig, tocino and tibok-tibok.' },
  { id: 'gensan',    name: 'An Old GenSan Christmas', short: 'Old GenSan', color: '#C2672E', bg: '#5A3A22', line: 'A trip back to the restaurants and tastes we grew up with.', win: 'Back to the GenSan we grew up in. Ribs, garlic chicken and barbecue.' },
];

export const byId = Object.fromEntries(THEMES.map((t) => [t.id, t]));

// Returns { app, db }, or null when config.js hasn't been filled in yet.
export function connect() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey || String(cfg.apiKey).startsWith('PASTE')) return null;
  try { const app = initializeApp(cfg); return { app, db: getFirestore(app) }; } catch (e) { console.error(e); return null; }
}

// Tally votes for one stage of the current run.
export function tally(docs, stage) {
  const c = {};
  docs.forEach((d) => { const v = d.data ? d.data() : d; if (v.stage === stage && byId[v.choice]) c[v.choice] = (c[v.choice] || 0) + 1; });
  return c;
}

// The text helpers below escape anything that comes from the database.
export const esc = (x) => String(x).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
