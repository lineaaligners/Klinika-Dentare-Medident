/* Medident lead tracking (v2) — see docs/analytics-events.md
 * Events: whatsapp_click, phone_click, email_click, contact_form_submit, regional_page_view, treatment_inquiry.
 * Each event goes to: dataLayer (GTM-ready), GA4 (only when GA4_ID below is set) and Vercel Analytics custom events.
 * Every event carries segmentation params: market_country / market_city (the market the PAGE targets),
 * page_lang, landing_page, utm_source / utm_medium / utm_campaign (first touch in this session),
 * treatment_interest. Visitor country/city come from GA4 / Vercel geo, not from this script.
 * Ads attribution: a landing URL with ?src=g (Google Ads) or ?src=m (Meta) appends " (G)" / " (M)"
 * to every prefilled WhatsApp message on the page, so staff see the channel in the chat itself.
 * To switch GA4 on: create the GA4 property, paste its Measurement ID below (e.g. 'G-AB12CD34EF'), deploy.
 * Do not add a second gtag snippet anywhere else: this file loads gtag only once and only if it is absent.
 */
(function () {
  var GA4_ID = '';
  var w = window, d = document, loc = w.location;
  w.dataLayer = w.dataLayer || [];
  w.va = w.va || function () { (w.vaq = w.vaq || []).push(arguments); };
  function gtagShim() { w.dataLayer.push(arguments); }
  if (GA4_ID && typeof w.gtag !== 'function' && !d.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    d.head.appendChild(s);
    w.gtag = gtagShim;
    w.gtag('js', new Date());
    w.gtag('config', GA4_ID);
  }

  /* ---- session: first-touch landing page and campaign ---- */
  function ss(k, v) { try { if (v === undefined) return w.sessionStorage.getItem(k); w.sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var qs = new URLSearchParams(loc.search);
  var src = (qs.get('src') || qs.get('utm_source') || '').toLowerCase();
  if (!ss('md_landing')) {
    ss('md_landing', loc.pathname);
    ss('md_src', src || (d.referrer && d.referrer.indexOf(loc.hostname) === -1 ? (d.referrer.split('/')[2] || '') : '(direct)'));
    ss('md_medium', (qs.get('utm_medium') || (src === 'g' ? 'cpc' : src === 'm' ? 'paid_social' : '')).toLowerCase());
    ss('md_campaign', qs.get('utm_campaign') || '');
  }
  if (!src) src = (ss('md_src') === 'g' || ss('md_src') === 'm') ? ss('md_src') : '';
  var tag = src === 'g' || src === 'google' ? ' (G)' : src === 'm' || src === 'meta' || src === 'facebook' || src === 'instagram' ? ' (M)' : '';

  /* ---- market the page targets (from its URL) ---- */
  var MARKETS = [
    [/novi-pazar/, 'RS', 'Novi Pazar'], [/tutin/, 'RS', 'Tutin'], [/sjenica/, 'RS', 'Sjenica'], [/sandzak/, 'RS', 'Sandžak'], [/vodic-za-pacijente|dentalni-turizam-kosovo/, 'REGION', ''],
    [/rozaje|rozhaje/, 'ME', 'Rožaje'], [/berane/, 'ME', 'Berane'], [/bijelo-polje/, 'ME', 'Bijelo Polje'],
    [/plav-gusinje|plav-gucia/, 'ME', 'Plav/Gusinje'], [/pljevlja/, 'ME', 'Pljevlja'], [/podgorica/, 'ME', 'Podgorica'],
    [/niksic/, 'ME', 'Nikšić'], [/bar-ulcinj|ulqin/, 'ME', 'Bar/Ulcinj'], [/nga-tuz/, 'ME', 'Tuzi'],
    [/sarajevo/, 'BA', 'Sarajevo'], [/mostar/, 'BA', 'Mostar'], [/tuzla/, 'BA', 'Tuzla'], [/zenica/, 'BA', 'Zenica'], [/-bih/, 'BA', ''],
    [/hrvatska/, 'HR', ''],
    [/crna-gora|krunice-cijena|fasete-cijena|rehabilitacija-osmijeha|dentalna-protetika/, 'ME', ''],
    [/zubni-implanti-cena|fiksna-proteza|krunice-cena|fasete-cena/, 'RS', '']
  ];
  var path = loc.pathname.toLowerCase(), market = ['', ''];
  for (var i = 0; i < MARKETS.length; i++) if (MARKETS[i][0].test(path)) { market = [MARKETS[i][1], MARKETS[i][2]]; break; }

  /* ---- treatment interest from a prefilled message or the page URL ---- */
  var TREAT = [
    [/all[- ]?on|fiksn|feste z|fixed teeth|protez/i, 'all_on_x'], [/implant/i, 'implant'],
    [/krunic|kuror|crown|krone|zirkon|cirkon/i, 'crown'], [/faset|veneer|folij|ljuskic/i, 'veneer'],
    [/protetik/i, 'prosthetics'], [/osmijeh|smile|buzeqesh|buzëqesh/i, 'smile_makeover'],
    [/aligner|linea/i, 'aligner'], [/graft|sinus/i, 'bone_graft'], [/nxjerr|vađenj|extraction|weisheit|pjekuri/i, 'extraction'],
    [/mbushj|plomb|filling|füllung/i, 'filling'], [/urgjent|emergency|notfall|hitn/i, 'emergency']
  ];
  function treatmentFrom(text) {
    for (var i = 0; i < TREAT.length; i++) if (TREAT[i][0].test(text || '')) return TREAT[i][1];
    return '';
  }
  var pageTreatment = treatmentFrom(path.replace(/[-_/]/g, ' '));

  function msgOf(href) {
    try { return decodeURIComponent((href.split('text=')[1] || '').replace(/\+/g, ' ')); } catch (e) { return ''; }
  }
  function townFrom(text) {
    var m = (text || '').match(/(?:ja sam iz|jam nga|jam prej|ich komme aus|i am from|i'm from)\s+([^.,(]+)/i);
    return m ? m[1].trim() : '';
  }

  function send(name, params) {
    params.page_path = loc.pathname;
    params.page_lang = d.documentElement.getAttribute('lang') || '';
    params.market_country = market[0];
    params.market_city = params.market_city || market[1];
    params.landing_page = ss('md_landing') || loc.pathname;
    params.utm_source = ss('md_src') || '';
    params.utm_medium = ss('md_medium') || '';
    params.utm_campaign = ss('md_campaign') || '';
    if (!params.treatment_interest) params.treatment_interest = pageTreatment;
    if (src) params.source = src;
    try { w.dataLayer.push(Object.assign({ event: name }, params)); } catch (e) {}
    try { if (typeof w.gtag === 'function') w.gtag('event', name, params); } catch (e) {}
    /* Vercel custom events: keep to 2 properties so they are accepted on every plan */
    try { if (typeof w.va === 'function') w.va('event', { name: name, data: { city: params.market_city || params.town || params.market_country || '-', treatment: params.treatment_interest || '-' } }); } catch (e) {}
  }

  if (market[0]) send('regional_page_view', {});

  function tagLinks() {
    if (!tag) return;
    var links = d.querySelectorAll('a[href*="wa.me/"][href*="text="]');
    for (var i = 0; i < links.length; i++) {
      var h = links[i].getAttribute('href');
      if (h.indexOf(encodeURIComponent(tag)) === -1) links[i].setAttribute('href', h + encodeURIComponent(tag));
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', tagLinks); else tagLinks();

  function lead(kind, params) {
    send(kind, params);
    if (params.treatment_interest) send('treatment_inquiry', { channel: kind.replace('_click', '').replace('_submit', ''), treatment_interest: params.treatment_interest, market_city: params.market_city });
  }

  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me\/|api\.whatsapp\.com/.test(h)) {
      if (tag && h.indexOf('text=') > -1 && h.indexOf(encodeURIComponent(tag)) === -1) a.setAttribute('href', h + encodeURIComponent(tag));
      var msg = msgOf(h), town = townFrom(msg);
      lead('whatsapp_click', { link_url: h.split('?')[0], town: town, market_city: town || market[1], treatment_interest: treatmentFrom(msg) || pageTreatment });
    } else if (/^tel:/.test(h)) {
      lead('phone_click', { phone: h.slice(4) });
    } else if (/^mailto:/.test(h)) {
      lead('email_click', {});
    }
  }, true);

  d.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.tagName !== 'FORM') return;
    var txt = '';
    try { var els = f.querySelectorAll('select, textarea, input[type=radio]:checked'); for (var i = 0; i < els.length; i++) txt += ' ' + (els[i].value || ''); } catch (er) {}
    lead('contact_form_submit', { form_class: f.className || '', treatment_interest: treatmentFrom(txt) || pageTreatment });
  }, true);
})();
