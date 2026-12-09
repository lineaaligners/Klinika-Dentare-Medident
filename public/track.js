/* Medident lead tracking — WhatsApp, phone, e-mail and form clicks.
 * Sends each event to: dataLayer (GTM-ready), GA4 (only when GA4_ID below is set) and Vercel Analytics.
 * Ads attribution: a landing URL with ?src=g (Google Ads) or ?src=m (Meta) appends " (G)" / " (M)"
 * to every prefilled WhatsApp message on the page, so staff see the channel in the chat itself.
 * To switch GA4 on: create the GA4 property, paste its Measurement ID below (e.g. 'G-AB12CD34EF'), deploy.
 */
(function () {
  var GA4_ID = '';
  var w = window, d = document;
  w.dataLayer = w.dataLayer || [];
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

  var qs = new URLSearchParams(location.search);
  var src = (qs.get('src') || qs.get('utm_source') || '').toLowerCase();
  var tag = src === 'g' || src === 'google' ? ' (G)' : src === 'm' || src === 'meta' || src === 'facebook' || src === 'instagram' ? ' (M)' : '';

  function townFrom(href) {
    try {
      var t = decodeURIComponent((href.split('text=')[1] || '').replace(/\+/g, ' '));
      var m = t.match(/(?:ja sam iz|jam nga|jam prej|ich komme aus|i am from|i'm from)\s+([^.,(]+)/i);
      return m ? m[1].trim() : '';
    } catch (e) { return ''; }
  }

  function send(name, params) {
    params.page_path = location.pathname;
    params.page_lang = d.documentElement.getAttribute('lang') || '';
    if (src) params.source = src;
    try { w.dataLayer.push(Object.assign({ event: name }, params)); } catch (e) {}
    try { if (typeof w.gtag === 'function') w.gtag('event', name, params); } catch (e) {}
    try { if (typeof w.va === 'function') w.va('event', { name: name, data: params }); } catch (e) {}
  }

  function tagLinks() {
    if (!tag) return;
    var links = d.querySelectorAll('a[href*="wa.me/"][href*="text="]');
    for (var i = 0; i < links.length; i++) {
      var h = links[i].getAttribute('href');
      if (h.indexOf(encodeURIComponent(tag)) === -1) links[i].setAttribute('href', h + encodeURIComponent(tag));
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', tagLinks); else tagLinks();

  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me\/|api\.whatsapp\.com/.test(h)) {
      if (tag && h.indexOf('text=') > -1 && h.indexOf(encodeURIComponent(tag)) === -1) a.setAttribute('href', h + encodeURIComponent(tag));
      send('whatsapp_click', { link_url: h.split('?')[0], town: townFrom(h) });
    } else if (/^tel:/.test(h)) {
      send('phone_click', { phone: h.slice(4) });
    } else if (/^mailto:/.test(h)) {
      send('email_click', {});
    }
  }, true);

  d.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.tagName === 'FORM') send('contact_form_submit', { form_class: f.className || '' });
  }, true);
})();
