// Builds the crew game (crew/), on its own, so the family game in play/ never changes with it.
// It stamps every page with a version made from the files themselves,
// so a changed file always gets a new address and open pages can tell when they're out of date.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const here = (p) => new URL(p, import.meta.url), PAGES = ['../crew/host.html', '../crew/index.html'];
const plain = (t) => t.replace(/\?v=\w+/g, '?v=0');
const h = createHash('sha256');
readdirSync(here('./crew/')).sort().forEach((f) => h.update(readFileSync(here(`./crew/${f}`))));
['../crew/content.js', '../crew/config.js', '../crew/theme.css', './package.json'].forEach((f) => h.update(readFileSync(here(f))));
PAGES.forEach((f) => h.update(plain(readFileSync(here(f), 'utf8'))));
const v = h.digest('hex').slice(0, 10);
for (const n of ['host', 'phone']) await build({ entryPoints: [here(`./crew/${n}.js`).pathname], outfile: here(`../crew/js/${n}.js`).pathname, bundle: true, minify: true, format: 'iife', target: 'es2019', define: { BUILD: JSON.stringify(v) } });
PAGES.forEach((f) => writeFileSync(here(f), readFileSync(here(f), 'utf8').replace(/\?v=\w+/g, `?v=${v}`)));
writeFileSync(here('../crew/version.json'), JSON.stringify({ v }) + '\n');
console.log('Done. Crew game version', v);
