// Shared by the projector and the phones: the run of show, teams, scoring.
export const G = window.GAME;
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const COLORS = ['#FF2D55', '#3D7BFF', '#FFB020', '#19C98A'];
export const SHAPES = ['▲', '◆', '●', '■'];

// The whole night as a list of steps. Projector and phones build the same list.
export function buildSteps() {
  const s = [{ type: 'lobby' }];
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
