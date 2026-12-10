# Phase 4 change log (10 December 2026)

Branch `phase4`, based on production commit `d8ad334`. **Not pushed and not deployed** (owner approval required).
Rollback point: local tag `backup-before-phase4` = `d8ad334`; production stays on deployment `dpl_HuEinD8Lx8LkXr77nvg5QNs3hWDn` until a push to `main`.

| Commit | Change |
| --- | --- |
| `e95a838` | Business facts aligned with owner decisions; `data/business-facts.json` + `scripts/check-facts.mjs` (runs first in `npm run build`) |
| `a7bb2b8` | `/vleresim.html` – multilingual Google review page (noindex) |
| `4dfb9a5` | Broken doctype repaired on 3 pages; FAQ schema only where the questions are visible |
| `63ee44e` | Desktop layout shift fixed: `scripts/prerender-theme.mjs` |
| `403eb3a` | 50 broken WhatsApp forms fixed |

## Business facts (owner decisions of 10 Dec)

- Saturday 09:00–18:00 everywhere (Google Business Profile, read 10 Dec): about 40 places incl. 12 schema blocks, footers, FAQs, llms.txt, the internal reply tool.
- Dr. Lendita Islami Nallbani: 30 years of professional experience (15 places). Clinic stats now read "27 years in Pejë" (since 1999), so they cannot be read as her experience.
- Implants: 4,000+ kept (owner confirmed; the "3,945" in the Phase 3 report was a count-up animation frame).
- ISO 9001: every claim removed (14 places, one FAQ entry deleted).
- Hotel Dukagjini: no longer a "partner"; shown as an independent hotel about 500 m from the clinic, booked directly. "Breakfast included" removed. "Boutique Stay Karagaq" corrected to Hotel Camp Karagaq (independent).
- Airport transfer: "free", "VIP", "included", "executive class" removed (about 30 places, 6 languages); now "in some cases, on request". German page: airport–Peja 45 min corrected to about 1 h 15 min.
- Other unsupported copy removed: "internationally certified specialists with extensive research experience".

## Bugs found and fixed

- **WhatsApp forms (50 pages):** the `onsubmit` attribute contained unescaped quotes, so submitting reloaded the page with the patient's name and country in the URL and never opened WhatsApp (broken since commit 945da5b). Quotes escaped; forms now open WhatsApp, fire `contact_form_submit`, and append the (G)/(M) campaign tag via `window.mdTag` set in track.js.
- **Doctype (3 pages):** FAQ `<details>` had been inserted inside `<!doctype html>`, putting emergency-dentist-kosovo, dentist-urgjent-peje and english-speaking-dentist-kosovo in quirks mode. Doctype restored, the questions moved into the visible FAQ.
- **FAQ schema:** homepage FAQPage removed (its questions are not on the rendered homepage); Trieste page questions made visible; one about.html question dropped from the schema. All 123 FAQPage blocks now match visible questions.
- **Desktop CLS:** theme.js re-laid the header after first paint (Lighthouse desktop CLS up to 0.28; 12 of 30 test loads above 0.1). `scripts/prerender-theme.mjs` now writes the same header, hero, stats and footer markup at build time; final DOM verified identical on 139 pages; measured CLS 0.000 on 60 loads.

## Added

- `data/business-facts.json`, `scripts/check-facts.mjs`, `scripts/prerender-theme.mjs`
- `public/vleresim.html` (review page, `review_click` event), printable A6 QR card (delivered separately)
- Dashboard sheet tabs: Reviews, AI visibility, Competitors

## Not changed

- GA4 ID (none provided), Vercel Web Analytics switch, Google Business Profile, Search Console, any outreach.
