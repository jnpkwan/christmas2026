// Links opened from Viber, Messenger, Instagram and the like land in a browser inside that app, where the camera, saved
// pictures and the host's own room can get lost. This hands the page to the phone's real browser: by itself once, then with a big button.
// No app has to allow it, so there are always written steps, a link to copy, and a way to carry on right here.
import { esc } from './common.js';

const KEY = 'gamenight-outside';
export function whereAmI(ua, touch = 0, standalone = false) {
  const android = /Android/.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const meta = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Barcelona/.test(ua), named = meta || /Viber|Line\/|MicroMessenger|Telegram|TikTok|musical_ly|BytedanceWebview|Snapchat/i.test(ua);
  // Real browsers on an iPhone always name themselves; a page inside an app doesn't. Android marks those pages with "wv".
  const bare = (android && /;\s*wv\)/.test(ua)) || (ios && !standalone && !/Version\/|CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|OPX\/|GSA\/|DuckDuckGo|Ddg\/|Brave|YaBrowser|SamsungBrowser/.test(ua));
  return { android, ios, meta, inApp: (android || ios) && (named || bare) };
}
export function outsideURL(href, android) {
  const u = new URL(href); u.hash = '';
  const bare = u.href.replace(/^https?:\/\//, ''), how = u.protocol.slice(0, -1);
  return android ? `intent://${bare}#Intent;scheme=${how};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end` : `x-safari-${how}://${bare}`;
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* the old way below */ }
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* no */ } t.remove(); return ok;
}
// Runs go once the page is staying where it is: right away in a real browser, or after "Stay here" inside an app.
// Nothing starts before that, so a host doesn't open a second room and a player doesn't join twice.
// link = the address to open there; it has to carry the room's code.
export function goOutside(go, link = location.href) {
  const w = whereAmI(navigator.userAgent, navigator.maxTouchPoints, !!navigator.standalone);
  const mem = (v) => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
  if (!w.inApp || window.top !== window || mem() === 'stay') { go(); return; }
  const u = new URL(link); ['v', 'r'].forEach((k) => u.searchParams.delete(k)); // left over from a page refreshing itself
  const to = outsideURL(u.href, w.android), name = w.android ? 'your browser' : 'Safari';
  const box = document.createElement('div'); box.className = 'outside';
  box.innerHTML = `<div><h1>Open this in ${name}</h1><a href="${esc(to)}">Open in ${name}</a><p>Nothing happened? Tap the menu on this screen (••• or the share button) and choose to open it in ${name}. Or copy the link and paste it there.</p><button type="button" data-o="copy">Copy link</button><button type="button" data-o="stay" class="stay">Stay here</button></div>`;
  const css = document.createElement('style');
  css.textContent = `.outside{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99;overflow-y:auto;display:flex;background:#5C1520;color:#FFF8EC;font-size:18px;line-height:1.35;text-align:center;padding:24px 20px}
.outside>div{margin:auto;width:100%;max-width:420px}.outside h1{font-size:34px;line-height:1.1;margin:0 0 24px}
.outside a,.outside button{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;padding:10px 20px;border:0;border-radius:29px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}
.outside a{background:#FFF8EC;color:#5C1520;font-size:22px}.outside p{margin:22px 0}.outside button{background:rgba(255,248,236,.14);color:#FFF8EC}.outside .stay{background:none;font-weight:500;text-decoration:underline;margin-top:6px}`;
  document.head.appendChild(css); document.body.appendChild(box);
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-o]'); if (!b) return;
    if (b.dataset.o === 'stay') { mem('stay'); box.remove(); go(); return; }
    b.textContent = (await copy(u.href)) ? 'Copied!' : u.href;
  });
  // Facebook's apps on an iPhone refuse this, so there it waits for a tap instead of showing an error.
  if (!mem() && !(w.ios && w.meta)) { mem('tried'); setTimeout(() => { location.href = to; }, 400); }
}
