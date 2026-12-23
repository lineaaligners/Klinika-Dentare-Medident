# Medical content review register (December 2026)

Status on branch `seo-dec-2026`: **nothing in this register is published yet.**
No byline, reviewer name, review date or reference list has been added to any page.
Everything below waits for Dr. Lendita Islami Nallbani to read it and decide.

## How approval works

The machine-readable register is `data/medical-review.json`. The build step
`scripts/medical-review.mjs` reads it on every build.

- A page with `"status": "pending"` is left exactly as it is.
- When Dr. Lendita has reviewed and approved a page, fill in its entry:
  - `"status": "approved"`
  - `"author"`: who wrote the text (a real person)
  - `"approvedBy"`: who signed off, normally `"Dr. Lendita Islami Nallbani"`
  - `"reviewedOn"`: the real date of her sign-off (`YYYY-MM-DD`)
  - `"references"`: only the references she accepted
- On the next build the page gets three things:
  1. the byline at the top of the content: *Shkruar nga [author] · Rishikuar nga Dr. Lendita Islami Nallbani · Rishikimi i fundit: [date]* (English pages: *Written by … · Medically reviewed by … · Last reviewed: …*);
  2. a "Burime shkencore / References" list with DOI links;
  3. `MedicalWebPage` JSON-LD with `reviewedBy`, `lastReviewed` and `citation`.
- The build fails when:
  - an approved entry has no author, no approver, or a date in the future;
  - a page anywhere on the site says "Rishikuar nga", "Reviewed by", "Geprüft von" or has `reviewedBy` / `lastReviewed` schema without an approved entry. The only exception is the older pages listed in the next section.

Tested locally with a throw-away register: the byline, references and JSON-LD were injected correctly, a future date failed the build, and a new "Rishikuar nga" line without approval failed the build. The real register has 0 approved pages, so the real build changes nothing.

## Older reviewer claims to confirm (already live)

Twelve pages already say Dr. Lendita reviewed them (visible line or `reviewedBy` schema). They were added in earlier work up to 9 December 2026. No written record of her sign-off exists in the repository. I did not change them, because removing text from live pages was not part of this task.

| Page | What it claims |
|---|---|
| /best-dentist-kosovo.html | "Reviewed by Dr. Lendita Islami Nallbani" |
| /bester-zahnarzt-kosovo.html | "Geprüft von Dr. Lendita Islami Nallbani" |
| /dental-implants-kosovo-vs-turkey.html | "Reviewed by …" |
| /zahnimplantate-kosovo-vs-tuerkei.html | "Geprüft von …" |
| /dentist-urgjent-peje.html | "Rishikuar nga …" |
| /dentisti-me-i-mire-ne-kosove.html | "Rishikuar nga …" |
| /emergency-dentist-kosovo.html | "Reviewed by …" |
| /english-speaking-dentist-kosovo.html | "Reviewed by …" |
| /plav-gucia.html | `reviewedBy` schema |
| /plav-gusinje.html | `reviewedBy` schema |
| /rozaje.html | `reviewedBy` schema |
| /rozhaje.html | `reviewedBy` schema |

**Owner action:** ask Dr. Lendita to confirm each one.
- If she confirms, move the page into `pages` with her real date.
- If not, remove the line or the schema.

Until then the build lists them on every run ("12 older reviewer claims still to confirm").

## Answers relayed on 23 December 2026

Genis Nallbani passed on these answers in chat. There is no written sign-off from Dr. Lendita in the repository yet, so no page was set to `approved` in `data/medical-review.json`.

- Implant lifespan: keep "mund të zgjasë dekada".
- All-on-4 fixed temporary bridge: only in some cases. Pages in five languages and the service card were changed.
- Single implant, temporary tooth the same day or within 24 hours: only in some cases. Changed in `constants.tsx` and `llms.txt`.
- Implant in the same session as the graft: often. The contradiction on /graft-kockor-sinus-lift.html was fixed.
- The other statements asked about (healing times, 10–15 years for crowns and veneers, monolithic zirconia for back teeth, wisdom tooth aftercare): confirmed as written.
- The 12 older reviewer claims: reported as read by her. They stay on the pages.
- The patient in the zirconia before/after case agreed to its use on the site.

## Review checklist (for every page)

