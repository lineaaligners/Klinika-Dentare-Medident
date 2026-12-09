import React from 'react';
import { Phone, MessageCircle, Calendar } from 'lucide-react';

interface MobileBottomBarProps {
  lang: 'en' | 'sq';
  onBookClick: () => void;
}

const MobileBottomBar: React.FC<MobileBottomBarProps> = ({ lang, onBookClick }) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[100] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="bg-slate-950/85 backdrop-blur-2xl rounded-full border border-white/10 p-1.5 shadow-2xl flex items-center justify-between gap-1.5">
        <a 
          href="tel:+38349272803" 
          className="flex-1 bg-white/10 active:bg-white/15 text-white rounded-full py-2.5 flex items-center justify-center gap-1.5 transition-all duration-200"
        >
          <Phone size={16} className="text-blue-500" />
          <span className="text-[13px] font-semibold">{lang === 'en' ? 'Call' : 'Telefono'}</span>
        </a>

        <a 
          href="https://wa.me/38349772307" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex-1 bg-white/10 active:bg-white/15 text-white rounded-full py-2.5 flex items-center justify-center gap-1.5 transition-all duration-200"
        >
          <MessageCircle size={16} className="text-green-500" />
          <span className="text-[13px] font-semibold">WhatsApp</span>
        </a>

        <button 
          onClick={onBookClick}
          className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white rounded-full py-2.5 flex items-center justify-center gap-1.5 transition-all duration-200 shadow-lg shadow-blue-600/30 active:scale-[0.97]"
        >
          <Calendar size={16} />
          <span className="text-[13px] font-semibold">{lang === 'en' ? 'Book Now' : 'Rezervo Tani'}</span>
        </button>
      </div>
      
    </div>
  );
};

export default MobileBottomBar;
