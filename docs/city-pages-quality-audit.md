# City pages: quality audit (December 2026)

Rules followed:
- No city page was deleted, merged, redirected or newly created.
- Every new travel fact was checked against a source on 10 December 2026.
- Facts that could not be verified are listed for the clinic to confirm. They were not added.
- Every page now says plainly that Medident has no branch in that city: all treatment happens in Peja.

## 1. The six priority pages (changed on this branch)

Pages: /zubar-kosovo-novi-pazar.html, /zubar-kosovo-tutin.html, /zubar-kosovo-podgorica.html, /zubar-kosovo-berane.html, /zubar-kosovo-sarajevo.html, /zubar-kosovo-tuzla.html

What was added to each page:

| Change | Where on the page |
|---|---|
| "Medident nema ordinaciju u [grad]: sav tretman radi se u našoj klinici u Peći, na Kosovu." | "Put do Peći" |
| New FAQ "Ima li Medident ordinaciju u [grad]?" (visible and in the FAQPage JSON-LD) | "Česta pitanja" |
| Registration of stay under Kosovo's Law on Foreigners (in force since 15 March 2026): within 3 days of entry, at the border, a police station or online | "Put, granica i dokumenti" |
| Sarajevo and Tuzla: Bosnian citizens have entered Kosovo without a visa since 1 January 2025 (up to 90 days, biometric ID card or passport). This replaces the generic "ID card or passport" line. | "Put, granica i dokumenti" |
| Podgorica: a direct Podgorica–Peja bus line exists; check the timetable | "Put, granica i dokumenti" |
| Sarajevo, Tuzla: no direct bus to Peja, only with a change | "Put, granica i dokumenti" |
| Sarajevo, Tuzla: removed the doubled word "autom" in the travel time | "Put do Peći", FAQ |

Word count of the main content after the change:

| Page | Words |
|---|---|
| Novi Pazar | 1,001 |
| Tutin | 710 |
| Podgorica | 744 |
| Berane | 721 |
| Sarajevo | 679 |
| Tuzla | 658 |

**Text error fixed on four pages.** Sarajevo, Tuzla, Mostar and Zenica showed "košta od 600 €.500–2.500 KM." in both the visible FAQ and the FAQ schema. The broken fragment ".500–2.500 KM" was removed, leaving "od 600 €." The price itself is unchanged.

### Facts checked, with sources

| Fact on the page | Status | Source |
|---|---|---|
| Kula crossing (Rožaje – Peja) open 0–24 | Confirmed | nakordoni.eu border data: "operates 24/7" |
| Green Card not valid in Kosovo; border insurance bought at the crossing | Confirmed | RAC (UK), Swiss National Insurance Bureau (nbi-ngf.ch), Generali CH |
| Kosovo accepts Serbian licence plates (no stickers) since January 2024 | Confirmed | Government of Kosovo, 4 Jan 2024; Kosovo Online, 5 Jan 2024 |
| Registration of stay within 3 days (Law on Foreigners, full application since 15 March 2026) | Confirmed; **new** | Kosovo Online (instructions handed out at crossings); Czech MFA (online registration); Kosovo PM's office, 14 March 2026 |
| BiH citizens visa-free since 1 Jan 2025, up to 90 days, biometric ID | Confirmed; **new** | Government of Kosovo Decision 237 (Dec 2024); EY tax alert, 10 Feb 2025 |
| Sarajevo – Peja about 6–7 h by car | Consistent | Rome2rio: 306 km, about 6 h 24 min |
| Tuzla – Peja about 7–8 h by car | Consistent | Rome2rio: 359 km, about 7 h 46 min |
| Novi Pazar – Peja about 2 h via Rožaje | Plausible | Kula is about 46–48 km (~70 min) from Novi Pazar (nakordoni.eu); Rožaje – Peja is 49 km |
| Podgorica – Peja about 3 h 45 min via Kolašin, Berane, Rožaje | **Sources disagree** | Rome2rio: 153 km, ~3 h; Gjirafa bus: 176 km, ~4 h 30 min. Not changed. Owner: check once in Google Maps. |
| Direct Podgorica – Peja bus | Confirmed exists; frequency differs between sources | Gjirafa Travel (1 daily); Rome2rio (lower frequency). The page gives no frequency. |
| No direct bus from Sarajevo / Tuzla | Confirmed | Rome2rio |

