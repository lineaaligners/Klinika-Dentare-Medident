# SEO recovery and optimisation: December 2026

Branch: `seo-dec-2026`, from `main` at `961b8a2` (the production deployment of 10 December 2026).
**Not pushed, not merged, not deployed.** A Vercel Preview needs a push, which has not been authorised. All validation ran on a local build served the way Vercel serves it: a file wins over a rewrite, and vercel.json rules are applied.

Related documents:
- `docs/medical-content-review-register.md`: medical claims, verified references, approval workflow
- `docs/city-pages-quality-audit.md`: the six city pages and the unindexed-page evaluation list
- `docs/sitemap-indexing-plan.md`: sitemap changes and owner steps after deploy
- `docs/SEO-validation-report.md`: every test and its result

---

## 1. /tourism and /academy served the homepage

**Problem.** vercel.json rewrites /tourism, /academy and /academy/:id to `/`. Crawlers got the homepage HTML with the homepage title and canonical; the real page appeared only after JavaScript ran.
- Search Console showed /academy as "Alternative page with proper canonical tag". Both the user-declared and the Google-selected canonical were the homepage.
- /tourism was "Discovered – not indexed".

**Files**
- `scripts/ssr-routes.tsx` (new)
- `scripts/prerender-routes.mjs` (new)
- `package.json` (build chain)
- `App.tsx`: page title per language; course pages keep their own title
- `index.html`: EducationalOrganization `@id`/`url` now /academy

**Solution.** At build time the real React components (TourismPage, AcademyPage) are rendered to static HTML with react-dom/server and written to:
- `dist/tourism/index.html`
- `dist/academy/index.html`
- `dist/academy/c1…c4/index.html`

Each page has its own title, description, self canonical, og/twitter tags, `lang="sq"`, hreflang and structured data:
- WebPage and BreadcrumbList for /tourism
- EducationalOrganization with its course catalogue for /academy
- Course for each course page

Vercel serves a file before applying a rewrite, so these files answer the URLs directly; React then renders the same page as before. The build fails if the render fails.

**Content comparison, as the brief required.** No redirects were made.
- /tourism is the Albanian diaspora page. /dental-tourism.html is the English page for foreign patients. Different language and audience, so both stay.
- /academy is the course catalogue. /kurs-implantologji.html is one course's landing page, and /academy/regjistrim already rewrites to it. /academy/c1 and /academy/c2 still work.

**Tests and results**
- With JavaScript off and on:
  - each URL shows its own title and canonical and one visible H1;
  - 3,600–4,800 characters of visible text;
  - no console errors and no overflow at 360 px.
- Screenshots of the static render and the React render match.
- **Owner action after deploy:** Search Console → URL Inspection → Test live URL for /tourism and /academy, then Request indexing (see the sitemap plan).

### /de and /mne (reported separately, not changed)
Same cause: both rewrite to `/` and return the homepage HTML and canonical. They have **no internal links** and are not in the sitemap. Their static equivalents are /zahnarzt-peja.html (German) and /zubni-implantati-kosovo-crna-gora.html (Montenegrin), which are linked and indexable.

Options for the owner:
- (a) Leave as they are. Harmless: Google treats them as copies of the homepage.
- (b) Prerender them the same way as /tourism.
- (c) Redirect them to the static equivalents after comparing content. This removes a URL, so it needs approval.

Recommendation: (a) for now.

## 2. Tables overflowing on mobile

**Problem.** At phone widths, 19 pages scrolled sideways in the local test (the audit counted 18). In every case a `<table>` was the cause. Value cells had `white-space:nowrap`, and some tables have three columns.

**Files**
- `scripts/responsive-tables.mjs` (new, runs on the built files only)
- `package.json`

**Solution.** Every table (153 tables on 103 pages) is wrapped in `<div class="tblwrap" role="region" aria-label="…" tabindex="0">`.
- The label comes from the caption or the nearest heading.
- On screens of 760 px or less the wrapper scrolls horizontally, and value cells may wrap.
- A focus outline shows the region is keyboard-scrollable with the arrow keys.
- Text size and prices are untouched. Source HTML files are untouched.

**Results**
- 0 pages overflow at 360, 375, 390 and 430 px.
- On desktop, page heights and table sizes are identical on all 103 table pages.

## 3–6. Medical content, reviewer workflow, references, photos

