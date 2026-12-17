import React, { useState } from 'react';
import './SiteEnd.css';

const T = {
  sq: {
    title: 'Keni pyetje para se të caktoni termin?',
    desc: 'Na shkruani në WhatsApp. Ekipi ju ndihmon ta kuptoni hapin e radhës dhe ta caktoni konsultën. Konsulta e parë është falas.',
    wa: 'WhatsApp', tel: 'Telefon', where: 'Adresa', hours: 'Orari',
    addr: 'Rr. Bajram Kelmendi, Pejë', map: 'Hape në hartë',
    h: 'E hënë deri të shtunë, 09:00–18:00', reply: 'Gjatë orarit përgjigjemi zakonisht brenda 15 minutash.',
    name: 'Emri juaj', treat: 'Për çka keni nevojë?', msg: 'Mesazhi (nuk është i detyrueshëm)',
    opts: ['Nuk jam i sigurt', 'Kontroll ose dhimbje', 'Implant dentar', 'Kurora zirkoni', 'Faseta', 'Dhëmbë fiks në implante (All-on-X)', 'Aligner', 'Tjetër'],
    err: 'Shkruani emrin, që të dimë si t’ju drejtohemi.',
    send: 'Vazhdo në WhatsApp', note: 'Hapet WhatsApp-i me mesazhin gati. Ju e lexoni dhe e dërgoni vetë.',
    done: 'WhatsApp-i u hap me mesazhin tuaj. Shtypni «Dërgo» atje që të na arrijë.', again: 'S’u hap? Provoni këtu',
    privacy: 'Politika e privatësisë',
    text: (n: string, s: string, m: string) => `Përshëndetje, jam ${n}.\nJam i interesuar për: ${s}.${m ? `\n\n${m}` : ''}\n\nJu gjeta në medident-ks.com`,
  },
  en: {
    title: 'Any questions before you book?',
    desc: 'Write to us on WhatsApp. The team helps you understand the next step and book your consultation. The first consultation is free.',
    wa: 'WhatsApp', tel: 'Phone', where: 'Address', hours: 'Hours',
    addr: 'Rr. Bajram Kelmendi, Pejë, Kosovo', map: 'Open in maps',
    h: 'Monday to Saturday, 09:00–18:00', reply: 'During these hours we usually reply within 15 minutes.',
    name: 'Your name', treat: 'What do you need?', msg: 'Message (optional)',
    opts: ['Not sure yet', 'Check-up or pain', 'Dental implant', 'Zirconia crowns', 'Veneers', 'Fixed teeth on implants (All-on-X)', 'Aligners', 'Something else'],
    err: 'Please add your name so we know how to address you.',
    send: 'Continue on WhatsApp', note: 'WhatsApp opens with your message ready. You read it and send it yourself.',
    done: 'WhatsApp has opened with your message. Press Send there so it reaches us.', again: 'Did not open? Try here',
    privacy: 'Privacy policy',
    text: (n: string, s: string, m: string) => `Hello, I am ${n}.\nI am interested in: ${s}.${m ? `\n\n${m}` : ''}\n\nI found you on medident-ks.com`,
  },
};

const ContactForm: React.FC<{ lang: 'en' | 'sq' }> = ({ lang }) => {
  const t = T[lang];
  const [err, setErr] = useState(false);
  const [link, setLink] = useState('');

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const name = String(d.get('name') || '').trim();
    if (!name) { setErr(true); document.getElementById('cf-name')?.focus(); return; }
    const url = `https://wa.me/38349772307?text=${encodeURIComponent(t.text(name, String(d.get('treat')), String(d.get('msg') || '').trim()))}`;
    setLink(url);
    window.open(url, '_blank', 'noopener');
  };

  return (
    <section id="contact" className="cf">
      <div className="cf-w">
        <div>
          <h2>{t.title}</h2>
          <p className="cf-d">{t.desc}</p>
          <dl>
            <div><dt>{t.wa}</dt><dd><a href="https://wa.me/38349772307">+383 49 772 307</a><small>{t.reply}</small></dd></div>
            <div><dt>{t.tel}</dt><dd><a href="tel:+38349272803">+383 49 272 803</a></dd></div>
            <div><dt>{t.hours}</dt><dd>{t.h}</dd></div>
            <div><dt>{t.where}</dt><dd>{t.addr}<small><a href="https://www.google.com/maps/place/?q=place_id:ChIJffIry8P9UhMRcuKvEDtfxnA">{t.map}</a></small></dd></div>
          </dl>
        </div>
        <form onSubmit={submit} noValidate>
          <label htmlFor="cf-name">{t.name}</label>
          <input id="cf-name" name="name" type="text" autoComplete="name" aria-invalid={err} aria-describedby={err ? 'cf-err' : undefined} onChange={() => err && setErr(false)} />
          {err && <p id="cf-err" className="cf-err" role="alert">{t.err}</p>}
          <label htmlFor="cf-treat">{t.treat}</label>
          <select id="cf-treat" name="treat">{t.opts.map(o => <option key={o}>{o}</option>)}</select>
          <label htmlFor="cf-msg">{t.msg}</label>
          <textarea id="cf-msg" name="msg" rows={4} />
          <button type="submit">{t.send}</button>
          <p className="cf-n" role="status">
            {link ? <>{t.done} <a href={link} target="_blank" rel="noopener">{t.again}</a></> : <>{t.note} <a href="/privatesia.html">{t.privacy}</a></>}
          </p>
        </form>
      </div>
    </section>
  );
};

export default ContactForm;
