
import React from 'react';
import { SEO_LINKS } from './seoLinks';
import { Facebook, Instagram, Twitter, Youtube, Download, Newspaper, Microscope } from 'lucide-react';

interface FooterProps {
  onOpenGuide?: () => void;
  onOpenMaterials?: () => void;
  onBlogClick?: () => void;
  onAcademyClick?: () => void;
  onJourneyClick?: () => void;
  lang: 'en' | 'sq';
}

const Footer: React.FC<FooterProps> = ({ onOpenGuide, onOpenMaterials, onBlogClick, onAcademyClick, onJourneyClick, lang }) => {
  return (
    <footer className="bg-slate-50 pt-24 pb-36 md:pb-12 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <span className="text-3xl font-display font-black tracking-tighter text-slate-900 mb-6 block">
              MEDIDENT<span className="text-blue-600">.</span>
            </span>
            <p className="text-slate-500 leading-relaxed mb-8 font-medium">
              Family dental clinic in Pejë, Kosova, since 1999. Led by Dr. Lendita Islami Nallbani — oral surgery specialist and implantologist.
            </p>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/medidentks" target="_blank" rel="noopener" className="bg-white p-2 rounded-lg text-slate-400 hover:text-blue-600 shadow-sm border border-slate-100 transition-colors">
                <Instagram size={20} />
              </a>
              <a href="https://www.facebook.com/medidentks" target="_blank" rel="noopener" className="bg-white p-2 rounded-lg text-slate-400 hover:text-blue-600 shadow-sm border border-slate-100 transition-colors">
                <Facebook size={20} />
              </a>
              <a href="https://www.instagram.com/medidentks" target="_blank" rel="noopener" className="bg-white p-2 rounded-lg text-slate-400 hover:text-blue-600 shadow-sm border border-slate-100 transition-colors">
                <Instagram size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-black text-slate-900 mb-6 uppercase tracking-[0.2em] text-[10px]">Services</h4>
            <ul className="space-y-4 text-slate-500 font-medium text-sm">
              <li><a href="#services" className="hover:text-blue-600 transition-colors">Veneers & Laminates</a></li>
              <li><a href="#services" className="hover:text-blue-600 transition-colors">Dental Implants</a></li>
              <li><a href="#services" className="hover:text-blue-600 transition-colors">Digital Smile Design</a></li>
              <li><a href="#services" className="hover:text-blue-600 transition-colors">Teeth Whitening</a></li>
              <li><a href="#services" className="hover:text-blue-600 transition-colors">Root Canal Therapy</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-slate-900 mb-6 uppercase tracking-[0.2em] text-[10px]">Patient Care</h4>
            <ul className="space-y-4 text-slate-500 font-medium text-sm">
              <li><a href="#gallery" className="hover:text-blue-600 transition-colors">Before & After</a></li>
              <li><a href="#tourism" className="hover:text-blue-600 transition-colors">Your Journey</a></li>
              <li><button onClick={onBlogClick} className="hover:text-blue-600 transition-colors flex items-center space-x-2 text-left">
                <Newspaper size={14} />
                <span>Clinical Blog</span>
              </button></li>
              <li><button onClick={onOpenMaterials} className="hover:text-blue-600 transition-colors flex items-center space-x-2 text-left text-blue-600">
                <Microscope size={14} />
                <span>Material Comparison Registry</span>
              </button></li>
              <li><button onClick={onOpenGuide} className="hover:text-blue-600 transition-colors flex items-center space-x-2 text-left">
                <Download size={14} />
                <span>Download Travel Guide</span>
              </button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-slate-900 mb-6 uppercase tracking-[0.2em] text-[10px]">The Clinic</h4>
            <ul className="space-y-4 text-slate-500 font-medium text-sm">
              <li><button onClick={onAcademyClick} className="hover:text-blue-600 transition-colors text-left">Academy</button></li>
              <li><a href="#trust-signals" className="hover:text-blue-600 transition-colors">Materials Registry</a></li>
              <li><a href="#contact" className="hover:text-blue-600 transition-colors">Contact Us</a></li>
              <li><a href="#contact" className="hover:text-blue-600 transition-colors">Contact Support</a></li>
              <li className="flex items-center text-blue-600 font-black">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Mon–Fri 09:00–18:00
              </li>
              <li className="text-slate-500">Sat 09:00–18:00</li>
            </ul>
          </div>
        </div>
        
        <nav aria-label="Medident pages" className="mb-12 pt-10 border-t border-slate-200 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {SEO_LINKS.map(group => (
            <details key={group.g}>
              <summary className="font-bold text-slate-900 mb-3 text-sm cursor-pointer py-2">{group.g}</summary>
              <ul className="space-y-1.5 text-slate-500 text-xs leading-snug">
                {group.l.map(link => (
                  <li key={link.h}><a href={link.h} className="hover:text-blue-600 transition-colors">{link.t}</a></li>
                ))}
              </ul>
            </details>
          ))}
          <div><a href="/harta-e-faqes.html" className="text-xs font-bold text-blue-600 hover:underline">Harta e faqes / Sitemap</a></div>
        </nav>

        <div className="pt-12 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center text-slate-400 text-[10px] font-black uppercase tracking-widest">
          <p>© 2026 Klinika Dentare Medident · Pejë, Kosovë. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="text-slate-400">Rr. Bajram Kelmendi, Pejë / Peja / Peć, 30000 Kosovo</span>
            <a href="tel:+38349272803" className="hover:text-blue-600">+383 49 272 803</a>
            <a href="https://wa.me/38349772307" target="_blank" rel="noopener" className="hover:text-blue-600">WhatsApp</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
