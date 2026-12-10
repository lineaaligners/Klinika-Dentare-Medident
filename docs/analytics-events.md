# Medident – analytics events (track.js v3)

Source: `public/track.js`, loaded on every static page and on the React homepage (`index.html`).
Destinations: `window.dataLayer` (GTM-ready) · GA4 (only when `GA4_ID` in track.js is set) · Vercel Web Analytics custom events.
Vercel page views keep working as before (`/_vercel/insights/script.js`). No second gtag snippet exists anywhere; track.js loads gtag once, and only if it is absent.

## Turning GA4 on
1. Create a GA4 property (Admin → Create property, time zone Europe/Belgrade, currency EUR) and a Web data stream for `https://medident-ks.com`.
2. Copy the Measurement ID (`G-XXXXXXXXXX`) into `GA4_ID` at the top of `public/track.js`, commit, deploy. Nothing else is needed.
3. In GA4 → Admin → Events, mark `whatsapp_click`, `phone_click`, `contact_form_submit` and `appointment_inquiry` as **key events**.
4. In GA4 → Admin → Custom definitions, register these event-scoped dimensions: `market_country`, `market_city`, `page_lang`, `landing_page`, `treatment_interest`, `town`, `channel`, `conversion_status`.
   (`utm_source`, `utm_medium`, `utm_campaign` are covered by GA4's own session source / medium / campaign.)

## Events

| Event | Fires when | Extra params |
|---|---|---|
| `regional_page_view` | a page that targets a regional market loads (Montenegro, Serbia/Sandžak, BiH, Croatia, regional hubs) | – |
| `whatsapp_click` | any `wa.me` / `api.whatsapp.com` link is clicked | `link_url`, `town` (read from "dolazim iz …", "ja sam iz …", "vij nga …" in the prefilled message, normalised to the town's name) |
| `phone_click` | any `tel:` link is clicked | `phone` (the clinic's number) |
| `email_click` | any `mailto:` link is clicked | – |
| `contact_form_submit` | any `<form>` is submitted | `form_class` |
| `treatment_interest` | with any of the four lead events above, when the treatment is known (prefilled message, selected form option, or page URL) | `channel` |
| `appointment_inquiry` | with a lead event whose message or action asks for a plan, consultation or appointment (all prefilled "besplatan plan / planin falas / free plan" messages, every phone click, every form) | `channel` |

Lead events carry `conversion_status`: `clicked` (lead events, `treatment_interest`) or `requested` (`appointment_inquiry`). What happens next (contacted, consultation booked, attended, treatment accepted) is not visible to the website: staff record it in the patient-acquisition sheet.

## Privacy and consent

- No message text, name, phone number of the patient, or medical detail is sent anywhere. Only categories: page, language, the town a page or message names, treatment type, campaign source.
- Vercel Web Analytics is cookieless and needs no consent.
- GA4 sets cookies, so track.js loads it only after the visitor clicks Accept on a small consent bar (shown in the page's language, only once a GA4 ID is set). The choice is kept in localStorage (`md_consent`). Ads storage stays denied. The bar links to /privatesia.html.

## Params on every event

| Param | Meaning | Example |
|---|---|---|
| `market_country` | market the **page** targets (not the visitor's location) | `ME`, `RS`, `BA`, `HR`, `REGION`, empty for sq/de/en/it/sv pages |
| `market_city` | town the page or WhatsApp message targets | `Novi Pazar`, `Rožaje`, `Plav/Gusinje` |
| `page_lang` | `<html lang>` of the page | `sr-ME`, `sr-Latn-RS`, `bs` |
| `page_path` | current page | `/rozaje.html` |
| `landing_page` | first page of the session | `/zubar-kosovo-novi-pazar.html` |
| `utm_source` / `utm_medium` / `utm_campaign` | first touch of the session (`?utm_…`, `?src=g|m`, else referrer host, else `(direct)`) | `google` / `cpc` / `sandzak_dec` |
| `treatment_interest` | `implant`, `all_on_x`, `crown`, `veneer`, `prosthetics`, `smile_makeover`, `aligner`, `bone_graft`, `extraction`, `filling`, `emergency` | `crown` |

Visitor country and city: use GA4 dimensions **Country** / **City** (IP-based) and Vercel Analytics **Countries**. Novi Pazar/Sandžak visitors are only identifiable at city level in GA4, and GA4 city data is approximate.

Vercel custom events carry two properties only (`city`, `treatment`) so they are accepted on every Vercel plan; custom events need a Vercel Pro plan to appear in the dashboard.

## Ads attribution inside WhatsApp
A landing URL with `?src=g` (Google Ads) or `?src=m` (Meta) appends " (G)" / " (M)" to every prefilled WhatsApp message during the session, so staff see the channel in the chat itself. Use these in ad final URLs, e.g. `https://medident-ks.com/zubar-kosovo-novi-pazar.html?src=g&utm_campaign=sandzak_dec`.

## KPI: qualified inquiry
A click is not a patient. A **qualified inquiry** is a WhatsApp/phone conversation in which the patient (1) names a treatment or sends an X-ray/photo and (2) says where they are from. Staff log these daily in the patient-acquisition dashboard (columns: date, channel, town, country, treatment, (G)/(M) tag, landing page if known, booked yes/no). Conversion rate = qualified inquiries ÷ sessions; booking rate = booked ÷ qualified inquiries.

## UTM convention
`utm_source` = google | meta | instagram | tiktok | newsletter | partner name · `utm_medium` = cpc | paid_social | social | referral | email · `utm_campaign` = `<market>_<topic>_<month>`, e.g. `me_krunice_jan`, `sandzak_implant_jan`.