**Problem**
- Treatment pages carry durations and lifespans ("dekada", "10–15 vjet") without evidence.
- No reviewer, no references, almost no clinic photos.
- Twelve older pages already claim Dr. Lendita reviewed them, with no record of it.

**Files**
- `data/medical-review.json` (new)
- `scripts/medical-review.mjs` (new; runs in the build)
- `docs/medical-content-review-register.md` (new)
- 6 treatment pages and `public/photos/*-640.webp` (photos)

**Solution**
- An approval register. Nothing is shown until Dr. Lendita approves a page with a real date. Then the build adds:
  - the byline: Shkruar nga … · Rishikuar nga … · Rishikimi i fundit;
  - the reference list;
  - `MedicalWebPage` schema with `reviewedBy`/`lastReviewed`.
- The build also fails if any page claims a reviewer without approval. The twelve older claims are listed for her to confirm or remove.
- 12 references were checked in PubMed and on official sites and mapped to the 11 pages, with plain-language summaries and caveats.
- No claims on the pages were changed. Proposed rewordings are in the register.

**Photos**
- Six pages now show an authentic clinic photo that was already published on the site:
  - implants: 3D plan render;
  - zirconia crowns: aesthetic close-up by Dr. Faton;
  - All-on-4: Dr. Lendita operating;
  - All-on-4 (EN): surgical guide;
  - sinus lift: oral surgery;
  - "is it safe": guided-surgery kit.
- Each has explicit width/height, WebP with a 640 px version, descriptive alt text, `loading="lazy"` and `decoding="async"`.
- Each is placed after the first section, below the fold at 360 px and at 1366×768. No hero image was lazy-loaded.
- Two photos show part of a patient. Consent for reuse is listed for confirmation in the register.

**Owner action**
- Dr. Lendita reviews the register.
- The owner confirms the two photo consents and the twelve older reviewer claims.

### Photo requests (photos that do not exist yet)

Only real Medident photos, with written consent from anyone who can be identified. No before/after images without a consent record. Remove metadata (EXIF/GPS) before upload.

| For page(s) | Photo needed |
|---|---|
| All city pages, /dental-tourism.html | Clinic entrance with the sign, street view of Rr. Bajram Kelmendi |
| /implante-dentare.html, /dental-implants-kosovo.html | The CBCT unit (Sirona Orthophos SL) in the room; an implant on its packaging showing the brand (MegaGen BlueDiamond / Hiossen) |
| /kurora-zirkoni.html | Primescan scan on screen; the milling unit or a zirconia crown on the model |
| /faseta.html, /veneers-kosovo.html | Shade selection or veneer try-in, no full face unless consented |
| /dhembi-i-pjekurise.html | An anonymised CBCT slice of an impacted wisdom tooth (no name, date or ID on screen) |
| /graft-kockor-sinus-lift.html | Anonymised CBCT planning screenshot of a sinus case |
| /cmimet.html | Reception desk or the written treatment plan (blank template, no patient data) |
| /sherbimet.html | Treatment room overview; team at work |

## 7. City pages

See `docs/city-pages-quality-audit.md`.

Six priority pages (Novi Pazar, Tutin, Podgorica, Berane, Sarajevo, Tuzla) now have:
- a plain "no branch in [city]: all treatment is in Peja" statement and FAQ;
- the registration-of-stay rule in force since 15 March 2026;
- for Bosnia: visa-free entry since 1 January 2025;
- verified bus notes.

A broken price fragment ("600 €.500–2.500 KM") was fixed on Sarajevo, Tuzla, Mostar and Zenica. No pages were created, deleted, merged or redirected. The 13 unindexed pages have an evaluation list for mid-January 2027.

## 8. /sherbimet.html, /cmimet.html, /kurora-zirkoni.html

**/sherbimet.html** (44 impressions, 0 clicks, position 13.8)
- New title: "Shërbimet dentare në Pejë: nga mbushja te implanti | Medident". og:title is updated too.
- H1 now includes Pejë.
- A short intro says who does what: Dr. Lendita for surgery and implants, Dr. Faton for crowns and veneers.
- Services are grouped under three headings: implants and surgery; crowns, veneers and alignment; general dentistry.
- Added links to children's dentistry, the clinic photos, before/after cases and the FAQ.
- Content grew from 323 to 439 words. Prices are unchanged.

