# Phase 3 change log (10 December 2026)

Branch `phase3`, merged into `main`. Rollback point: tag `backup-before-phase3` = commit `9ac99d6` (local tag; the Phase 2 production deployment `dpl_4am1RXnQDJ9WLR6Mfgu4CJoZw9Si` can be promoted back in Vercel).

## Owner decisions applied

| Decision | What changed |
| --- | --- |
| Complete implant tooth = 600 € (implant + abutment 450 € + zirconia crown 150 €) | 620 € and 700 € for that package replaced on 105 files (pages, schema `price`, 8 calculators `imp:600`, llms.txt). Crown on implant 170 € → 150 € to match the breakdown. Bosnian KM and Swedish kr equivalents recalculated. |
| International WhatsApp = +383 49 772 307 | Branch `whatsapp-772307` inspected (291 wa.me swaps, labels, FAQ text; no tel: or schema phone changes) and merged as `8d569cc`. 0 links to wa.me/38349272803 remain. `tel:+383 49 272 803` kept as the clinic phone (87 links), same as Google Business Profile. |

Prices left on purpose: Croatian veneer range "350–620 €" (foreign comparison), foreign 700 € comparison figures, and the unsourced Montenegro/Serbia/BiH estimate ranges in the calculator on `kalkulator-cijena-zubar-kosovo-crna-gora.html` (flagged for the owner, not changed).

## WhatsApp messages

- 62 regional prefilled messages rewritten; 162 empty links on 115 pages given a message in the page's language with town and treatment, e.g. "Pozdrav, dolazim iz Novog Pazara i zanimaju me zubni implantati i drugi tretmani u Medidentu. Želim besplatan plan."
- 6 Albanian articles in `public/artikuj/` given Albanian messages.
- Header "Book consultation" pill (`theme.js`) copies the page's own prefilled link.
- `?src=g` / `?src=m` still adds " (G)" / " (M)" to the message (tested).
- 12 links stay without text by design: course pages, `/plan`, `/plani-3d`, `/404`, `/pergjigje`.

## Tracking (`track.js` v3)

- Events: `whatsapp_click`, `phone_click`, `email_click`, `contact_form_submit`, `regional_page_view`, `treatment_interest`, `appointment_inquiry`, each with town, treatment, source, landing page, language, `conversion_status`. No names, phone numbers, message text or health details are sent.
- GA4 loads only when `GA4_ID` is set (still empty: no ID was invented) and only after the visitor accepts the consent bar (sq, bs, sr, de, it, sv, en). Consent stored in `localStorage` `md_consent`. Ads storage denied, IP anonymised.
- Events also go to Vercel Web Analytics (`va('event')`) when it is enabled.
- New page `/privatesia.html` (privacy and analytics notice, sq/bs/en).

## Technical SEO

- Audit script run on all 147 sitemap URLs: titles, descriptions, canonicals, H1, Open Graph, image sizes, broken internal links, hreflang reciprocity, robots, JSON-LD phone and hours. Only `/404`, `/pergjigje`, `/plan` lack canonical/description (all noindex).
- Fixed: hreflang sq→"/" on `dental-tourism.html`; x-default on `dentista-kosovo-trieste.html`; missing og tags on 2 pages; width/height on 67 images (+ `height:auto` on 37 inline styles, aspect ratio checked); schema telephone normalised to "+383 49 272 803" (129 blocks); `MedicalOrganization #medorg` → `#dentist` in `index.html`; `founder` → Dr. Lendita's Person; Person `@id` on 37 blocks.
- `llms-full.txt`: German specialty corrected to "Fachärztin für Oralchirurgie", Saturday hours 09:00–17:00, "hotel accommodation" → airport pickup and help with accommodation in some cases.

## Image metadata (Search Console email of 10 Dec)

- 26 ImageObjects on `klinika-jone.html` and `clinic-photos.html` now have `license`, `acquireLicensePage`, `creditText`, `copyrightNotice`, `copyrightHolder`; `contentUrl` points to the WebP actually shown.
- New page `/foto-licenca.html` (photo copyright and use, sq/bs/en), linked from both pages.

## Performance

- Homepage HTML pre-rendered into `dist/index.html` (`scripts/prerender-home.mjs`), removed by a guard script on any other route.
- Blog, Academy and Tourism views lazy-loaded: main JS 589 KB → 487 KB (153 KB gzip).
- 20 photos converted to WebP (2,772 KB → 1,534 KB), 71 `img src` switched.
- Hero poster preloaded as WebP; web fonts no longer block rendering.
- Lighthouse mobile (lab, local, compressed, DevTools throttling): 66 → 78, LCP 4.0 s → 2.6 s, CLS 0. Simulated throttling: LCP 5.7 s → 5.1 s. Field data (CrUX) not available here.

## Not changed (needs the owner)

- Saturday hours: Google Business Profile says 09:00–18:00, the website 09:00–17:00.
- GA4 Measurement ID, Vercel Web Analytics enablement, Search Console submission, Google Business Profile edits, any PR sending.

## Found during the release checks (pre-existing errors, fixed)

- Homepage FAQ schema gave the phone as "+383 49 772 803"; corrected to "+383 49 272 803".
- 9 regional pages (Bar/Ulcinj, Berane, Bijelo Polje, Nikšić, Novi Pazar, Podgorica, Sjenica, Tutin, Crna Gora hub) had a broken FAQ answer "od 600 €.300 €." / ".200 €." left over from an earlier removal of local price comparisons; now "od 600 €." (18 places, schema and visible text).
- German comparison page: savings for 4 implants 7.620 € → 7.600 € (10.000 − 2.400).
