import React, { useState, useEffect } from 'react';
import { BLOG_POSTS, DOCTORS } from '../constants';
import { BlogPost } from '../types';
import { BLOG_EXTRAS, ReadingProgress, Reveal, BlogStats, BlogQuote, BlogTimeline } from './BlogExtras';
import './BlogPage.css';

interface BlogPageProps {
  onBack: () => void;
  lang: 'en' | 'sq';
  initialPostId?: string;
  onNavigatePost?: (id: string) => void;
}

const WA = 'https://wa.me/38349772307';
const FEATURED = 'b4';
// Where the face sits in photos that get cropped.
const POS: Record<string, React.CSSProperties> = { b1: { objectPosition: '50% 62%' } };

const ARTICLES: [string, string][] = [
  ['/artikuj/sa-kushton-implanti-ne-kosove.html', 'Sa kushton implanti në Kosovë në 2026?'],
  ['/artikuj/a-dhemb-implanti.html', 'A dhemb implanti dentar?'],
  ['/artikuj/implant-apo-ure.html', 'Implant apo urë dentare?'],
  ['/artikuj/sa-zgjat-kurora-zirkoni.html', 'Sa zgjat kurora e zirkonit dhe si ta ruani'],
];

const MONTHS: Record<'en' | 'sq', string[]> = {
  sq: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const fmtDate = (s: string, lang: 'en' | 'sq') => {
  const d = new Date(s);
  return isNaN(d.getTime()) ? s : `${d.getDate()} ${MONTHS[lang][d.getMonth()]} ${d.getFullYear()}`;
};
const t = (r: Record<string, string>, lang: string) => r[lang] || r.en;
const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button);

