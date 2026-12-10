# Phase 2 change log (10 Dec 2026)

Backup: git tag `backup-before-phase2` (commit 156e13a). Restore with `git checkout backup-before-phase2 -- <path>`.

## Prices
- "700 € package" (implant + abutment + crown, check-ups included) replaced by 620 € (450 implant with abutment + 170 crown on implant) in dental-tourism, dentist-kosovo-christmas-holidays, dentist-per-festat-dhjetor, dentista-kosovo-trieste, tandlakare-kosovo-jul, zahnarzt-kosovo-weihnachten, zubar-kosovo-praznici and the homepage (components/NewHome.tsx). The "check-ups included" wording tied to it was removed.
- Cost calculators (8 files): bone graft was computed as 200 € while the label said 100 €; now 100 € (price list: graft 100 €).

## New pages
- sr-ME (ijekavian): all-on-4-cijena-crna-gora, cirkonijumske-krunice-cijena, zubne-fasete-cijena, dentalna-protetika-crna-gora, rehabilitacija-osmijeha.
- bs: vodic-za-pacijente (patient guide for Sandžak and Montenegro).
- hreflang sr-ME added to the All-on-4, zirconia-crown, veneer and Hollywood-smile clusters (14 pages).
- Montenegrin town pages link to the Montenegrin treatment pages; Serbian Sandžak pages link to the guide.
- sitemap.xml, llms.txt, llms-full.txt and harta-e-faqes.html updated.

## Montenegro page consolidation
- /crna-gora.html → 301 to /zubni-implantati-kosovo-crna-gora.html (vercel.json, also /crna-gora).
- SEO impact: Search Console shows 0 impressions and 0 clicks for /crna-gora.html in the last 90 days (to 6 Dec 2026); it duplicated the hub's topic in Bosnian. 23 pages relinked to the hub; the file is kept in docs/archive/.
- /mne (React view) canonicalises to / and is not linked or in the sitemap: no action.

## Homepage
- 3 hidden H1s removed from the initial DOM: Blog, Academy and Tourism views mount on first visit (App.tsx). Homepage now has 1 H1.
- /mne view had no document title (showed "undefined"); /de title "bis zu 70% günstiger" replaced with "Implantat ab 450 €".
- Hero video: 10.1 MB file replaced by hero-720.mp4 (0.28 MB, phones) and hero-1280.mp4 (0.7 MB); the 10 MB preload was replaced by a poster-image preload. Lab page weight 11.5 MB → 1.8 MB (Lighthouse mobile, local build).

## Tracking
- public/track.js v2: regional_page_view and treatment_inquiry added; every event carries market_country, market_city, page_lang, landing_page, utm_source / medium / campaign, treatment_interest. GA4_ID still empty. docs/analytics-events.md.

## Other
- dentista-kosovo-trieste: duplicate sitemap entry removed; linked from 3 Italian pages and the sitemap page (was orphaned).

## Not changed (blocked)
- WhatsApp: 140 files use +383 49 272 803, 20 use +383 49 772 307. Neither number could be verified. Replacement prepared on branch `whatsapp-772307`, not merged.
