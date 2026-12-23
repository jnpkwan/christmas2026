// Shared by the projector and the phones: the run of show, teams, scoring.
export const G = window.GAME;
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const COLORS = ['#FF2D55', '#3D7BFF', '#FFB020', '#19C98A'];
export const SHAPES = ['▲', '◆', '●', '■'];

// The whole night as a list of steps. Projector and phones build the same list.
export function buildSteps() {
  const s = [{ type: 'lobby' }];
  const C = G.categories;
  if (C && C.prompts && C.prompts.length) {
    s.push({ type: 'intro', key: 'i-cat', title: 'Categories', emoji: '🔤', line: 'Type something that fits the category and starts with the letter. Only answers nobody else gave score!' });
    C.prompts.forEach((p, i) => s.push({ type: 'cat', key: `c${i}`, prompt: p, n: i + 1, of: C.prompts.length }));
    s.push({ type: 'board', key: 'b0', title: 'After Categories' });
  }
  s.push({ type: 'intro', key: 'i-tap', title: 'Tap Race', emoji: '🏁', line: 'Tap your phone as fast as you can. Your team’s sled moves with every tap!' });
  s.push({ type: 'tap', key: 'tap1' });
  s.push({ type: 'board', key: 'b1', title: 'After the Tap Race' });
  s.push({ type: 'intro', key: 'i-mlt', title: 'Most Likely To', emoji: '🤔', line: 'Vote for a family member. Pick who most people pick and you score!' });
  G.mostLikely.prompts.forEach((p, i) => s.push({ type: 'mlt', key: `m${i}`, prompt: p, n: i + 1, of: G.mostLikely.prompts.length }));
  s.push({ type: 'board', key: 'b2', title: 'After Most Likely To' });
  s.push({ type: 'intro', key: 'i-quiz', title: 'Christmas Trivia', emoji: '🧠', line: 'Pick the right answer. The faster you are, the more you score.' });
  G.trivia.questions.forEach((q, i) => s.push({ type: 'quiz', key: `q${i}`, q: q.q, options: q.options, answer: q.answer, secs: G.trivia.seconds, n: i + 1, of: G.trivia.questions.length, round: 'Trivia' }));
  s.push({ type: 'board', key: 'b3', title: 'After Trivia' });
  s.push({ type: 'intro', key: 'i-emoji', title: 'Emoji Decode', emoji: '🎄', line: 'Which Christmas movie or song is this?' });
  G.emoji.puzzles.forEach((q, i) => s.push({ type: 'quiz', key: `e${i}`, emoji: q.emoji, q: 'Which Christmas movie or song is this?', options: q.options, answer: q.answer, secs: G.emoji.seconds, n: i + 1, of: G.emoji.puzzles.length, round: 'Emoji Decode' }));
  s.push({ type: 'board', key: 'b4', title: 'After Emoji Decode' });
  s.push({ type: 'intro', key: 'i-gw', title: 'Guess Who Said It', emoji: '🕵️', line: 'Answer on your phone. Then guess who wrote each answer.' });
  G.guessWho.prompts.forEach((p, i) => s.push({ type: 'gw', key: `g${i}`, prompt: p, n: i + 1, of: G.guessWho.prompts.length }));
  s.push({ type: 'board', key: 'b5', title: 'Before the final race' });
  s.push({ type: 'intro', key: 'i-tap2', title: 'Tap Race: the rematch', emoji: '🔥', line: 'Last chance. Tap like the championship depends on it. It might.' });
  s.push({ type: 'tap', key: 'tap2', final: true });
  s.push({ type: 'final', key: 'final' });
  return s;
}

export const teamById = Object.fromEntries(G.teams.map((t) => [t.id, t]));
export const teamName = (id, names) => (names && names[id]) || (teamById[id] && teamById[id].name) || '';
export const roster = G.teams.flatMap((t) => t.members.map((m) => ({ name: m, team: t.id })));

// Points: sum each player's points across steps. Team score = average of its players.
export function totals(points) {
  const tot = {};
  Object.values(points || {}).forEach((byPid) => Object.entries(byPid || {}).forEach(([pid, v]) => { tot[pid] = (tot[pid] || 0) + (+v || 0); }));
  return tot;
}
export function teamScores(players, tot) {
  const acc = {};
  Object.entries(players || {}).forEach(([pid, p]) => {
    if (!p || !teamById[p.team]) return;
    const a = (acc[p.team] = acc[p.team] || { sum: 0, n: 0 });
    a.sum += tot[pid] || 0; a.n += 1;
  });
  return G.teams.filter((t) => acc[t.id]).map((t) => ({ id: t.id, score: Math.round(acc[t.id].sum / acc[t.id].n), n: acc[t.id].n }))
    .sort((a, b) => b.score - a.score);
}
export const fmt = (n) => (+n || 0).toLocaleString('en-US');

/* ---------- Categories: same answer = no points ---------- */
// "The Jollibee!" -> "jollibee"; "Candy Canes" -> "candy cane"
export function norm(t) {
  let s = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’']/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(the|a|an) /, '');
  return s.split(' ').map((w) => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w)).join(' ');
}
// Group everyone's answers. fix = host corrections: { reject:{pid:true}, allow:{pid:true}, merge:{pid:groupKey} }
export function catGroups(answers, letter, fix) {
  fix = fix || {};
  const L = String(letter || '').toLowerCase(), groups = {};
  Object.entries(answers || {}).forEach(([pid, v]) => {
    const text = v && typeof v.c === 'string' ? v.c.trim() : '';
    if (!text) return;
    const n = norm(text);
    const fits = !!n && n[0] === L;
    const bad = (fix.reject || {})[pid] || (!fits && !(fix.allow || {})[pid]);
    const key = bad ? `x:${pid}` : ((fix.merge || {})[pid] || n);
    (groups[key] = groups[key] || { key, items: [], bad }).items.push({ pid, text, fits });
  });
  return Object.values(groups).map((g) => Object.assign(g, { status: g.bad ? 'x' : g.items.length === 1 ? 'u' : 'd' }))
    .sort((a, b) => ({ u: 0, d: 1, x: 2 })[a.status] - ({ u: 0, d: 1, x: 2 })[b.status] || b.items.length - a.items.length || a.items[0].text.localeCompare(b.items[0].text));
}
