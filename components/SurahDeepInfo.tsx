
import React from 'react';
import { SurahInfo } from '../data/surahs';

interface SurahDeepInfoProps {
  surah: SurahInfo;
  thematicInsight?: string;
}

export const SurahDeepInfo: React.FC<SurahDeepInfoProps> = ({ surah, thematicInsight }) => {
  return (
    <div className="reveal-up mb-16 relative">
      <div className="glass-card holographic-border p-10 md:p-16 rounded-[3.5rem] overflow-hidden shadow-3xl">
        {/* Decorative Background ID */}
        <div className="absolute -left-12 -bottom-12 text-[15rem] font-black text-white/[0.015] serif italic select-none pointer-events-none transform -rotate-12">
          {surah.id}
        </div>

        <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-10">
            <div className="flex items-center gap-8">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-[2rem] bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black shadow-2xl transform rotate-3">
                <span className="serif text-3xl md:text-5xl font-black">{surah.id}</span>
              </div>
              <div className="space-y-1">
                <h2 className="serif text-4xl md:text-6xl font-black text-white tracking-tighter leading-none group">
                  {surah.name}
                  <div className="h-1 w-0 group-hover:w-full bg-amber-500/40 transition-all duration-700 rounded-full" />
                </h2>
                <p className="text-lg md:text-xl text-amber-500/50 font-light italic tracking-wide">{surah.englishName}</p>
              </div>
            </div>

            {thematicInsight && (
              <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/10 relative group overflow-hidden">
                <h4 className="text-[8px] uppercase tracking-[0.5em] text-amber-500 font-black mb-4 opacity-60">Thematic Archetype</h4>
                <p className="text-xl md:text-2xl text-gray-200 font-light leading-relaxed italic serif tracking-tight relative z-10">
                  {thematicInsight}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <div className="px-8 py-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-start gap-0.5 group hover:border-amber-500/30 transition-all">
                <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-500">Verses</span>
                <span className="text-2xl font-black text-white">{surah.totalVerses}</span>
              </div>
              <div className={`px-8 py-4 rounded-2xl border flex flex-col items-start gap-0.5 transition-all ${
                surah.type === 'Meccan' 
                  ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500' 
                  : 'bg-blue-500/5 border-blue-500/20 text-blue-500'
              }`}>
                <span className="text-[8px] font-black uppercase tracking-[0.4em] opacity-60">Revelation</span>
                <span className="text-sm font-black uppercase tracking-[0.1em]">{surah.type}</span>
              </div>
            </div>
          </div>

          <div className="relative group hidden lg:block">
            <div className="aspect-square w-full max-w-sm mx-auto rounded-[3.5rem] overflow-hidden glass-card holographic-border border-none relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-emerald-500/5 to-blue-500/5 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                 <p className="text-[8px] uppercase tracking-[0.6em] text-white/20 font-black leading-relaxed">
                   Archetypal Signature<br/>Surah {surah.id}
                 </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
