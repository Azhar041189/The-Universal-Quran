
import React, { useState, useEffect } from 'react';

export const BreathingGuide: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setTimer(t => {
        if (phase === 'inhale' && t >= 4) { setPhase('hold'); return 0; }
        if (phase === 'hold' && t >= 4) { setPhase('exhale'); return 0; }
        if (phase === 'exhale' && t >= 8) { setPhase('inhale'); return 0; }
        return t + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, phase]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#080c0a]/95 backdrop-blur-2xl animate-in fade-in duration-1000">
      <button onClick={onClose} className="absolute top-12 right-12 w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="relative flex flex-col items-center gap-20">
        <div className="text-center space-y-4">
          <h2 className="serif text-5xl font-black text-white capitalize animate-pulse">{phase}</h2>
          <p className="text-[10px] uppercase tracking-[0.6em] text-amber-500 font-black">Sync with the Revelation</p>
        </div>

        <div className="relative w-80 h-80 flex items-center justify-center">
           {/* Breathing Geometry */}
           <div className={`absolute inset-0 rounded-full bg-amber-500/10 blur-3xl transition-transform duration-[4000ms] ${phase === 'inhale' ? 'scale-150' : phase === 'hold' ? 'scale-150' : 'scale-50'}`} />
           
           <div className={`relative w-40 h-40 border-2 border-amber-500/40 rounded-full flex items-center justify-center transition-all duration-[4000ms] ${phase === 'inhale' ? 'scale-[2.5] opacity-100' : phase === 'hold' ? 'scale-[2.5] opacity-50' : 'scale-75 opacity-20'}`}>
              <div className="w-4 h-4 bg-amber-500 rounded-full animate-ping" />
           </div>

           <div className="absolute inset-0 border border-white/5 rounded-full animate-rotate-sacred duration-[20s]" />
           <div className="absolute inset-8 border border-white/5 rounded-full animate-rotate-sacred duration-[30s] direction-reverse" />
        </div>

        <div className="flex gap-4">
           {[...Array(4)].map((_, i) => (
             <div key={i} className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${timer >= i && phase === 'inhale' ? 'bg-amber-500 scale-150' : 'bg-white/10'}`} />
           ))}
        </div>
      </div>
    </div>
  );
};
