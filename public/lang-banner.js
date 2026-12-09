/* Suggests the visitor's own-language dental tourism page on the homepage. */
(function () {
  try {
    if (location.pathname !== '/' && location.pathname !== '/index.html') return;
    if (sessionStorage.getItem('mdLangBanner')) return;
  } catch (e) {}
  var langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(function (l) { return String(l).toLowerCase(); });
  if (langs.some(function (l) { return l.indexOf('sq') === 0; })) return; // Albanian speakers: no banner
  var l = langs[0] || '';
  var M = [
    [/^de-ch/, '🇨🇭 Patient aus der Schweiz?', 'Preise in CHF ansehen', '/zahnimplantate-kosovo-schweiz.html'],
    [/^de/, '🇩🇪 Patient aus Deutschland oder Österreich?', 'Preise & Zahnurlaub auf Deutsch', '/zahnimplantate-kosovo-vs-deutschland.html'],
    [/^sv/, '🇸🇪 Patient från Sverige?', 'Se priser på svenska', '/tandimplantat-kosovo-sverige.html'],
    [/^it/, '🇮🇹 Paziente dall’Italia?', 'Vedi i prezzi in italiano', '/impianti-dentali-kosovo.html'],
    [/^hr/, '🇭🇷 Pacijent iz Hrvatske?', 'Pogledajte cijene na hrvatskom', '/zubni-implantati-kosovo-hrvatska.html'],
    [/^(bs|sr)/, '🇧🇦 Pacijent iz BiH?', 'Pogledajte cijene na bosanskom', '/zubni-implantati-kosovo-bih.html'],
    [/^en/, '🌍 Visiting from abroad?', 'See prices vs the UK', '/dental-implants-kosovo-vs-uk.html']
  ];
  var hit = null;
  for (var i = 0; i < M.length; i++) if (M[i][0].test(l)) { hit = M[i]; break; }
  if (!hit) return;
  var d = document.createElement('a');
  d.href = hit[3];
  d.setAttribute('aria-label', hit[1] + ' ' + hit[2]);
  var mob = matchMedia('(max-width:767px)').matches;
  d.style.cssText = 'position:fixed;z-index:95;display:flex;align-items:center;gap:10px;background:rgba(10,20,45,.92);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;text-decoration:none;border-radius:999px;padding:9px 40px 9px 16px;font:500 13px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;transition:opacity .4s,transform .4s;' +
    (mob ? 'left:16px;right:16px;bottom:96px;justify-content:center;transform:translateY(10px)' : 'left:24px;bottom:24px;transform:translateY(10px)');
  d.innerHTML = (mob ? '<span>' + hit[1].split(' ')[0] + '</span>' : '<span>' + hit[1] + '</span>') + '<b style="color:#8fd3ff;font-weight:700;white-space:nowrap">' + hit[2] + ' →</b>' +
    '<button aria-label="Close" style="position:absolute;top:50%;right:8px;transform:translateY(-50%);width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.12);border:0;color:#fff;font-size:15px;line-height:1;cursor:pointer">×</button>';
  d.querySelector('button').onclick = function (e) { e.preventDefault(); e.stopPropagation(); d.remove(); try { sessionStorage.setItem('mdLangBanner', '1'); } catch (x) {} };
  var shown = false;
  function onScroll() {
    if (shown || window.scrollY < window.innerHeight * 0.7) return;
    shown = true; window.removeEventListener('scroll', onScroll);
    document.body.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.style.opacity = '1'; d.style.transform = 'none'; }); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
})();
