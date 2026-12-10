// Fails the build when a page contradicts data/business-facts.json.
// Run: node scripts/check-facts.mjs   (also runs first in `npm run build`)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const facts = JSON.parse(readFileSync('data/business-facts.json', 'utf8'));
const ROOTS = ['public', 'components', 'index.html', 'constants.tsx', 'App.tsx'];
const EXT = new Set(['.html', '.txt', '.js', '.json', '.tsx', '.ts', '.xml']);
const SKIP = [/node_modules/, /public\/plan\.html$/, /components\/portal\//];

function walk(p, out) {
  const st = statSync(p);
  if (st.isDirectory()) { for (const f of readdirSync(p)) walk(join(p, f), out); }
  else if (EXT.has(extname(p)) && !SKIP.some(r => r.test(p))) out.push(p);
  return out;
}
const files = ROOTS.flatMap(r => { try { return walk(r, []); } catch { return []; } });

const sat = facts.openingHours.saturday.split('–')[1];
const years = facts.drLendita.professionalExperienceYears;
const RULES = [
  ['old WhatsApp number in a wa.me link', /wa\.me\/\+?38349272803/],
  ['wrong phone 772 803', /\+?383 49 772 803/],
  ['implant package at 620 €', /(?<![\d.,–-])620\s*(€|EUR|\\u20ac)|€\s*620\b|imp:\s*620\b|"price": "620"/],
  ['crown on implant at 170 €', /(?<![\d.,–-])170\s*(€|EUR|\\u20ac)|€\s*170\b|"price": "170"/],
  [`Saturday must close at ${sat}`, new RegExp(`(e shtunë|Sat|Sa|Saturday|Samstag|lör|sub) 09:00–(?!${sat})\\d\\d:\\d\\d|"Saturday"\\]?, "opens": "09:00", "closes": "(?!${sat})`)],
  [`Dr. Lendita has ${years} years`, /\b2[57]\+? (years of (clinical )?experience|vite përvojë|Jahre (klinische )?Erfahrung|godina iskustva)|[Aa]fter 2[57] years in oral surgery|Pas 2[57] vitesh në kirurgji/],
  ['ISO certification claim', /ISO[- ]?9001|ISO-certifi|certifikuar ISO/],
  ['partner hotel claim', /(partner\w*[^.<"']{0,40}Dukagjini|Dukagjini[^.<"']{0,40}partner)|[Pp]artner accommodation|Partnerhotel/],
  ['free airport transfer for everyone', /(free|falas|gratis|gratuit\w*|besplatan|kostenlos\w*|inklusive|VIP)\s*(airport )?(transfer|pickup|pick-up|prevoz|PRN)|pick (you|patients) up (for free|free of charge)|transfer\w* dall'aeroporto è gratuito/i],
];

let bad = 0;
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  for (const [name, re] of RULES) {
    const m = s.match(re);
    if (m) {
      bad++;
      const i = m.index ?? 0;
      console.error(`✗ ${f}: ${name}\n    …${s.slice(Math.max(0, i - 60), i + 60).replace(/\s+/g, ' ')}…`);
    }
  }
}
if (bad) { console.error(`\ncheck-facts: ${bad} contradiction(s) with data/business-facts.json`); process.exit(1); }
console.log(`check-facts: ${files.length} files agree with data/business-facts.json`);
