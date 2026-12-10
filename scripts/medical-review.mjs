// Approval-gated medical review: byline, references and reviewedBy schema.
// Reads data/medical-review.json and changes only pages whose entry is "approved"
// with author, approvedBy and a real reviewedOn date. Pending pages are left untouched.
// Also fails the build if any page claims a medical reviewer without an approved
// entry (pages listed under legacyReviewerClaims are reported, not failed).
// Run after vite build and the prerender scripts: node scripts/medical-review.mjs [distDir] [registerFile]
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = process.argv[2] || 'dist';
const REG = process.argv[3] || 'data/medical-review.json';
const reg = JSON.parse(readFileSync(REG, 'utf8'));
const errors = [];
const today = new Date().toISOString().slice(0, 10);

const MONTHS = {
  sq: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const T = {
  sq: { wrote: 'Shkruar nga', rev: 'Rishikuar nga', last: 'Rishikimi i fundit', refs: 'Burime shkencore', note: 'Ky informacion është i përgjithshëm dhe nuk zëvendëson konsultën me dentistin.' },
  en: { wrote: 'Written by', rev: 'Medically reviewed by', last: 'Last reviewed', refs: 'References', note: 'This is general information and does not replace a consultation with a dentist.' },
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (iso, lang) => { const [y, m, d] = iso.split('-').map(Number); return lang === 'sq' ? `${d} ${MONTHS.sq[m - 1]} ${y}` : `${d} ${MONTHS.en[m - 1]} ${y}`; };
const refUrl = r => r.doi ? `https://doi.org/${r.doi}` : r.url;

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out); else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}
const fileFor = path => join(DIST, path.replace(/^\//, ''));
const pathFor = file => '/' + relative(DIST, file).split('\\').join('/');

// 1. Validate the register.
const approved = new Map();
for (const e of reg.pages) {
  if (!['pending', 'approved', 'changes-requested'].includes(e.status)) errors.push(`${e.path}: unknown status "${e.status}"`);
  if (!T[e.lang]) errors.push(`${e.path}: lang must be sq or en`);
  for (const id of e.references || []) if (!reg.references[id]) errors.push(`${e.path}: unknown reference "${id}"`);
  if (e.status !== 'approved') continue;
  if (!e.author || !e.approvedBy) errors.push(`${e.path}: approved entries need author and approvedBy`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.reviewedOn || '') || e.reviewedOn > today) errors.push(`${e.path}: approved entries need a reviewedOn date (YYYY-MM-DD, not in the future)`);
  if (!existsSync(fileFor(e.path))) errors.push(`${e.path}: page not found in ${DIST}`);
  approved.set(e.path, e);
}
if (errors.length) { console.error('medical-review: register errors\n  ' + errors.join('\n  ')); process.exit(1); }

// 2. Inject for approved pages only.
for (const e of approved.values()) {
  const file = fileFor(e.path);
  let s = readFileSync(file, 'utf8');
  if (s.includes('id="md-review"')) continue;
  const t = T[e.lang];
  const refs = (e.references || []).map(id => reg.references[id]);
  const byline = `<p id="md-review" class="note" style="margin:0 0 20px;color:#5b6b7b;font-size:14px">${t.wrote} ${esc(e.author)} · ${t.rev} <a href="${esc(reg.reviewer.url)}">${esc(reg.reviewer.name)}</a> · ${t.last}: <time datetime="${e.reviewedOn}">${fmt(e.reviewedOn, e.lang)}</time></p>`;
  const list = refs.length ? `<section id="md-refs"><h2>${t.refs}</h2><ol style="font-size:14px;line-height:1.5">${refs.map(r => `<li>${esc(r.text)} <a href="${esc(refUrl(r))}" rel="noopener" target="_blank">${r.doi ? 'doi:' + esc(r.doi) : esc(new URL(r.url).hostname)}</a></li>`).join('')}</ol><p class="note" style="font-size:13px;color:#5b6b7b">${t.note}</p></section>` : '';
  const ld = {
    '@context': 'https://schema.org', '@type': 'MedicalWebPage',
    '@id': `https://medident-ks.com${e.path}#medicalwebpage`, url: `https://medident-ks.com${e.path}`, inLanguage: e.lang,
    lastReviewed: e.reviewedOn,
    reviewedBy: { '@type': 'Person', '@id': reg.reviewer.id, name: reg.reviewer.name, url: reg.reviewer.url },
    author: { '@type': 'Person', name: e.author },
    ...(refs.length ? { citation: refs.map(r => ({ '@type': 'CreativeWork', name: r.text, url: refUrl(r) })) } : {}),
  };
  if (!/<main class="w">/.test(s) || !/<\/main>/.test(s)) { console.error(`medical-review: ${e.path} has no <main class="w">`); process.exit(1); }
  s = s.replace('<main class="w">', '<main class="w">' + byline)
       .replace('</main>', list + '</main>')
       .replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script></head>`);
  writeFileSync(file, s);
}

// 3. Guard: no reviewer claim without an approved entry.
const CLAIM = /Rishikuar nga|Medically reviewed by|Reviewed by|Geprüft von|"reviewedBy"|"lastReviewed"/;
const legacy = new Set(reg.legacyReviewerClaims?.paths || []);
const unapproved = [], legacySeen = [];
for (const file of walk(DIST)) {
  const p = pathFor(file);
  if (!CLAIM.test(readFileSync(file, 'utf8'))) continue;
  if (approved.has(p)) continue;
  if (legacy.has(p)) legacySeen.push(p); else unapproved.push(p);
}
if (unapproved.length) {
  console.error('medical-review: reviewer claim without an approved entry in ' + REG + ':\n  ' + unapproved.join('\n  '));
  process.exit(1);
}
const pending = reg.pages.filter(e => e.status !== 'approved').length;
console.log(`medical-review: ${approved.size} approved, ${pending} awaiting review, ${legacySeen.length} older reviewer claims still to confirm`);
