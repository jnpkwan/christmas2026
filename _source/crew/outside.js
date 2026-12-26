// Links opened from Viber, Messenger, Instagram and the like land in a browser inside that app, where the camera, Google
// sign-in and saved names can fail. This hands the page to the phone's real browser: by itself once, then with a big button.
// No app has to allow it, so there are always written steps, a link to copy, and a way to carry on right here.
import { esc, duo } from './common.js';

const KEY = 'crewgame-outside';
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
// en = the host's page, which is in English.
export function goOutside(en) {
  const w = whereAmI(navigator.userAgent, navigator.maxTouchPoints, !!navigator.standalone); if (!w.inApp) return;
  const mem = (v) => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
  if (mem() === 'stay') return;
  const to = outsideURL(location.href, w.android), name = w.android ? 'Chrome' : 'Safari', link = location.href.split(/[?#]/)[0] + (/[?&]newgame\b/.test(location.search) ? '?newgame' : '');
  const say = en ? { h: `Open this in ${name}`, go: `Open in ${name}`, how: `Nothing happened? Tap ••• on this screen and choose “Open in browser”. Or copy the link and paste it in ${name}.`, copy: 'Copy link', done: 'Copied!', stay: 'Stay here' }
    : { h: duo(`Ablihi sa ${name}`, `Buksan sa ${name}`), go: `Ablihi sa ${name}`, how: duo(`Walay nahitabo? I-tap ang ••• diri, dayon pilia ang “Open in browser”. O kopyaha ang link ug i-paste sa ${name}.`, `Walang nangyari? I-tap ang ••• dito, tapos piliin ang “Open in browser”. O kopyahin ang link at i-paste sa ${name}.`), copy: 'Kopyaha ang link', done: 'Nakopya na!', stay: 'Diri lang ko' };
  const box = document.createElement('div'); box.className = 'outside';
  box.innerHTML = `<div><h1>${say.h}</h1><a href="${esc(to)}">${say.go}</a><p>${say.how}</p><button type="button" data-o="copy">${say.copy}</button><button type="button" data-o="stay" class="stay">${say.stay}</button></div>`;
  const css = document.createElement('style');
  css.textContent = `.outside{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99;overflow-y:auto;display:flex;background:#5C1520;color:#FFF8EC;font-size:18px;line-height:1.35;text-align:center;padding:24px 20px}
.outside>div{margin:auto;width:100%;max-width:420px}.outside h1{font-size:34px;line-height:1.1;margin:0 0 24px}.outside .sub{display:block;font-size:.72em;margin-top:.35em;color:#F6CB77}
.outside a,.outside button{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;padding:10px 20px;border:0;border-radius:29px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}
.outside a{background:#FFF8EC;color:#5C1520;font-size:22px}.outside p{margin:22px 0}.outside button{background:rgba(255,248,236,.14);color:#FFF8EC}.outside .stay{background:none;font-weight:500;text-decoration:underline;margin-top:6px}`;
  document.head.appendChild(css); document.body.appendChild(box);
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-o]'); if (!b) return;
    if (b.dataset.o === 'stay') { mem('stay'); box.remove(); return; }
    b.textContent = (await copy(link)) ? say.done : link;
  });
  // Facebook's apps on an iPhone refuse this, so there it waits for a tap instead of showing an error.
  if (!mem() && !(w.ios && w.meta)) { mem('tried'); setTimeout(() => { location.href = to; }, 400); }
}
