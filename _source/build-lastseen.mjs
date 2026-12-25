// Builds lastseen/index.html, one file with everything inside. No npm install needed: node build-lastseen.mjs
import fs from 'node:fs';
const dir = new URL('./lastseen/', import.meta.url), read = f => fs.readFileSync(new URL(f, dir), 'utf8');
const data = f => 'data:font/woff2;base64,' + fs.readFileSync(new URL('fonts/' + f, dir)).toString('base64');
// Each source file becomes a small function that returns its exports.
const mod = f => {
  const src = read(f), names = [...src.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]);
  return `const {${names.join(',')}}=(()=>{${src.replace(/^export /gm, '')}\nreturn {${names.join(',')}}})();`;
};
const js = ['places.js', 'world.js', 'birds.js', 'scenes.js', 'map.js', 'sound.js'].map(mod).join('\n') + `\n(()=>{${read('game.js').replace(/^import .*$/gm, '')}})();`;
if (js.includes('</script')) throw new Error('The script contains a closing script tag.');
const css = read('style.css').replace('BC700', data('bc700.woff2')).replace('B500', data('b500.woff2')).replace('B700', data('b700.woff2'));
const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#F7C948"/><circle cx="28" cy="34" r="18" fill="#173B45"/><path d="M42 28l18 7-18 7z" fill="#D23B26"/><circle cx="33" cy="30" r="5" fill="#fff"/><circle cx="34" cy="30" r="2.5" fill="#173B45"/></svg>');
const html = read('page.html').replace('FAVICON', () => icon).replace('STYLE', () => css).replace('SCRIPT', () => js);
const out = new URL('../lastseen/', import.meta.url);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(new URL('index.html', out), html);
console.log(`lastseen/index.html ${(html.length / 1024).toFixed(0)} KB`);
