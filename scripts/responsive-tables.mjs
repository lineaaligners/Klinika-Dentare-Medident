// Runs last in the build. Wraps every <table> on the static pages in a labelled
// scroll region, so a table wider than the phone scrolls inside its own box and
// the page itself never scrolls sideways (18 pages did at 360 px; mobile is 88% of
// search impressions). On screens wider than 760 px the wrapper sets no overflow,
// so desktop rendering is unchanged.
//
// On phones, value cells (td.p) may wrap: they were white-space:nowrap, which is what
// pushed the two-column fact tables past the screen edge.
//
// Region pattern: role="region" + aria-label (the table caption, or the heading
// just above the table) + tabindex="0", so keyboard users can focus the box and
// scroll it with the arrow keys.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const CSS = '<style id="md-tblwrap">.tblwrap{max-width:100%}@media (max-width:760px){.tblwrap{overflow-x:auto;-webkit-overflow-scrolling:touch}.tblwrap td.p{white-space:normal}}.tblwrap:focus-visible{outline:2px solid #2563eb;outline-offset:3px;border-radius:12px}</style>';
const FALLBACK = { sq: 'Tabela', en: 'Table', de: 'Tabelle', it: 'Tabella', sv: 'Tabell', bs: 'Tabela', sr: 'Tabela', hr: 'Tablica' };
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function wrap(s, lang) {
  if (!s.includes('<table') || s.includes('class="tblwrap"')) return null;
  let out = '', last = 0, n = 0;
  const re = /<table\b[^>]*>[\s\S]*?<\/table>/g;
  let m;
  while ((m = re.exec(s))) {
    const before = s.slice(0, m.index);
    const cap = m[0].match(/<caption[^>]*>([\s\S]*?)<\/caption>/);
    const heads = [...before.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/g)];
    const label = (cap && text(cap[1])) || (heads.length && text(heads[heads.length - 1][1])) || FALLBACK[lang] || FALLBACK.en;
    out += s.slice(last, m.index) + `<div class="tblwrap" role="region" aria-label="${attr(label.slice(0, 120))}" tabindex="0">${m[0]}</div>`;
    last = m.index + m[0].length; n++;
  }
  out += s.slice(last);
  return { html: out.replace('</head>', `${CSS}</head>`), n };
}

let pages = 0, tables = 0;
for (const dir of [DIST, join(DIST, 'artikuj')].filter(existsSync)) for (const f of readdirSync(dir)) {
  if (!f.endsWith('.html')) continue;
  const p = join(dir, f), s = readFileSync(p, 'utf8');
  const lang = ((s.match(/<html[^>]*lang="([^"]+)"/) || [])[1] || 'sq').slice(0, 2);
  const r = wrap(s, lang);
  if (r) { writeFileSync(p, r.html); pages++; tables += r.n; }
}
console.log(`[responsive-tables] wrapped ${tables} tables on ${pages} pages`);