### To confirm with the clinic (not changed)

- Every city page says "Pacijenti iz [grad] često dolaze na konsultaciju i CBCT snimak u jednom danu". This is a statement about patient behaviour, repeated across the template. Keep it only if the clinic can stand behind it; otherwise soften to "Konsultaciju i CBCT snimak možete obaviti u jednom danu."
- Healing time is inconsistent on the same page: the facts table says the crown comes "nakon 2–4 mjeseca", the treatment steps say "3–4 mjeseca srastanja". Dr. Lendita decides one value (see the medical review register).
- Tutin, Berane and Novi Pazar: no bus information was added, because no reliable source was found.
- Whether the patient apartment registers guests with the police for them, or patients register themselves. The new line asks patients to contact the clinic about this, so the clinic needs an answer ready.
- Air-line distances ("oko 40 km zračne linije") were already on the pages. They are geometric facts and were left as they are.

## 2. Unindexed city pages: evaluation list (no action before mid-January 2027)

Do not merge, redirect or noindex any of these before the review below **and** explicit owner approval.

Source: Search Console URL inspection and the Pages report, read 7–10 December 2026.
- "Unique %" is the share of each page's sentences that appear on no other city page of the same language.
- Status codes: D = Discovered – currently not indexed; C = Crawled – currently not indexed; U = unknown to Google.

### Kosovo pages (Albanian), 7 not indexed
| Page | Words | Unique % | Status |
|---|---|---|---|
| /dentist-decan.html | 362 | 22 | D |
| /dentist-ferizaj.html | 370 | 22 | D |
| /dentist-gjakove.html | 362 | 19 | D |
| /dentist-istog.html | 362 | 20 | D |
| /dentist-kline.html | 364 | 17 | D |
| /dentist-prishtine.html | 370 | 21 | D |
| /dentist-prizren.html | 378 | 23 | D |

(/dentist-mitrovice.html is indexed.)

### German-language pages, 6 not indexed
| Page | Words | Unique % | Status |
|---|---|---|---|
| /zahnarzt-kosovo-duesseldorf.html | 439 | 14 | D |
| /zahnarzt-kosovo-graz.html | 409 | 16 | D |
| /zahnarzt-kosovo-muenchen.html | 439 | 15 | D |
| /zahnarzt-kosovo-st-gallen.html | 416 | 15 | D |
| /zahnarzt-kosovo-stuttgart.html | 437 | 15 | D |
| /zahnarzt-kosovo-zuerich.html | 445 | 12 | D |

### Also watch (Bosnian/Montenegrin, not in the six above)
/zubar-kosovo-bar-ulcinj.html (D), /zubar-kosovo-mostar.html (D), /zubar-kosovo-niksic.html (D), /zubar-kosovo-sjenica.html (D), /zubar-kosovo-zenica.html (D), /zubar-kosovo-bijelo-polje.html (C), /zubar-kosovo-pljevlja.html (unknown to Google).

### How to decide in mid-January 2027

For each page, check in Search Console:
1. Is it indexed now?
2. Did it get any impressions or clicks in the last 28 days?
3. Does it have anything a patient from that city needs that the hub page does not already say: route, crossing, documents, travel time, local questions?

Then pick one of these, page by page, with the owner:
- **Keep and enrich.** It is indexed or getting impressions, and there is real local information to add, as was done for the six pages above.
- **Consolidate into a hub.** It is still not indexed and has nothing city-specific. The existing hubs are /zahnarzt-peja.html (German) and /zubar-kosovo-sandzak.html (Sandžak). For the Kosovo pages, /sherbimet.html acts as the hub: it links all eight. They also get links from each other, from the diaspora, Tuz and Ulqin pages, from /dentist-urgjent-peje.html and from the sitemap page. The German pages are linked from 30+ German pages and are still not indexed, so missing internal links do not explain the problem. Thin, templated content is the more likely cause. Consolidating means a 301 redirect, which removes a URL, so it needs the owner's explicit approval.
- **Leave as is** for another cycle if the data is still too thin to decide.

German pages are a special case. A patient in Munich or Zürich does not need a different route description from a patient in Stuttgart. The honest local content these pages could carry is the diaspora angle: flights to Pristina, holiday timing, aftercare back home. If that cannot be made genuinely different per city, one strong German-language page is the better option.
