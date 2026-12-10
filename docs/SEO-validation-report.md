# SEO validation report: branch seo-dec-2026 (10 December 2026)

**Where the tests ran**
- A local production build served the way Vercel serves it: a file wins over a rewrite, vercel.json redirects and rewrites are applied, and unknown paths return 404.
- Headless Chromium (Playwright).
- Requests to other hosts (Google Fonts, YouTube, Google) were blocked. Fonts therefore fall back locally, which changes text widths by a few pixels compared with the live site.

**Vercel Preview: not run.** It needs a push, which is not authorised yet. Repeat the phone checks on the Preview once it exists.

## Build

| Check | Result |
|---|---|
| `npm run build` (whole chain) | Passes |
| `npx tsc --noEmit` | Passes |
| check-facts | "202 files agree with data/business-facts.json" |
| medical-review | 0 approved (nothing published), 11 awaiting review, 12 older reviewer claims to confirm. The guard works: a test "Rishikuar nga" without approval failed the build, and so did a future review date. |
| check-sitemap | 158 URLs valid: each exists, is self-canonical and indexable. No indexable page is missing from the sitemap. |
| Sitemap XML | Parses as valid XML (Python ElementTree); both video entries kept |

## Every page: 152 static pages plus 11 prerendered routes, at 390×844 (mobile) and 1350×900 (desktop)

Each page was checked for:
- HTTP 200;
- exactly one visible H1;
- no horizontal overflow;
- no JavaScript errors;
- standards mode.

**Result:** 0 issues on mobile and 0 on desktop.

## Horizontal overflow at 360, 375, 390 and 430 px

All 163 HTML files were measured as `scrollWidth` against the viewport, after load.
- **Result: 0 pages overflow at any of the four widths.** Before this branch, 19 pages overflowed because of tables.
- A blog-post overflow (366 px at 360) was found and fixed during testing. It was caused by the timeline's slide-in animation.

Desktop with tables: on all 103 pages that have tables, page height and every table's width and height are identical before and after the change.

## /tourism, /academy, courses, /de, /mne, /blog

| URL | Status | Title | Canonical | Notes |
|---|---|---|---|---|
| /tourism | 200 | Turizëm dental në Pejë, Kosovë – Medident | self | 574 words visible without JS |
| /academy | 200 | Medident Academy: kurse në implantologji në Pejë | self | 567 words without JS |
| /academy/c1, /academy/c2 | 200 | course title | self | still work (were required not to break) |
| /academy/portal | 200 | homepage shell | homepage | unchanged |
| /de, /mne | 200 | homepage shell, then the React page | homepage | unchanged; reported in the fixes document |
| /blog, /blog/b1 | 200 | own title | self | blog breadcrumb fixed |
| /crna-gora | 308 | – | – | redirect unchanged |
| unknown URL | 404 | – | – | unchanged |

- **Without JavaScript:** /tourism, /academy and /academy/c1 each show their own content and one H1, with no hidden text (no element left at opacity 0).
- **With JavaScript:** the React page renders the same; a screenshot comparison matched.
- **In the browser:** /, /academy, /academy/c1, /tourism, /de, /mne, /blog and /blog/b1 each show one H1 and no JS errors.

## Structured data, canonical, hreflang, links

| Check | Result |
|---|---|
| JSON-LD blocks | 452 on the 152 static pages, 0 invalid |
| FAQPage | 121 pages; every FAQ question in the schema is also visible on the page |
| Canonical | exactly one per page. Missing only on 404.html, pergjigje.html and plan.html, which are noindex utility pages (same as production) |
| hreflang | 155 target URLs, all resolve |
| Internal links and images (href, src, srcset, canonical) | 217 unique targets on 163 pages, **0 broken** |
| WhatsApp links | 436, all to +383 49 772 307 |

## Forms and campaign attribution

| Check | Result |
|---|---|
| WhatsApp forms with `?src=g` | 50 of 50 open WhatsApp with name and country and end with "(G)" |
| Same with `?src=m` | 50 of 50 end with "(M)" |
| Events | `contact_form_submit` fires; no name or country reaches dataLayer |
| Tracking on /zubar-kosovo-novi-pazar.html?src=g | regional_page_view, whatsapp_click, treatment_interest and appointment_inquiry fire with market_city "Novi Pazar" and source "g" |
| GA4 | not loaded (no ID set), as intended |

## Visual comparison with production

Production is commit 961b8a2. It was built locally and compared with this branch, first screen at 390 and 1350 px.

| Page | Changed area | Expected? |
|---|---|---|
| /, /kurora-zirkoni.html, /implante-dentare.html, /zubar-kosovo-novi-pazar.html, /zubar-kosovo-sarajevo.html, /blog, /tourism, /academy | 0–0.8% (animation timing) | Yes, nothing changed above the fold |
| /sherbimet.html | 12–19% | Yes: new H1 ("…, Pejë") and the intro paragraph |
| /cmimet.html | 4–6% | Yes: the new "Sa kushton një implant i plotë?" answer |

The full-page check of /sherbimet.html found the card-title colour bug. It existed on production, was made worse by the new grouping, and is now fixed on all 45 card pages: 6 invisible titles on production, 0 on the branch.

## Media

The 6 new clinic photos:
- load locally;
- use the 640 px WebP on phones;
- sit below the first screen at 360 px and at 1366×768;
- have width/height, alt text and lazy loading.

## Known and expected in the local test

- `/_vercel/insights/script.js` returns 404 locally because there is no Vercel edge. On production (medident-ks.com) it returns 200.
- Google Fonts, YouTube and Google requests were blocked on purpose.

## Not done (needs owner approval)

- Push and Vercel Preview
- Merge and production deploy
- Search Console sitemap resubmission and indexing requests
- Any Google Business Profile change
- Publishing any medical review, reference or reviewer name
