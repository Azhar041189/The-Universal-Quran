
import React, { useState, useCallback, useEffect } from 'react';

export const TasbihCounter: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [ripple, setRipple] = useState(false);

  const increment = useCallback(() => {
    setCount(prev => prev + 1);
    setRipple(true);
    setTimeout(() => setRipple(false), 300);
    if ('vibrate' in navigator) {
      navigator.vibrate(20);
    }
  }, []);

  const reset = () => {
    setCount(0);
    if ('vibrate' in navigator) navigator.vibrate([10, 30, 10]);
  };

  if (!isOpen) return null;

  const progress = (count % target) / target;

  return (
    <div className="fixed inset-0 z-[400] flex flex-col items-center justify-center bg-[#080c0a]/98 backdrop-blur-3xl animate-in fade-in duration-700">
      <button onClick={onClose} className="absolute top-12 right-12 w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="text-center space-y-2 mb-20">
        <h2 className="serif text-4xl font-black text-white">Sacred <span className="gradient-gold">Resonance</span></h2>
        <p className="text-[10px] uppercase tracking-[0.5em] text-amber-500/60 font-black">Digital Tasbih Protocol</p>
      </div>

      <div className="relative group cursor-pointer" onClick={increment}>
        {/* The Bead Container */}
        <div className={`relative w-64 h-64 rounded-full flex items-center justify-center transition-all duration-300 ${ripple ? 'scale-110' : 'scale-100'}`}>
          {/* Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="2" fill="transparent" className="text-white/5" />
            <circle 
              cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="4" fill="transparent" 
              className="text-amber-500 transition-all duration-500"
              strokeDasharray={2 * Math.PI * 120}
              strokeDashoffset={2 * Math.PI * 120 * (1 - progress)}
            />
          </svg>

          {/* Core Bead */}
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-gray-800 to-black shadow-[inset_0_4px_20px_rgba(255,255,255,0.05),0_20px_40px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center overflow-hidden border border-white/5">
            <div className={`absolute inset-0 bg-amber-500/5 transition-opacity duration-300 ${ripple ? 'opacity-100' : 'opacity-0'}`} />
            <span className="serif text-7xl font-black text-white tracking-tighter">{count}</span>
            <span className="text-[10px] uppercase tracking-[0.4em] text-gray-600 font-black mt-2">Cycles</span>
          </div>

          {/* Floating Haptic Particles */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(6)].map((_, i) => (
               <div key={i} className={`absolute w-1 h-1 bg-amber-500/40 rounded-full transition-all duration-1000 ${ripple ? 'scale-[3] opacity-0' : 'scale-100 opacity-20'}`} style={{
                 left: `${50 + 45 * Math.cos(i * Math.PI / 3)}%`,
                 top: `${50 + 45 * Math.sin(i * Math.PI / 3)}%`,
               }} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-20 flex gap-6">
        {[33, 99, 1000].map(val => (
          <button 
            key={val}
            onClick={(e) => { e.stopPropagation(); setTarget(val); }}
            className={`px-6 py-2 rounded-full border text-[9px] font-black tracking-widest uppercase transition-all ${target === val ? 'bg-amber-500 text-black border-amber-500' : 'bg-white/5 border-white/10 text-gray-500 hover:text-white'}`}
          >
            {val === 1000 ? '∞' : val}
          </button>
        ))}
        <button onClick={(e) => { e.stopPropagation(); reset(); }} className="px-6 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[9px] font-black tracking-widest uppercase hover:bg-red-500 hover:text-white">Reset</button>
      </div>

      <p className="mt-12 text-[9px] font-black uppercase tracking-[0.4em] text-gray-700 italic">Tap the heart of the resonance</p>
    </div>
  );
};
