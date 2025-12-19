
import React, { useState, useEffect } from 'react';
import { GeminiService, TemporalContext } from '../services/geminiService';

export const ChronologicalLoom: React.FC<{ isOpen: boolean; onClose: () => void; gemini: GeminiService; surahName: string }> = ({ isOpen, onClose, gemini, surahName }) => {
  const [context, setContext] = useState<TemporalContext | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && surahName) {
      fetchChronology();
    }
  }, [isOpen, surahName]);

  const fetchChronology = async () => {
    setLoading(true);
    try {
      const data = await gemini.fetchTemporalContext(surahName);
      setContext(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-1000">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-3xl" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl h-[85vh] glass-card holographic-border rounded-[4rem] p-10 md:p-16 flex flex-col border-none overflow-hidden bg-[#0a0f0d]">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="h-full w-full" style={{ backgroundImage: 'linear-gradient(rgba(212,175,55,0.1) 1px, transparent 1px)', backgroundSize: '100% 80px' }} />
        </div>

        <header className="flex justify-between items-center mb-16 relative z-10">
          <div className="space-y-2">
            <h2 className="serif text-4xl font-black text-white">Chronological <span className="gradient-gold">Loom</span></h2>
            <p className="text-[9px] uppercase tracking-[0.6em] text-amber-500/60 font-black">Order of Descent & Seerah Sync</p>
          </div>
          <button onClick={onClose} className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center relative overflow-y-auto pr-4 scrollbar-thin">
          {loading ? (
            <div className="flex flex-col items-center gap-8">
               <div className="w-20 h-20 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
               <p className="serif text-xl italic text-gray-500 animate-pulse">Consulting the archives of time...</p>
            </div>
          ) : context ? (
            <div className="w-full space-y-20 animate-in slide-in-from-bottom-10 duration-1000">
              {/* The Central Thread Visual */}
              <div className="flex flex-col items-center gap-12 text-center">
                <div className="relative">
                   <div className="h-32 w-0.5 bg-gradient-to-b from-transparent via-amber-500 to-transparent" />
                   <div className="w-24 h-24 rounded-full bg-amber-500/10 border-4 border-amber-500/30 flex items-center justify-center shadow-2xl">
                      <span className="serif text-4xl font-black text-white">{context.chronological_order}</span>
                   </div>
                   <div className="absolute -right-32 top-1/2 -translate-y-1/2">
                      <p className="text-[8px] font-black uppercase tracking-[0.4em] text-amber-500/40">Descent Rank</p>
                   </div>
                </div>
                
                <div className="space-y-4 max-w-2xl">
                   <h3 className="text-[10px] uppercase tracking-[0.8em] text-gray-500 font-black">Revelation Era</h3>
                   <p className="serif text-3xl md:text-5xl font-black text-white tracking-tighter">{context.revelation_year}</p>
                   <p className="text-xl text-amber-500/80 font-medium italic serif tracking-tight">"{context.seerah_event}"</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-10">
                <div className="p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-4">
                  <h4 className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-600">Historical Significance</h4>
                  <p className="text-lg text-gray-300 font-light leading-relaxed serif italic">
                    {context.historical_significance}
                  </p>
                </div>
                <div className="p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-4">
                  <h4 className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-600">Emotional Landscape</h4>
                  <p className="text-lg text-gray-300 font-light leading-relaxed serif italic">
                    {context.emotional_landscape}
                  </p>
                </div>
              </div>

              <div className="text-center pb-20 opacity-30">
                 <p className="text-[8px] font-black uppercase tracking-[1em] text-white">Infinite Threads Converging</p>
              </div>
            </div>
          ) : (
             <div className="text-center space-y-4 opacity-30">
                <p className="serif text-2xl italic">Temporal void detected. Initiating link...</p>
             </div>
          )}
        </div>
        
        <div className="absolute bottom-10 left-10 right-10 flex justify-between items-center pointer-events-none opacity-20">
           <span className="text-[7px] font-black uppercase tracking-widest text-gray-500">Meccan Period</span>
           <div className="flex-1 mx-8 h-[1px] bg-white/10" />
           <span className="text-[7px] font-black uppercase tracking-widest text-gray-500">Medinan Period</span>
        </div>
      </div>
    </div>
  );
};
