// Checking It Twice: the pictures, and the rules of who stays in. No screens here, so the rules are easy to test.
const pic = (name, body) => ({ name, svg: `<svg viewBox="0 0 100 100" aria-label="${name}" role="img">${body}</svg>` });
// Six drawings that differ in both shape and color, and look the same on every phone.
export const PICS = [
  pic('Star', '<path d="M50 6l13.2 27.6 30.3 4-22.1 21 5.5 30.1L50 74.2l-26.9 14.5 5.5-30.1-22.1-21 30.3-4z" fill="#F2B01E" stroke="#F2B01E" stroke-width="6" stroke-linejoin="round"/><path d="M50 21l8.5 18 19.7 2.6" fill="none" stroke="#FFE08A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
  pic('Tree', '<path d="M43 80h14v14H43z" fill="#7A4A22"/><path d="M50 5L26 37h11L18 60h13L10 83h80L69 60h13L63 37h11z" fill="#1F7A4A" stroke="#1F7A4A" stroke-width="3" stroke-linejoin="round"/><g fill="#FFF8EC"><circle cx="48" cy="30" r="4"/><circle cx="60" cy="50" r="4"/><circle cx="38" cy="53" r="4"/><circle cx="31" cy="74" r="4"/><circle cx="53" cy="72" r="4"/><circle cx="71" cy="73" r="4"/></g>'),
  pic('Gift', '<path d="M50 27C39 4 15 9 21 22c3 7 18 7 29 5zM50 27C61 4 85 9 79 22c-3 7-18 7-29 5z" fill="none" stroke="#8E1226" stroke-width="7" stroke-linejoin="round"/><rect x="13" y="45" width="74" height="47" rx="5" fill="#D3233F"/><rect x="7" y="27" width="86" height="21" rx="5" fill="#E8405A"/><path d="M42 27h16v65H42z" fill="#FFF1D6"/>'),
  pic('Snowflake', '<g fill="none" stroke="#2B8FD6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' + [0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a} 50 50)" d="M50 50V8M37 15l13 13 13-13"/>`).join('') + '</g>'),
  pic('Gingerbread man', '<path d="M50 5a19 19 0 0 1 14 32c4 3 7 4 14 4a9.5 9.5 0 0 1 0 19c-5 0-9-1-12-2 0 8 3 14 9 22a10 10 0 0 1-16 12L50 80l-9 12a10 10 0 0 1-16-12c6-8 9-14 9-22-3 1-7 2-12 2a9.5 9.5 0 0 1 0-19c7 0 10-1 14-4A19 19 0 0 1 50 5z" fill="#A9622B"/><g fill="#FFF8EC"><circle cx="43" cy="21" r="3.4"/><circle cx="57" cy="21" r="3.4"/><circle cx="50" cy="48" r="4"/><circle cx="50" cy="62" r="4"/></g><path d="M41 29q9 8 18 0" fill="none" stroke="#FFF8EC" stroke-width="4" stroke-linecap="round"/>'),
  pic('Ornament', '<path d="M50 4a7 7 0 1 1-.1 0z" fill="none" stroke="#5B2A86" stroke-width="5"/><rect x="39" y="16" width="22" height="13" rx="3" fill="#5B2A86"/><circle cx="50" cy="60" r="34" fill="#8A4FC0"/><path d="M17 53q8 9 16.5 0t16.5 0 16.5 0 16.5 0v13q-8 9-16.5 0t-16.5 0-16.5 0-16.5 0z" fill="#F1E2FF"/>'),
];

// A new list. Short ones have no repeats. Longer ones can, but never twice in a row, and no picture takes over.
export function newList(len, rnd = Math.random) {
  const s = [], most = len <= 4 ? 1 : Math.ceil(len / PICS.length) + 1;
  while (s.length < len) {
    const ok = PICS.map((_, i) => i).filter((i) => i !== s[s.length - 1] && s.filter((x) => x === i).length < most);
    s.push(ok[Math.floor(rnd() * ok.length)]);
  }
  return s.join('');
}
// How long a list stays up: a little less for each picture as the lists get longer.
export const lookFor = (len, C) => Math.round(Math.max(C.lookLeast, C.lookEach - C.lookStep * (len - C.start)) * len * 1000);
export const timeFor = (len, C) => Math.round((C.answerBase + C.answerEach * len) * 1000);
export const beginList = (pids) => ({ n: 1, len: 0, in: pids, start: pids.length, miss: 0, got: {} });

// One list is over. sent = { pid: '0312' }, here = the people still in the game. Gives back who's still in, who's out, and whether that ends it.
export function judge(ls, seq, sent, here, C) {
  const was = (ls.in || []).filter((p) => here.includes(p)), res = {}, got = Object.assign({}, ls.got);
  Object.entries(sent).forEach(([p, c]) => { if (here.includes(p)) res[p] = c === seq ? 1 : 0; });
  was.forEach((p) => { if (!(p in res)) res[p] = 0; });
  const right = was.filter((p) => res[p]), o = { n: ls.n, len: ls.len, start: ls.start, seq, was, res, got, all: 0, over: 0, win: [], out: [], miss: 0, in: right };
  right.forEach((p) => { got[p] = (got[p] || 0) + 1; });
  const alone = ls.start > 1 && was.length === 1; // everyone else has left the party
  if (!right.length && !alone) {
    // Everyone missed it: they all stay and get a new list of the same length. Twice in a row and they share the win.
    o.all = 1; o.in = was; o.miss = (ls.miss || 0) + 1;
    if (!was.length || o.miss >= 2) { o.over = 1; o.win = was; }
  } else if (alone || (right.length === 1 && ls.start > 1) || ls.len >= C.longest) { o.over = 1; o.win = alone ? was : right; o.in = o.win; }
  o.out = was.filter((p) => !o.in.includes(p));
  return o;
}
export const listPoints = (ls, C) => {
  const pts = {}; Object.entries(ls.got || {}).forEach(([p, n]) => { pts[p] = n * C.points; });
  if (ls.over) (ls.win || []).forEach((p) => { pts[p] = (pts[p] || 0) + C.lastPoints; });
  return pts;
};
// Pictures side by side, face up or face down.
export const cardsHTML = (seq, up) => { const n = seq.length, c = n > 7 ? Math.ceil(n / 2) : n; return `<div class="cards${n > 7 ? ' two' : ''}" style="--c:${c}">${[...seq].map((q, i) => `<div class="pc${up ? ' up' : ''}" style="--i:${i}"><div><b>${i + 1}</b><span>${PICS[q] ? PICS[q].svg : ''}</span></div></div>`).join('')}</div>`; };
