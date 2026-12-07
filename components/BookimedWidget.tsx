import React, { useEffect } from 'react';

const SCRIPTS = [
  'https://cdn.jsdelivr.net/npm/swiper@8/swiper-bundle.min.js',
  'https://assets.bookimed.com/partners/widget/bookimed-widget.js',
];

// Loads a script once; React doesn't execute <script> tags rendered in JSX.
const loadScript = (src: string) =>
  new Promise<void>((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.body.appendChild(s);
  });

const BookimedWidget: React.FC<{ lang: 'en' | 'sq' }> = ({ lang }) => {
  useEffect(() => {
    // Swiper first, since the Bookimed widget uses it.
    loadScript(SCRIPTS[0]).then(() => loadScript(SCRIPTS[1]));
  }, []);

  return (
    <section className="py-16 md:py-24 bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl md:text-4xl font-display font-black text-slate-900 tracking-tighter mb-8 text-center">
          {lang === 'en' ? 'Find us on Bookimed' : 'Na gjeni në Bookimed'}
        </h2>
        <div
          id="bookimed-widget"
          data-bookimed-widget-id="6eeb9030-79cf-4979-888f-5e4287f2a71f"
          data-lang="en"
          data-theme="light"
        >
          <a href="https://us-uk.bookimed.com" target="_blank" rel="noopener">
            The #1 medical tourism platform
          </a>
        </div>
      </div>
    </section>
  );
};

export default BookimedWidget;
