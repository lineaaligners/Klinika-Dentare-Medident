// Fails the build when dist/sitemap.xml lists a URL that is missing, not self-canonical
// or noindex, or when an entry is malformed. Also lists indexable pages that are not in
// the sitemap (warning only). Run after the prerender scripts: node scripts/check-sitemap.mjs [distDir]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = process.argv[2] || 'dist';
const ORIGIN = 'https://medident-ks.com';
const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const errors = [];

if (!xml.startsWith('<?xml')) errors.push('missing XML declaration');
const opens = (xml.match(/<url>/g) || []).length, closes = (xml.match(/<\/url>/g) || []).length;
if (opens !== closes) errors.push(`<url> open/close mismatch (${opens}/${closes})`);
if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(xml)) errors.push('unescaped & in sitemap');

const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]);
const seen = new Set();
const rewrites = new Map((JSON.parse(readFileSync('vercel.json', 'utf8')).rewrites || [])
  .filter(r => !r.source.includes(':') && r.destination.endsWith('.html')).map(r => [r.source, r.destination]));
const fileFor = loc => {
  let p = loc.slice(ORIGIN.length) || '/';
  if (rewrites.has(p)) p = rewrites.get(p);
  if (p === '/') return join(DIST, 'index.html');
  if (p.endsWith('.html')) return join(DIST, p);
  return join(DIST, p, 'index.html');
};
const canonicalOf = html => (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
const noindex = html => /<meta name="robots" content="[^"]*noindex/i.test(html);

for (const e of entries) {
  const loc = (e.match(/<loc>([^<]+)<\/loc>/) || [])[1];
  const lastmod = (e.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1];
  if (!loc || !loc.startsWith(ORIGIN)) { errors.push(`bad <loc>: ${loc}`); continue; }
  if (seen.has(loc)) errors.push(`duplicate: ${loc}`); seen.add(loc);
  if (!lastmod || !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) errors.push(`${loc}: bad lastmod ${lastmod}`);
  const f = fileFor(loc);
  if (!existsSync(f)) { errors.push(`${loc}: no file ${relative(DIST, f)}`); continue; }
  const html = readFileSync(f, 'utf8');
  const c = canonicalOf(html);
  if (c !== loc) errors.push(`${loc}: canonical is ${c}`);
  if (noindex(html)) errors.push(`${loc}: page is noindex`);
}

// Indexable pages that are not in the sitemap (warning).
const missing = [];
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (!/^(assets|photos|landing|team|_)/.test(n)) walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const html = readFileSync(p, 'utf8');
    const c = canonicalOf(html);
    if (!c || noindex(html)) continue;
    const rel = '/' + relative(DIST, p).split('\\').join('/');
    const self = ORIGIN + (rel === '/index.html' ? '/' : rel.replace(/\/index\.html$/, ''));
    if (c === self && !seen.has(self)) missing.push(self.slice(ORIGIN.length));
  }
})(DIST);

if (errors.length) { console.error('check-sitemap:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log(`check-sitemap: ${entries.length} URLs valid (exist, self-canonical, indexable)` +
  (missing.length ? `; ${missing.length} indexable pages not listed: ${missing.join(', ')}` : ''));
