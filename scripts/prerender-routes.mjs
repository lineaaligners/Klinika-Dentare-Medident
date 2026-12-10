// Runs after `vite build` and prerender-blog, before prerender-home.
// /tourism and /academy are React views. Until now Vercel answered them with the
// homepage shell (vercel.json rewrite → /), so their HTML carried the homepage's
// title, description, canonical, og:url, hreflang and schema, and Google folded
// /academy into the homepage ("Alternative page with proper canonical tag").
//
// This script renders the real React pages to static HTML (react-dom/server) and
// writes dist/tourism/index.html, dist/academy/index.html and one page per academy
// course (dist/academy/<id>/index.html), each with its own head. Vercel serves these
// files before it applies the rewrites, so the rewrites stay as a safe fallback.
// React still loads on top and takes over, exactly as on the blog pages.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const SITE = 'https://medident-ks.com';
const root = process.cwd();
const dist = path.join(root, 'dist');
const tmp = path.join(root, 'scripts', '.ssr-routes.tmp.mjs');

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };

// framer-motion renders each animated element in its *initial* state on the server
// (opacity:0 plus a transform). Without JavaScript that text would stay invisible,
// so drop those two declarations wherever an element starts hidden.
const visible = (html) => html.replace(/ style="([^"]*)"/g, (m, css) => {
  const decl = css.split(';').map(d => d.trim()).filter(Boolean);
  if (!decl.some(d => /^opacity:\s*0(\.0+)?$/.test(d))) return m;
  const kept = decl.filter(d => !/^opacity:/.test(d) && !/^transform:/.test(d));
  return kept.length ? ` style="${kept.join(';')}"` : '';
});

// Homepage-only JSON-LD blocks that must not be repeated on other pages.
const HOME_ONLY_LD = /\s*<script type="application\/ld\+json">(?:(?!<\/script>)[\s\S])*?"@type":\s*"(?:BreadcrumbList|Blog|EducationalOrganization)"[\s\S]*?<\/script>/g;

