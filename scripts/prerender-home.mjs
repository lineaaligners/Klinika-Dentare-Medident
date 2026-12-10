// Runs after `vite build` and prerender-blog. Puts the homepage markup (components/NewHome.tsx)
// into dist/index.html, so the hero paints from the HTML instead of waiting for the JS bundle
// (lab LCP on mobile was ~8 s, all of it render delay). React's createRoot still replaces #root
// on load with the same markup. Other SPA routes served by index.html (/academy, /tourism, /de,
// /mne, /blog) drop the prerendered homepage before first paint, so they never flash it.
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const distIndex = path.join(root, 'dist', 'index.html');
const src = fs.readFileSync(path.join(root, 'components', 'NewHome.tsx'), 'utf8');
const m = src.match(/const HTML = ("(?:[^"\\]|\\.)*");/s);
if (!m) { console.error('[prerender-home] HTML constant not found, skipped'); process.exit(0); }
const html = new Function('return ' + m[1])();

let page = fs.readFileSync(distIndex, 'utf8');
if (page.includes('id="md-prerender"')) { console.log('[prerender-home] already done'); process.exit(0); }
const open = '<div id="root">';
const i = page.indexOf(open);
if (i < 0) { console.error('[prerender-home] #root not found, skipped'); process.exit(0); }

const pre = '<div id="md-prerender" class="relative min-h-screen bg-white"><div class="mdl">' + html + '</div></div>';
const guard = '<script>(function(){var p=location.pathname.replace(/\\/+$/,"");if(p!==""&&p!=="/index.html"){var e=document.getElementById("md-prerender");e&&e.parentNode.removeChild(e);}})();</script>';
page = page.slice(0, i + open.length) + pre + guard + page.slice(i + open.length);
fs.writeFileSync(distIndex, page);
console.log('[prerender-home] wrote homepage markup into dist/index.html (' + Math.round(html.length / 1024) + ' KB)');
