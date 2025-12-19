
import React from 'react';

const SOUL_STATES = [
  { id: 'grief', label: 'Grief', icon: '💧', color: 'text-blue-400', surah: 'Yusuf' },
  { id: 'anxiety', label: 'Anxiety', icon: '🌀', color: 'text-amber-400', surah: 'Ash-Sharh' },
  { id: 'awe', label: 'Awe', icon: '✨', color: 'text-emerald-400', surah: 'Ar-Rahman' },
  { id: 'longing', label: 'Longing', icon: '🌙', color: 'text-indigo-400', surah: 'Al-Isra' },
  { id: 'gratitude', label: 'Gratitude', icon: '☀️', color: 'text-yellow-400', surah: 'Al-Fatiha' },
  { id: 'fatigue', label: 'Fatigue', icon: '☁️', color: 'text-slate-400', surah: 'Al-Muzzammil' },
];

interface TheSanctuaryProps {
  onSelect: (surahName: string) => void;
}

export const TheSanctuary: React.FC<TheSanctuaryProps> = ({ onSelect }) => {
  return (
    <div className="space-y-10 reveal-up py-10">
      <div className="text-center space-y-2">
        <h3 className="serif text-3xl font-black text-white">The <span className="gradient-gold">Sanctuary</span></h3>
        <p className="text-[9px] uppercase tracking-[0.6em] text-gray-500 font-black">How does your soul feel?</p>
      </div>
      
      <div className="flex flex-wrap justify-center gap-6">
        {SOUL_STATES.map((state) => (
          <button
            key={state.id}
            onClick={() => onSelect(state.surah)}
            className="group relative w-32 h-32 glass-card rounded-[2.5rem] flex flex-col items-center justify-center gap-3 border-none hover:scale-110 active:scale-95 transition-all shadow-2xl"
          >
            <div className="absolute inset-0 bg-white/[0.01] rounded-[2.5rem] group-hover:bg-white/[0.05] transition-colors" />
            <span className="text-3xl filter grayscale group-hover:grayscale-0 transition-all">{state.icon}</span>
            <span className={`text-[10px] font-black uppercase tracking-widest ${state.color}`}>{state.label}</span>
            
            <div className={`absolute -inset-1 rounded-[2.5rem] border border-current opacity-0 group-hover:opacity-20 transition-opacity ${state.color}`} />
          </button>
        ))}
      </div>
    </div>
  );
};
