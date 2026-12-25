// The screen that greets everyone while they arrive. Only the projector knows about it: phones can join underneath.
// Built to sit there for hours. Nothing is created after it opens except the next line of text, the moving parts are
// a handful of layers the graphics chip slides around, and everything drifts slowly so no image burns into the TV.
import { G, esc } from './common.js';

const W = G.welcome;
// Bulbs hang in swags along the top.
const bulbs = () => Array.from({ length: 27 }, (_, i) => { const x = i / 26, sag = Math.abs(Math.sin(x * Math.PI * 3)); return `<i style="left:${(x * 104 - 2).toFixed(2)}%;top:${(1.5 + sag * 9).toFixed(2)}vh;--d:${(-(i * 1.7) % 5).toFixed(1)}s" class="b${i % 4}"></i>`; }).join('');
const wire = () => { let d = ''; for (let i = 0; i <= 90; i++) { const x = i / 90; d += `${i ? 'L' : 'M'}${(x * 1997 - 38).toFixed(0)} ${(16 + Math.abs(Math.sin(x * Math.PI * 3)) * 97).toFixed(0)}`; } return d; };
const pine = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-150 34-92H20L52-44H30L70 12H10V34H-10V12H-70L-30-44H-52L-20-92H-34Z"/>`;
// The restaurant, open late, with a striped awning and a parol by the door.
const resto = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-190-250H190V120H-190ZM-206-272H206V-246H-206ZM120-330H156V-272H120Z"/></g>`;
const restoLit = (x, y, s) => { let a = ''; for (let i = 0; i < 10; i++) a += `<path d="M${-200 + i * 40}-150h40v34a20 20 0 0 1-40 0z" fill="${i % 2 ? '#FFF3E2' : '#C8203A'}"/>`; return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-160" y="-106" width="130" height="84" rx="4"/><rect x="60" y="-106" width="100" height="84" rx="4"/><rect x="-14" y="-106" width="58" height="126" rx="4"/><rect x="-120" y="-232" width="240" height="62" rx="8" fill="#2B0A11" stroke="#FFC96B" stroke-width="5"/><text x="0" y="-187" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="37" letter-spacing="1">${esc(G.place.sign)}</text>${a}</g>`; };
const house = (x, w, y) => `<path d="M${x - 22} ${y - 66}L${x + w * .5} ${y - 122}L${x + w + 22} ${y - 66}V${y - 56}H${x + w}V${y + 220}H${x}V${y - 56}H${x - 22}Z"/>`;
const lit = (x, w, y) => `<rect x="${x + w * .14}" y="${y - 40}" width="${w * .3}" height="34" rx="2"/><rect x="${x + w * .56}" y="${y - 40}" width="${w * .3}" height="34" rx="2"/>`;
const H = [[210, 150, 868], [410, 120, 884], [570, 170, 878], [1080, 140, 892], [1255, 180, 880]];

const scene = () => `<div class="sky"></div><div class="moon"></div>
  <div class="fly"><span><u>🛷</u><b>🎅</b><u>🦌</u><u>🦌</u><u>🦌</u></span></div>
  <svg class="far" viewBox="0 -45 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-100 860 330 660 520 730 900 520 1010 528 1370 720 1560 660 2020 820V1200H-100Z" fill="#6B1C2A"/><path d="M900 520 1010 528 1090 571 1040 590 1000 566 958 604 905 572 850 598 790 581Z" fill="#B8685F" opacity=".55"/></svg>
  <svg class="mid" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-100 850Q300 760 760 850T1500 840T2020 800V1200H-100Z" fill="#451019"/><g fill="#2B0A11">${resto(1668, 892, .74)}${H.map((h) => house(...h)).join('')}${[[60, 880, 1.05], [150, 900, .72], [790, 900, .9], [870, 905, .62], [980, 905, .75], [1370, 1, 0], [1850, 896, 1], [1470, 902, .7]].map((q) => pine(...q)).join('')}</g><g fill="#FFC96B" class="glow">${restoLit(1668, 892, .74)}${H.map((h) => lit(...h)).join('')}</g></svg>
  <svg class="near" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-100 930Q260 860 700 940T1480 930T2020 900V1200H-100Z" fill="#D9BFA8"/><path d="M-100 985Q420 915 960 990T2020 960V1200H-100Z" fill="#FFF3E2"/></svg>
  <svg class="wire" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true"><path d="${wire()}" fill="none" stroke="#1A0509" stroke-width="3"/></svg><div class="bulbs">${bulbs()}</div>`;

export function makeWelcome(leave) {
  const el = document.createElement('section'); el.id = 'welcome'; el.hidden = true; document.body.appendChild(el);
  let timer = 0, n = 0, idle = 0;
  const say = () => { const p = el.querySelector('.line'); if (p) p.innerHTML = `<span style="--t:${W.seconds}s">${esc(W.lines[n++ % W.lines.length])}</span>`; };
  const stir = () => { el.classList.add('awake'); clearTimeout(idle); idle = setTimeout(() => el.classList.remove('awake'), 3000); };
  el.addEventListener('mousemove', stir);
  return {
    get on() { return !el.hidden; },
    show(yes) {
      if (yes === !el.hidden) return; document.body.classList.toggle('greeting', yes); el.hidden = !yes; clearInterval(timer);
      if (!yes) { el.innerHTML = ''; return; }
      el.innerHTML = `<div class="scene">${scene()}</div><div class="hello"><div><h1>${esc(W.title)}</h1><h2>${esc(W.hello)}</h2><p class="line"></p></div></div><button type="button">Open the lobby ›</button>`;
      el.querySelector('button').onclick = leave; n = 0; say(); timer = setInterval(say, W.seconds * 1000);
    }
  };
}
