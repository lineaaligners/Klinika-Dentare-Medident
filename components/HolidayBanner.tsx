import React from 'react';
import { motion } from 'framer-motion';
import { Snowflake, Gift, CalendarCheck, ScanLine, CreditCard, MessageSquare } from 'lucide-react';

/**
 * Seasonal "Festat / Holidays" block for diaspora visitors.
 *
 * Shows ONLY between SHOW_FROM and SHOW_UNTIL (local date, inclusive),
 * then disappears on its own — no manual removal needed. Next year just
 * bump the years below.
 *
 * Preview outside the season: add ?festat=1 to the URL.
 */
const SHOW_FROM = new Date(2026, 10, 29);          // 29 Nov 2026
const SHOW_UNTIL = new Date(2027, 0, 10, 23, 59);  // 10 Jan 2027

const WA_NUMBER = '38349772307';

// Indexable static holiday landing pages (SEO), one per language.
const PAGE: Record<Lang, string> = {
  sq: '/dentist-per-festat-dhjetor.html',
  en: '/dentist-kosovo-christmas-holidays.html',
  de: '/zahnarzt-kosovo-weihnachten.html',
  bs: '/zubar-kosovo-praznici.html',
};
const MORE: Record<Lang, string> = {
  sq: 'Çmimet dhe si funksionon',
  en: 'Prices and how it works',
  de: 'Preise und Ablauf',
  bs: 'Cijene i kako funkcioniše',
};

// Read once at load: the router later rewrites the URL and drops the query string.
const PREVIEW = (() => {
  try { return new URLSearchParams(window.location.search).get('festat') === '1'; } catch { return false; }
})();

export const isHolidaySeason = (): boolean => {
  if (PREVIEW) return true;
  const now = new Date();
  return now >= SHOW_FROM && now <= SHOW_UNTIL;
};

type Lang = 'sq' | 'en' | 'de' | 'bs';

const COPY: Record<Lang, {
  badge: string; title: string; accent: string; desc: string;
  points: { title: string; sub: string }[];
  cta: string; note: string; wa: string;
}> = {
  sq: {
    badge: 'Festat 2026 · 20 Dhjetor – 10 Janar',
    title: 'Vjen në shtëpi për festa?',
    accent: 'Kthehu me buzëqeshje të re.',
    desc: 'Rezervo konsultën para se të vish — e planifikojmë trajtimin që ta kryesh brenda qëndrimit tënd në Kosovë.',
    points: [
      { title: 'Konsultë falas', sub: 'Rezervo tani, eja kur të vish' },
      { title: 'CBCT 3D · 40 €', sub: 'Plan i saktë që në vizitën e parë' },
      { title: 'Implant 450 € · Kurorë 150 €', sub: 'Me pasaportë implanti' },
      { title: 'Pagesë me këste', sub: 'Pa stres gjatë festave' },
    ],
    cta: 'Rezervo terminin për festa',
    note: 'Terminet gjatë festave mbushen shpejt.',
    wa: 'Përshëndetje, vij në Kosovë për festa dhe dua të rezervoj një konsultë te Medident.',
  },
  en: {
    badge: 'Holidays 2026 · 20 Dec – 10 Jan',
    title: 'Coming home for the holidays?',
    accent: 'Go back with a new smile.',
    desc: 'Book your consultation before you arrive — we plan your treatment so it fits inside your stay in Kosovo.',
    points: [
      { title: 'Free consultation', sub: 'Book now, come when you land' },
      { title: '3D CBCT · €40', sub: 'Exact plan on the first visit' },
      { title: 'Implant €450 · Crown €150', sub: 'With implant passport' },
      { title: 'Pay in installments', sub: 'No holiday stress' },
    ],
    cta: 'Book a holiday appointment',
    note: 'Holiday slots fill up fast.',
    wa: 'Hello, I am coming to Kosovo for the holidays and would like to book a consultation at Medident.',
  },
  de: {
    badge: 'Feiertage 2026 · 20. Dez – 10. Jan',
    title: 'Über die Feiertage im Kosovo?',
    accent: 'Fahren Sie mit neuem Lächeln zurück.',
    desc: 'Buchen Sie Ihre Beratung schon vor der Anreise — wir planen die Behandlung so, dass sie in Ihren Aufenthalt passt.',
    points: [
      { title: 'Kostenlose Beratung', sub: 'Jetzt buchen, bei Ankunft kommen' },
      { title: '3D-DVT · 40 €', sub: 'Exakter Plan beim ersten Termin' },
      { title: 'Implantat + Krone 600 €', sub: 'Mit Implantat-Pass' },
      { title: 'Ratenzahlung', sub: 'Ohne Feiertagsstress' },
    ],
    cta: 'Feiertags-Termin anfragen',
    note: 'Termine über die Feiertage sind schnell vergeben.',
    wa: 'Guten Tag, ich bin über die Feiertage im Kosovo und möchte einen Beratungstermin bei Medident buchen.',
  },
  bs: {
    badge: 'Praznici 2026 · 20. dec – 10. jan',
    title: 'Slobodni ste za praznike?',
    accent: 'Iskoristite ih za novi osmijeh.',
    desc: 'Rezervišite konsultaciju unaprijed — planiramo tretman tako da ga završite u toku praznika. Peja je ~1 sat od Rožaja.',
    points: [
      { title: 'Besplatna konsultacija', sub: 'Rezervišite sada' },
      { title: '3D CBCT snimak', sub: 'Tačan plan već na prvom pregledu' },
      { title: 'Pasoš implanta', sub: 'Dokumentovani materijali' },
      { title: 'Plaćanje na rate', sub: 'Bez stresa za praznike' },
    ],
    cta: 'Rezerviši termin za praznike',
    note: 'Termini za praznike se brzo popune.',
    wa: 'Pozdrav, želim rezervisati konsultaciju u Medidentu za vrijeme praznika.',
  },
};