const BlogPage: React.FC<BlogPageProps> = ({ onBack, lang, initialPostId, onNavigatePost }) => {
  const [copied, setCopied] = useState(false);
  const [activePost, setActivePost] = useState<BlogPost | null>(() => BLOG_POSTS.find(p => p.id === initialPostId) ?? null);
  const sq = lang === 'sq';

  // Deferred so it runs after the app-level title effect.
  useEffect(() => {
    if (!activePost) return;
    const id = setTimeout(() => { document.title = `${t(activePost.title, lang)} | Medident`; }, 0);
    return () => clearTimeout(id);
  }, [activePost, lang]);

  // Browser back/forward between the index and a post.
  useEffect(() => {
    const onPop = () => {
      const m = window.location.pathname.match(/^\/blog(?:\/([^/]+))?\/?$/);
      if (m) setActivePost(BLOG_POSTS.find(p => p.id === m[1]) ?? null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = (post: BlogPost | null) => (e: React.MouseEvent) => {
    if (!plain(e)) return;
    e.preventDefault();
    setActivePost(post);
    onNavigatePost?.(post?.id ?? '');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };
  const home = (e: React.MouseEvent) => { if (plain(e)) { e.preventDefault(); onBack(); } };

  const header = (
    <header className="bp-nav">
      <a href="/" onClick={home}><img src="/landing/faffc33a18.png" alt="Medident" /></a>
      <nav>
        <a href="/" onClick={home}>{sq ? 'Klinika' : 'Clinic'}</a>
        <a href="/blog" onClick={open(null)}>Blog</a>
        <a className="bp-pill" href={WA}>{sq ? 'Rezervo konsultë falas' : 'Book a free consultation'}</a>
      </nav>
    </header>
  );

  const cta = (
    <section className="bp-cta">
      <h2>{sq ? 'Keni një pyetje për rastin tuaj?' : 'Have a question about your case?'}</h2>
      <p>{sq ? 'Na shkruani në WhatsApp. Ju përgjigjet ekipi i klinikës, dhe konsulta e parë është falas.' : 'Write to us on WhatsApp. The clinic team answers, and the first consultation is free.'}</p>
      <a className="bp-pill wh" href={WA}>{sq ? 'Na shkruani në WhatsApp' : 'Message us on WhatsApp'}</a>
    </section>
  );

  const card = (post: BlogPost) => (
    <a key={post.id} className="bp-card" href={`/blog/${post.id}`} onClick={open(post)}>
      <img src={post.image} style={POS[post.id]} alt="" loading="lazy" decoding="async" />
      <small>{t(post.category, lang)}</small>
      <h3>{t(post.title, lang)}</h3>
    </a>
  );

  if (activePost) {
    const author = DOCTORS.find(d => d.id === activePost.authorId);
    const title = t(activePost.title, lang);
    const ex = BLOG_EXTRAS[activePost.id];
    const paras = t(activePost.content, lang).split('\n\n');
    const qAt = Math.min(3, paras.length - 1);
    const url = `${window.location.origin}/blog/${activePost.id}`;
    const copy = () => {
      const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done).catch(() => window.prompt('Link:', url));
      else window.prompt('Link:', url);
    };
    return (
      <div className="bp">
        <ReadingProgress />
        {header}
        <main>
          <article>
            <div className="bp-head">
              <small>{t(activePost.category, lang)}</small>
              <h1>{title}</h1>
              <p className="bp-by">
                {author && <img src={author.image} alt="" />}
                <span><b>{author?.name}</b>{fmtDate(activePost.date, lang)}, {t(activePost.readTime, lang)}</span>
              </p>
            </div>
            <img className="bp-cover" src={activePost.image} style={POS[activePost.id]} alt={title} />
            <div className="bp-text">
              <p className="bp-lead">{t(activePost.excerpt, lang)}</p>
              {paras.map((para, i) => (
                <React.Fragment key={i}>
                  <Reveal><p>{para}</p></Reveal>
                  {i === 0 && <BlogStats extra={ex} lang={lang} />}
                  {i === qAt && <BlogQuote extra={ex} lang={lang} />}
                </React.Fragment>
              ))}
              <BlogTimeline key={activePost.id} extra={ex} lang={lang} />
              <div className="bp-share">
                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button className="bp-pill" onClick={() => navigator.share({ title, url }).catch(() => {})}>{sq ? 'Shpërndaje' : 'Share'}</button>
                )}
                <button className="bp-pill line" onClick={copy}>{copied ? (sq ? 'U kopjua' : 'Copied') : (sq ? 'Kopjo linkun' : 'Copy link')}</button>
              </div>
            </div>
          </article>
          <section className="bp-more">
            <h2>{sq ? 'Lexoni edhe' : 'Read next'}</h2>
            <div className="bp-grid">{BLOG_POSTS.filter(p => p.id !== activePost.id).map(card)}</div>
          </section>
          {cta}
        </main>
      </div>
    );
  }

  const first = BLOG_POSTS.find(p => p.id === FEATURED) ?? BLOG_POSTS[0];
  return (
    <div className="bp">
      {header}
      <main>
        <div className="bp-title">
          <h1>{sq ? 'Nga klinika' : 'From the clinic'}</h1>
          <p>{sq ? 'Histori dhe përvoja, të shkruara nga njerëzit që ju presin në Medident.' : 'Stories and experience, written by the people who welcome you at Medident.'}</p>
        </div>
        <a className="bp-first" href={`/blog/${first.id}`} onClick={open(first)}>
          <img src={first.image} alt="" decoding="async" />
          <div>
            <small>{DOCTORS.find(d => d.id === first.authorId)?.name}</small>
            <h2>{t(first.title, lang)}</h2>
            <p>{t(first.excerpt, lang)}</p>
            <span className="bp-link">{sq ? 'Lexoni historinë' : 'Read the story'}</span>
          </div>
        </a>
        <div className="bp-grid">{BLOG_POSTS.filter(p => p.id !== first.id).map(card)}</div>
        <section className="bp-arts">
          <h2>{sq ? 'Përgjigje për trajtimet' : 'Treatment answers'}</h2>
          <div>
            {ARTICLES.map(([u, n]) => <a key={u} href={u}>{n}</a>)}
            <a className="bp-link" href="/artikuj.html">{sq ? 'Të gjithë artikujt' : 'All articles'}</a>
          </div>
        </section>
        {cta}
      </main>
    </div>
  );
};

export default BlogPage;