- [ ] Every number (months, days, years, percentages) matches what the clinic actually does and what the evidence supports.
- [ ] No promise of a result: no "guaranteed", "painless", "permanent", "lifetime", or success rate stated as certain.
- [ ] Benefits, limitations and risks are all present (smoking, diabetes, gum disease, bone loss, bruxism, need for graft, possible failure).
- [ ] Who it is *not* suitable for is stated.
- [ ] Healing and visit times are the same on every page that mentions them (see the All-on-4 conflict below).
- [ ] Each reference says what the page says. Competitor clinic websites are never used as evidence.
- [ ] Prices and official facts match `data/business-facts.json`. This review does not change prices.
- [ ] Photos: the patient in any clinical photo has consented to its use on this page.
- [ ] Author and reviewer named only after the review is done.

## Verified references

Each one was checked in PubMed or on the publisher's site on 10 December 2026. The summary says what the source found, in plain words, so Dr. Lendita can judge whether it fits.

| ID | Source | What it supports | Caveat |
|---|---|---|---|
| howe2019 | Howe, Keys, Richards. *J Dent* 2019;84:9-21. [doi:10.1016/j.jdent.2019.03.008](https://doi.org/10.1016/j.jdent.2019.03.008) | Meta-analysis of 18 prospective studies. About 96% of implants still in place at 10 years (93% when missing follow-up data are accounted for). Age 65+ had a higher risk of loss. | Covers 10 years, not "decades". |
| chrcanovic2015 | Chrcanovic, Albrektsson, Wennerberg. *J Dent* 2015;43(5):487-98. [doi:10.1016/j.jdent.2015.03.003](https://doi.org/10.1016/j.jdent.2015.03.003) | 107 studies. Implant failure 6.35% in smokers vs 3.18% in non-smokers. Smoking also raised post-op infection and bone loss around implants. | Authors warn of uncontrolled confounding. |
| ec172 | European Commission, *Radiation Protection No 172: Cone beam CT for dental and maxillofacial radiology* (2012). [PDF](https://energy.ec.europa.eu/system/files/2014-11/172_1.pdf) | European evidence-based guidance: CBCT must be justified for each patient and dose kept as low as possible. | Pages promise "konsultë falas me CBCT 3D". Dr. Lendita should confirm the wording reflects that CBCT is taken when clinically indicated. |
| sailer2015 | Sailer et al. *Dent Mater* 2015;31(6):603-23. [doi:10.1016/j.dental.2015.02.011](https://doi.org/10.1016/j.dental.2015.02.011) | Tooth-supported single crowns. 5-year survival: metal-ceramic ~95%, zirconia ~92%. Zirconia did worse in back teeth, with more fractures of the veneering ceramic and more loss of retention. | Mostly veneered zirconia; 5-year data, not 10–15 years. |
| pjetursson2018 | Pjetursson et al. *Clin Oral Implants Res* 2018;29 Suppl 16:199-214. [doi:10.1111/clr.13306](https://doi.org/10.1111/clr.13306) | Crowns on implants. 5-year survival: zirconia 97.6% vs metal-ceramic 98.3%. Zirconia had fewer aesthetic problems but more material fractures (2.1% vs 0.2%). | No monolithic-zirconia studies met the inclusion criteria. |
| soto2017 | Soto-Penaloza et al. *J Clin Exp Dent* 2017;9(3):e474-88. [doi:10.4317/jced.53613](https://doi.org/10.4317/jced.53613) | Systematic review of All-on-4 (24 studies). High implant survival beyond 24 months. | Authors call the evidence limited (short follow-up, drop-outs); peri-implantitis reported. |
| pjetursson2008 | Pjetursson et al. *J Clin Periodontol* 2008;35(8 Suppl):216-40. [doi:10.1111/j.1600-051X.2008.01272.x](https://doi.org/10.1111/j.1600-051X.2008.01272.x) | Lateral-window sinus lift, 48 studies, 12,020 implants. About 90% implant survival at 3 years overall; best results ~98% with rough-surface implants and a membrane over the window. | About 1 patient in 6 lost at least one implant over 3 years. |
| tan2008 | Tan et al. *J Clin Periodontol* 2008;35(8 Suppl):241-54. [doi:10.1111/j.1600-051X.2008.01273.x](https://doi.org/10.1111/j.1600-051X.2008.01273.x) | Transalveolar (crestal) sinus lift: ~93% implant survival at 3 years, comparable to sites without a lift. | 19 cohort studies. |
| ghaeminia2020 | Ghaeminia et al. *Cochrane Database Syst Rev* 2020;5:CD003879. [doi:10.1002/14651858.CD003879.pub5](https://doi.org/10.1002/14651858.CD003879.pub5) | Not enough evidence to decide whether wisdom teeth with no symptoms and no disease should be removed or kept. The decision should be shared with the patient, with regular checks if the tooth is kept. | Concerns symptom-free teeth only. |
| alqutaibi2025 | Alqutaibi et al. *J Prosthet Dent* 2025;134(4):1030-9. [doi:10.1016/j.prosdent.2024.03.019](https://doi.org/10.1016/j.prosdent.2024.03.019) | Ceramic veneers bonded to enamel: ~99% survival. Lower when much dentin is exposed (~91% survival, ~74% success) or when bonded over old fillings. | 6 clinical studies; gives no lifespan in years. |
| gdc-abroad | General Dental Council (UK), [Going abroad for dental treatment](https://gdc-uk.org/patients/what-is-dentistry/going-abroad) | Patient advice: understand risks before travelling, talk to your own dentist, plan aftercare. | Advice page, not research. |
| nhs-checklist | NHS, [Treatment abroad checklist](https://www.nhs.uk/using-the-nhs/healthcare-abroad/going-abroad-for-treatment/treatment-abroad-checklist/) | Check the provider, plan aftercare, get suitable travel insurance; dental treatment abroad is not reimbursed by the NHS. | UK-specific. |

Candidate references I looked for but am not proposing:
- A specific source for post-operative pain and swelling durations. I did not find one I could verify in this session.
- A separate All-on-4 review by Patzelt (2014). I could not find it in PubMed with the details I had, so it is not listed.

## Page by page

Proposed wording is a suggestion for Dr. Lendita. **None of it is on the pages.**

### /implante-dentare.html (sq) and /dental-implants-kosovo.html (en)
Statements to review:
- "implanti mund të zgjasë dekada": evidence (howe2019) covers 10 years.
- "2–4 muaj që implanti të lidhet me kockën"; "Zakonisht 3–4 muaj nga implanti deri te kurora"; EN: "final crown after 2–4 months of healing".
- "ënjtje dhe dhimbje të lehtë për 2–3 ditë"
- Smoking is mentioned as a risk (supported by chrcanovic2015).

Proposed wording for the lifespan answer:
> "Studimet afatgjata tregojnë se shumica e madhe e implanteve janë ende në funksion pas 10 vitesh. Sa zgjat implanti varet nga higjiena, kontrollet e rregullta, duhani, sëmundjet e mishrave dhe gjendja e përgjithshme shëndetësore. Asnjë implant nuk ka garanci të përjetshme."

Missing sections to add after review:
- a short "Rreziqet dhe kufizimet" list: infection, implant not integrating, nerve or sinus proximity, peri-implantitis, need for a graft;
- who is not a candidate right now: uncontrolled diabetes, heavy smoking, some medications such as bisphosphonates, active gum disease.

Proposed references: howe2019, chrcanovic2015, ec172.

### /kurora-zirkoni.html (sq)
Statements to review:
- "kurorat e zirkonit zgjasin zakonisht 10–15 vjet e më shumë" (twice): not supported by the reviews found, which report 5-year data.
- "Zirkoni është ndër materialet më të forta … përdoret edhe për dhëmbët e pasmë": sailer2015 found veneered zirconia crowns did worse on back teeth. Dr. Lendita and Dr. Faton should say whether Medident uses monolithic zirconia for back teeth, which changes how this should be worded.
- "5–7 ditë" for the lab work: clinic process, confirm.
- The same "10–15 vjet" figure appears in /artikuj/sa-zgjat-kurora-zirkoni.html. Review that article together with this page.

Proposed wording:
> "Studimet klinike me ndjekje deri në 5 vjet tregojnë se shumica e kurorave të zirkonit mbeten në funksion. Rreziqet kryesore janë çipimi i qeramikës, thyerja dhe shkëputja e kurorës, sidomos te pacientët që shtrëngojnë dhëmbët natën. Sa zgjat kurora varet nga higjiena, kontrollet dhe forca e kafshimit."

Proposed references: sailer2015, pjetursson2018.

### /cmimet.html (sq)
No clinical claims to cite. Prices are not touched. The direct answer about the €600 implant (€450 implant with abutment + €150 zirconia crown) is handled as a landing-page change, documented in `docs/SEO-fixes-december-2026.md`. No reviewer line is needed unless Dr. Lendita wants one. Proposed references: none.

### /all-on-4.html (sq) and /all-on-4-kosovo.html (en)
Statements to review:
- **Conflict:** the Albanian page says healing takes "rreth 3–4 muaj"; the English page says "3–6 months". One value (or one range) has to be chosen for both.
- "Ura e përkohshme fikse vendoset brenda pak ditësh pas kirurgjisë" / "fixed temporary bridge": immediate loading is not possible for every patient. The pages already say "Në shumicën e rasteve"; confirm.
- "Trip 1 (5–7 days) / Trip 2 (5–7 days)": clinic process, confirm.

Missing: risks specific to full-arch treatment (bridge fracture, peri-implantitis, hygiene under the bridge, regular professional cleaning).

Proposed references: soto2017, chrcanovic2015.

### /guide-is-dental-treatment-in-kosovo-safe.html (en)
Statement to review:
- "With an experienced clinic that uses 3D planning, branded implants, proper sterilisation and reachable aftercare, yes." This is reasonable but reads as an unconditional yes.

Proposed wording:
> "It can be, when you choose the clinic carefully. Check the surgeon's experience, the implant brand, sterilisation and how aftercare works once you are home. Every surgical treatment carries some risk, wherever it is done, so talk to your own dentist and plan follow-up before you travel."

Proposed references: gdc-abroad, nhs-checklist, ec172.

### /graft-kockor-sinus-lift.html (sq)
Statements to review:
- "Zakonisht 3–6 muaj, varësisht nga grafti"
- "Zakonisht 4–6 muaj"
- "Ndonjëherë implanti vendoset njëkohësisht"

These are protocol times; the systematic reviews report survival, not waiting times. Dr. Lendita should confirm from her own practice. Missing: the main risks (membrane perforation, sinusitis, graft not taking).

Proposed references: pjetursson2008, tan2008.

### /dhembi-i-pjekurise.html (sq)
Statements to review:
- "dhimbja dhe ënjtja zakonisht zgjasin 2–4 ditë"
- "Shumica kthehen pas 1–2 ditësh"
- "ushqim i butë 2–3 ditë"; "mos pini duhan … 2–3 ditë"

These are aftercare instructions; confirm them. Missing:
- a sentence on dry socket and on nerve-related numbness risk, which the page touches on with CBCT;
- a sentence on symptom-free wisdom teeth.

Proposed sentence:
> "Jo çdo dhëmb i pjekurisë duhet nxjerrë. Nëse nuk jep shqetësime dhe nuk ka sëmundje, vendimi merret bashkë me pacientin dhe dhëmbi kontrollohet rregullisht."

Proposed reference: ghaeminia2020.

### /veneers-kosovo.html (en) and /faseta.html (sq)
Statement to review:
- "Fasetat qeramike zgjasin zakonisht 10–15 vjet me kujdes të mirë": alqutaibi2025 gives no lifespan in years, and survival depends on how much enamel is preserved.

Proposed wording:
> "Fasetat qeramike që ngjiten mbi smalt kanë rezultate shumë të mira në studimet klinike. Kur preparimi ekspozon shumë dentinë, rreziku i problemeve rritet. Jetëgjatësia varet nga sasia e smaltit, shtrëngimi i dhëmbëve dhe kontrollet."

Missing on both pages:
- veneers usually need enamel removal and are not reversible;
- they are not suitable for heavy grinders without a night guard.

Proposed reference: alqutaibi2025.

## Photos added on this branch (consent to confirm)

Only photos that were already published elsewhere on medident-ks.com were reused. No new patient cases and no before/after images were added.

| Page | Photo | Already used on | Consent question |
|---|---|---|---|
| /implante-dentare.html | guided-plan-3d (3D plan render) | clinic-photos, klinika-jone, kurs-guided-surgery | None, no patient visible |
| /kurora-zirkoni.html | faton-aesthetic-closeup (lips and teeth) | dr-faton-loci (same caption) | **Confirm** the patient agreed to use on other pages |
| /all-on-4.html | dr-lendita-kirurgji (surgery, patient's lower face visible) | dr-lendita-islami-nallbani, kurs-guided-surgery | **Confirm** consent covers this page |
| /all-on-4-kosovo.html | surgical-guide (guide and instruments) | clinic-photos, klinika-jone | None |
| /graft-kockor-sinus-lift.html | surgery-lendita (surgeon at work, no patient face) | clinic-photos, klinika-jone | None |
| /guide-is-dental-treatment-in-kosovo-safe.html | guided-kit (OneGuide kit) | clinic-photos, klinika-jone | None |

Captions describe what is in the photo and make no clinical claim. If a consent answer is "no", remove that figure before merging.
