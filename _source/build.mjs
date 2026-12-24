// Builds the games and stamps every page with a version made from the files themselves,
// so a changed file always gets a new address and open pages can tell when they're out of date.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const here = (p) => new URL(p, import.meta.url), PAGES = ['../play/host.html', '../play/index.html', '../play/memories.html'];
const plain = (t) => t.replace(/\?v=\w+/g, '?v=0');
const h = createHash('sha256');
readdirSync(here('./play/')).sort().forEach((f) => h.update(readFileSync(here(`./play/${f}`))));
['../play/content.js', '../play/config.js', '../play/theme.css', './package.json'].forEach((f) => h.update(readFileSync(here(f))));
PAGES.forEach((f) => h.update(plain(readFileSync(here(f), 'utf8'))));
const v = h.digest('hex').slice(0, 10);
for (const n of ['host', 'phone', 'memories']) await build({ entryPoints: [here(`./play/${n}.js`).pathname], outfile: here(`../play/js/${n}.js`).pathname, bundle: true, minify: true, format: 'iife', target: 'es2019', define: { BUILD: JSON.stringify(v) } });
PAGES.forEach((f) => writeFileSync(here(f), readFileSync(here(f), 'utf8').replace(/\?v=\w+/g, `?v=${v}`)));
writeFileSync(here('../play/version.json'), JSON.stringify({ v }) + '\n');
console.log('Done. Games version', v);