**/cmimet.html**
- A 57-word direct answer at the top: "Sa kushton një implant i plotë?". It says 600 € = 450 € implant with abutment + 150 € zirconia crown, the consultation is free, and extraction or graft are charged separately.
- Links to the implant and zirconia pages. No price was changed.

**/kurora-zirkoni.html**
- "Lexoni edhe" block linking the implant page, the zirconia lifespan article, veneers, Dr. Faton, cases and prices.
- Clinic photo added. URL unchanged.
- Clinical text waits for review (see the register).

**Card titles invisible on blue cards (found during the visual check, fixed).** The theme colours every third service card (`.cd:nth-child(3n+1)`) blue, but a linked title inside it kept the blue link colour, so the title vanished. On production this hid 6 card titles on 2 pages. One line in `public/theme.css` (`.cd:nth-child(3n+1) a{color:#fff!important}`) fixes it on all 45 pages that use cards. Now 0 titles are invisible.

**Price inconsistencies found (not changed, owner decides)**
- /cmimet.html, example "Implant pas nxjerrjes, me graft": "20–100 € + 200 € + 450 € + 150 € = 830 €".
  - The price list says graft is 100 €, but the example uses 200 €.
  - With 200 €, the sum is 820–900 €, not 830 €.
- CBCT 3D is 40 € in `data/business-facts.json`. However:
  - the homepage description says "Konsultë falas me CBCT 3D";
  - the price list says "Konsulta + plani 3D: e përfshirë".
  - Please confirm whether CBCT is included in the free consultation. I avoided the phrase in the new /tourism description.
- Blog post b3 (Dr. Lendita's own text, July 2025) says "25 vite". It was left as written. The /blog description now says "që nga viti 1999".

## 9. Sitemap and blog

See `docs/sitemap-indexing-plan.md`.
- 158 URLs, adding /blog, 4 posts, /tourism, /academy and 4 courses.
- lastmod comes from the git history.
- A new build check (`scripts/check-sitemap.mjs`) fails on any listed URL that is missing, not self-canonical or noindex.
- Blog pages no longer carry the homepage breadcrumb and academy schema.
- The React blog timeline no longer makes posts scroll sideways at 360 px: `components/BlogExtras.tsx`, `overflow-x-clip` on the timeline wrapper.
- Nothing was submitted to Search Console.

## 10. Google Business Profile and analytics

**Google Business Profile:** not touched.

**Vercel Web Analytics, checked 10 December 2026 16:43 UTC.** Every page loads `/_vercel/insights/script.js`, so the script itself shows whether Analytics is on.
- **klinika-dentare-medident (medident-ks.com):** the script answers 200 on production, so Web Analytics is on. Nothing to do.
- **klinika-dentare-medident-xifm (no custom domain):** the script answers 404, so Web Analytics is off. If this second project should be measured too, open it in the Vercel dashboard → **Analytics** tab → **Enable**. No code change or redeploy is needed. If it is only a spare copy of the site, it can stay off.

In the local test the script 404s because there is no Vercel edge. That is expected and is the only failed request in the tests.

**GA4:** no Measurement ID exists, and none was invented. When the owner creates the property, paste the `G-…` ID into `GA4_ID` at the top of `public/track.js` (instructions in `docs/analytics-events.md`). The consent bar then appears automatically.

## 11. Facts

`data/business-facts.json` is unchanged. `scripts/check-facts.mjs` passes on every build ("202 files agree").
- 30 years of experience; 4,000+ implants; €600 complete implant tooth.
- Mon–Sat 09:00–18:00; no ISO 9001.
- Hotel Dukagjini not presented as a partner; airport transfer "in some cases, on request".

All of the above were checked by the build and not altered.

## Commits on the branch

| Commit | Content |
|---|---|
| efc1eeb | /tourism, /academy and 4 course pages prerendered |
| e398142 | Mobile tables |
| 581d824 | Medical review workflow, register, photos |
| 9ea036e | City pages, price-text fix, city audit |
| 589c50f | Landing pages, sitemap, blog schema, blog overflow |
| (last) | Card-title colour fix, validation report and this document |

## What the owner approves next

1. Push the branch so Vercel builds a Preview. Check the Preview on a phone.
2. Merge to main to deploy to production. The rollback target is the current production deployment.
3. After deploy, follow `docs/sitemap-indexing-plan.md`.