async function main() {
  const shellPath = path.join(dist, 'index.html');
  if (!fs.existsSync(shellPath)) { console.warn('[prerender-routes] dist/index.html missing, skipped'); return; }
  const shell = fs.readFileSync(shellPath, 'utf8');
  if (shell.includes('id="md-prerender"')) throw new Error('run before prerender-home (shell already holds the homepage markup)');

  const { build } = await import('esbuild');
  await build({
    entryPoints: [path.join(root, 'scripts', 'ssr-routes.tsx')],
    bundle: true, platform: 'node', format: 'esm', outfile: tmp, packages: 'external',
    jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.png': 'empty', '.jpg': 'empty', '.webp': 'empty', '.svg': 'empty' },
  });
  let mod;
  try { mod = await import(pathToFileURL(tmp).href); } finally { fs.rmSync(tmp, { force: true }); }
  const { renderTourism, renderAcademy, COURSES } = mod;

  const page = ({ url, title, desc, image = `${SITE}/photos/clinic-hero.jpg`, ld, body }) => {
    let h = shell;
    const setMeta = (re, tag) => { h = re.test(h) ? h.replace(re, tag) : h.replace('</head>', `    ${tag}\n  </head>`); };
    h = h.replace(/<html lang="[^"]*"/, '<html lang="sq"');
    h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    h = h.replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, '');
    h = h.replace(/\s*<!-- Hreflang:[^>]*-->/, '');
    h = h.replace('</head>', `    <link rel="alternate" hreflang="sq" href="${url}" />\n    <link rel="alternate" hreflang="x-default" href="${url}" />\n  </head>`);
    setMeta(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}" />`);
    setMeta(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
    setMeta(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="website" />`);
    setMeta(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
    setMeta(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`);
    setMeta(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(desc)}" />`);
    setMeta(/<meta property="og:image" [^>]*>/, `<meta property="og:image" content="${image}" />`);
    setMeta(/<meta name="twitter:url"[^>]*>/, `<meta name="twitter:url" content="${url}" />`);
    setMeta(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}" />`);
    setMeta(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(desc)}" />`);
    setMeta(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${image}" />`);
    h = h.replace(/\s*<meta property="og:(image:width|image:height|image:alt|video[^"]*)"[^>]*>/g, '');
    h = h.replace(/\s*<meta name="twitter:image:alt"[^>]*>/g, '');
    h = h.replace(HOME_ONLY_LD, '');
    for (const block of ld) h = h.replace('</head>', `    <script type="application/ld+json">${JSON.stringify(block)}</script>\n  </head>`);
    h = h.replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<script|<\/body>)/, `<div id="root">${body}</div>\n    `);
    return h;
  };

  const crumbs = (items) => ({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  });
  const write = (rel, html) => {
    const dir = path.join(dist, rel);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  };

  // /tourism
  const tourismUrl = `${SITE}/tourism`;
  const tourismTitle = 'Turizëm dental në Pejë, Kosovë – Medident';
  write('tourism', page({
    url: tourismUrl,
    title: tourismTitle,
    desc: 'Trajtim dentar në Pejë për pacientë nga diaspora dhe jashtë: konsultë falas me CBCT 3D, plan me çmim, implant i plotë me kurorë zirkoni 600 €.',
    ld: [
      { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${tourismUrl}#webpage`, url: tourismUrl, name: tourismTitle, inLanguage: 'sq', about: { '@id': `${SITE}/#dentist` }, isPartOf: { '@type': 'WebSite', url: SITE } },
      crumbs([['Medident', `${SITE}/`], ['Turizmi dental', tourismUrl]]),
    ],
    body: visible(renderTourism('sq')),
  }));

  // /academy and its course pages
  const academyUrl = `${SITE}/academy`;
  const academyId = `${academyUrl}#academy`;
  const courseUrl = (c) => `${academyUrl}/${c.id}`;
  const courseDesc = (c) => clip(String(c.description?.sq || '').replace(/\s*Programi i plotë:.*$/, ''), 155);
  const academyOrg = {
    '@context': 'https://schema.org', '@type': 'EducationalOrganization', '@id': academyId, name: 'Medident Academy', url: academyUrl,
    description: 'Kurse praktike klinike për stomatologë të licencuar në Klinikën Dentare Medident, Pejë.',
    parentOrganization: { '@id': `${SITE}/#dentist` },
    address: { '@type': 'PostalAddress', streetAddress: 'Rr. Bajram Kelmendi', addressLocality: 'Pejë', postalCode: '30000', addressCountry: 'XK' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Kurset e Medident Academy',
      itemListElement: COURSES.map(c => ({ '@type': 'Course', name: c.title?.sq, description: courseDesc(c), url: courseUrl(c), provider: { '@id': academyId } })),
    },
  };
  const academyTitle = 'Medident Academy: kurse në implantologji në Pejë';
  write('academy', page({
    url: academyUrl,
    title: academyTitle,
    desc: 'Kurse praktike për stomatologë të licencuar me Dr. Lendita Islami Nallbani në Pejë: implantologji, kirurgji e udhëhequr me guidë, sinus lift dhe graft kockor.',
    ld: [academyOrg, crumbs([['Medident', `${SITE}/`], ['Medident Academy', academyUrl]])],
    body: visible(renderAcademy('sq')),
  }));
  for (const c of COURSES) {
    const url = courseUrl(c);
    const name = c.title?.sq || c.title?.en;
    write(path.join('academy', c.id), page({
      url,
      title: name.replace(/\s*\([^)]*\)\s*$/, '').length > 44 ? name.replace(/\s*\([^)]*\)\s*$/, '') : `${name} – Medident Academy`,
      desc: courseDesc(c),
      ld: [
        { '@context': 'https://schema.org', '@type': 'Course', name, description: courseDesc(c), url, inLanguage: 'sq', provider: { '@type': 'EducationalOrganization', '@id': academyId, name: 'Medident Academy', url: academyUrl } },
        crumbs([['Medident', `${SITE}/`], ['Medident Academy', academyUrl], [name, url]]),
      ],
      body: visible(renderAcademy('sq', c.id)),
    }));
  }
  console.log(`[prerender-routes] wrote /tourism, /academy and ${COURSES.length} course pages`);
}

main().catch(e => { console.error('[prerender-routes] failed:', e.message); process.exit(1); });
