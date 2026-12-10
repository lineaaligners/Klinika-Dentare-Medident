// Applies public/theme.js's layout changes to the built static pages at build time,
// so the browser paints the final layout first and nothing moves when theme.js runs
// (desktop CLS on the static landing pages was 0.28, caused by the hero re-layout).
// theme.js stays in place: it skips every part that is already present and still
// wires up the menu button. A page whose markup does not match the expected
// template is left untouched and theme.js handles it at runtime, as before.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const theme = readFileSync('public/theme.js', 'utf8');
const WA = (theme.match(/WA='([^']+)'/) || [])[1];
const T_ALL = Function('return ' + theme.match(/var T=(\{[\s\S]*?\})\[lang\]\|\|null;/)[1])();
const T_DEF = Function('return ' + theme.match(/T=T\|\|(\[[^\]]*\]);/)[1])();
const STATS = theme.match(/st\.innerHTML='(.*?)';/)[1]; // '<div><b>13.000+</b><span>'+T[2]+'</span></div>…'
const statsHtml = T => STATS.replace(/'\+T\[(\d)\]\+'/g, (_, i) => T[+i]);
const FOOT_CONTACT = theme.match(/c\.innerHTML='(.*?)';/)[1];
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

// Tokenise tags; return elements as {tag, start, openEnd, end, cls, depth}.
function elements(s, from = 0, to = s.length) {
  const out = [], stack = [];
  const re = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*?)(\/?)>/g;
  re.lastIndex = from;
  let m;
  while ((m = re.exec(s)) && m.index < to) {
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) { out.push({ tag: m[1].toLowerCase(), start: m.index, openEnd: m.index + m[0].indexOf('>') + 1, end: m.index + m[0].length, cls: (m[0].match(/class="([^"]*)"/) || [])[1] || '', depth: stack.length, parent: stack[stack.length - 1] }); continue; }
    const tag = m[3].toLowerCase();
    if (m[2]) { // closing
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { stack[i].end = m.index + m[0].length; stack.length = i; break; }
      continue;
    }
    const el = { tag, start: m.index, openEnd: m.index + m[0].length, end: null, cls: (m[4].match(/class="([^"]*)"/) || [])[1] || '', depth: stack.length, parent: stack[stack.length - 1] };
    out.push(el);
    if (VOID.has(tag) || m[5]) el.end = el.openEnd; else stack.push(el);
  }
  return out;
}
const hasClass = (el, c) => el.cls.split(/\s+/).includes(c);
const within = (el, p) => el.start >= p.openEnd && el.end <= p.end - 1;

function transform(s, lang) {
  const T = T_ALL[lang] || T_DEF;
  const els = elements(s);
  const edits = []; // [pos, deleteLen, insert]
  const body = els.find(e => e.tag === 'body');
  const header = els.find(e => e.tag === 'header');
  if (!body || !header || els.some(e => e.end === null && e.tag !== 'html' && e.tag !== 'body' && e.tag !== 'head')) return null;
  const top = els.find(e => hasClass(e, 'top') && within(e, header));
  const hero = els.find(e => hasClass(e, 'hero') && within(e, header));
  if (!top || !hero || top.tag !== 'div' || hero.tag !== 'div' || s.includes('class="mdhl"') || s.includes('class="mdpill"')) return null;

  // body class
  const bodyOpen = s.slice(body.start, body.openEnd);
  edits.push(bodyOpen.includes('class="')
    ? [body.start, bodyOpen.length, bodyOpen.replace('class="', 'class="md26 ')]
    : [body.start, bodyOpen.length, bodyOpen.replace('<body', '<body class="md26"')]);

  // header pill (+ menu button when there is a nav)
  const pre = s.match(/<a\b[^>]*href="([^"]*wa\.me\/[^"]*text=[^"]*)"/);
  const pill = `<a class="mdpill" href="${pre ? pre[1] : WA}" target="_blank" rel="noopener">${T[0]} →</a>`;
  const hasNav = els.some(e => e.tag === 'nav' && within(e, top));
  edits.push([top.end - '</div>'.length, 0, (hasNav ? '<button class="mdburger" aria-label="Menu"><i></i><i></i><i></i></button>' : '') + pill]);

  // hero: k + h1 left, the rest right, then the stats bar
  const kids = els.filter(e => e.parent === hero);
  const k = kids.find(e => hasClass(e, 'k')), h1 = kids.find(e => e.tag === 'h1');
  if (els.some(e => (hasClass(e, 'k') || e.tag === 'h1') && within(e, hero) && e.parent !== hero)) return null;
  const take = e => s.slice(e.start, e.end);
  const left = (k ? take(k) : '') + (h1 ? take(h1) : '');
  const right = kids.filter(e => e !== k && e !== h1).map(take).join('');
  const inner = s.slice(hero.openEnd, hero.end - '</div>'.length);
  const rest = kids.reduce((t, e) => t.replace(take(e), ''), inner); // whitespace/text left in hero
  edits.push([hero.openEnd, inner.length, rest + `<div class="mdhl">${left}</div><div class="mdhr">${right}<div class="mdstats">${statsHtml(T)}</div></div>`]);

  // numbered cards in main .g
  const main = els.find(e => e.tag === 'main');
  if (main) for (const g of els.filter(e => hasClass(e, 'g') && within(e, main))) {
    els.filter(e => e.parent === g && hasClass(e, 'cd')).forEach((c, i) => {
      if (!s.slice(c.openEnd, c.end).includes('class="mdn"')) edits.push([c.openEnd, 0, `<em class="mdn">${i < 9 ? '0' : ''}${i + 1}</em>`]);
    });
  }

  // footer directly under body
  const footer = els.find(e => e.tag === 'footer' && e.parent === body);
  if (footer && !hasClass(footer, 'mdf')) {
    const fo = s.slice(footer.start, footer.openEnd);
    edits.push([footer.start, fo.length, (fo.includes('class="') ? fo.replace('class="', 'class="mdf ') : fo.replace('<footer', '<footer class="mdf"')) + `<div class="mdcontact">${FOOT_CONTACT}</div>`]);
    edits.push([footer.end - '</footer>'.length, 0, '<div class="mdbig">medident</div>']);
  }

  edits.sort((a, b) => b[0] - a[0]);
  let out = s;
  for (const [pos, del, ins] of edits) out = out.slice(0, pos) + ins + out.slice(pos + del);
  return out;
}

let done = 0, skipped = [];
const dirs = [DIST, join(DIST, 'artikuj')].filter(existsSync);
for (const dir of dirs) for (const f of readdirSync(dir)) {
  if (!f.endsWith('.html')) continue;
  const p = join(dir, f), s = readFileSync(p, 'utf8');
  if (!/<script[^>]*src="\/theme\.js"/.test(s)) continue;
  const lang = ((s.match(/<html[^>]*lang="([^"]+)"/) || [])[1] || 'sq').slice(0, 2);
  const out = transform(s, lang);
  if (out) { writeFileSync(p, out); done++; } else skipped.push(f);
}
console.log(`[prerender-theme] ${done} pages laid out at build time` + (skipped.length ? `; left to theme.js: ${skipped.join(', ')}` : ''));
