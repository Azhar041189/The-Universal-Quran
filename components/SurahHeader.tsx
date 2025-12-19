
import React from 'react';
import { SurahInfo } from '../data/surahs';

interface SurahHeaderProps {
  surah: SurahInfo;
}

export const SurahHeader: React.FC<SurahHeaderProps> = ({ surah }) => {
  return (
    <div className="reveal-up mb-12 relative">
      <div className="glass-card holographic-border p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
        {/* Background ID */}
        <div className="absolute -left-6 -bottom-6 text-[12rem] font-black text-white/[0.02] serif italic select-none pointer-events-none">
          {surah.id}
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
          <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black shadow-xl transform rotate-2">
            <span className="serif text-3xl font-black">{surah.id}</span>
          </div>
          
          <div className="space-y-1">
            <h2 className="serif text-3xl md:text-5xl font-black text-white tracking-tighter leading-none">
              {surah.name}
            </h2>
            <p className="text-lg md:text-xl text-amber-500/60 font-light italic tracking-wide">
              {surah.englishName}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap justify-center gap-3 md:flex-col md:items-end">
          <div className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-500">Verses</span>
            <span className="text-xl font-black text-white">{surah.totalVerses}</span>
          </div>
          <div className={`px-6 py-2 rounded-xl border flex items-center gap-3 ${
            surah.type === 'Meccan' 
              ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500' 
              : 'bg-blue-500/5 border-blue-500/20 text-blue-500'
          }`}>
            <span className="text-xs font-black uppercase tracking-widest">{surah.type}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