const ICONS = [CalendarCheck, ScanLine, Gift, CreditCard];

interface Props {
  lang: Lang;
  /** 'section' = full-width block (home page); 'card' = rounded card inside a page container */
  variant?: 'section' | 'card';
}

const HolidayBanner: React.FC<Props> = ({ lang, variant = 'section' }) => {
  if (!isHolidaySeason()) return null;
  const c = COPY[lang];
  const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(c.wa)}`;

  const inner = (
    <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-[#3b0d14] to-slate-950 text-white px-6 py-12 sm:px-12 sm:py-16">
      {/* soft glow + a few static snowflakes, decorative only */}
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-red-500/10 blur-3xl" />
      <Snowflake aria-hidden className="absolute top-8 right-10 w-10 h-10 text-white/10" />
      <Snowflake aria-hidden className="absolute bottom-10 right-1/3 w-6 h-6 text-white/10" />
      <Snowflake aria-hidden className="absolute top-1/2 left-6 w-5 h-5 text-white/10 hidden sm:block" />

      <div className="relative grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-16 items-center">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber-400/10 border border-amber-300/30 text-amber-200 px-4 py-2 rounded-lg mb-6">
            <Snowflake size={14} />
            <span className="text-[9px] font-black uppercase tracking-widest">{c.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-black tracking-tighter leading-[0.95] mb-5">
            {c.title}<br />
            <span className="text-amber-300">{c.accent}</span>
          </h2>
          <p className="text-slate-300 text-lg leading-relaxed max-w-xl mb-8">{c.desc}</p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-amber-400 hover:bg-amber-300 text-slate-950 px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95"
          >
            <MessageSquare size={15} /> {c.cta}
          </a>
          <p className="mt-4 text-xs text-slate-400 font-bold">{c.note}</p>
          <a href={PAGE[lang]} className="mt-3 inline-block text-xs font-bold text-amber-200 underline underline-offset-4 hover:text-amber-100">
            {MORE[lang]} →
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {c.points.map((p, i) => {
            const Icon = ICONS[i];
            return (
              <div key={p.title} className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 backdrop-blur-sm">
                <div className="w-10 h-10 rounded-xl bg-amber-400/15 flex items-center justify-center mb-3">
                  <Icon size={18} className="text-amber-300" />
                </div>
                <p className="text-sm font-black">{p.title}</p>
                <p className="text-[11px] text-slate-400 font-bold mt-1">{p.sub}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <motion.section
      aria-label={c.title}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5 }}
      className={variant === 'section' ? 'bg-white py-12 sm:py-16' : 'mb-20 md:mb-32'}
    >
      {variant === 'section' ? <div className="max-w-7xl mx-auto px-4 sm:px-6">{inner}</div> : inner}
    </motion.section>
  );
};

export default HolidayBanner;
