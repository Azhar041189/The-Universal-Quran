
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

export const CalligraphyGallery: React.FC<{ surah: string; theme: string; gemini: GeminiService }> = ({ surah, theme, gemini }) => {
  const [loading, setLoading] = useState(false);
  const [art, setArt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const manifestArt = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = await gemini.generateCalligraphyArt(surah, theme);
      setArt(url);
      
      // Save to global archetypes
      const savedArch = localStorage.getItem('quran_archetypes');
      const archetypes = savedArch ? JSON.parse(savedArch) : [];
      localStorage.setItem('quran_archetypes', JSON.stringify([...archetypes, { id: Date.now(), surah, url, timestamp: Date.now(), isPro: true }]));
    } catch (err: any) {
      if (err.message === "KEY_REQUIRED") {
        await (window as any).aistudio?.openSelectKey();
        manifestArt();
      } else {
        setError("The synthesis requires a Pro API key.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reveal-up mt-24">
      <div className="glass-card holographic-border p-12 rounded-[4rem] text-center space-y-10 border-none relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.02] to-transparent pointer-events-none" />
        
        <div className="space-y-4">
           <h3 className="serif text-4xl md:text-5xl font-black text-white tracking-tighter">Calligraphy of <span className="gradient-gold">Light</span></h3>
           <p className="text-gray-500 text-lg font-light max-w-lg mx-auto leading-relaxed italic">Synthesize a 2K resolution sacred geometric archetype for your digital sanctuary.</p>
        </div>

        {art ? (
          <div className="relative group/art aspect-[9/16] max-w-xs mx-auto rounded-[2.5rem] overflow-hidden shadow-3xl">
            <img src={art} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/art:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
               <button onClick={() => setArt(null)} className="px-6 py-3 bg-white text-black font-black uppercase tracking-widest text-[9px] rounded-full">New Synthesis</button>
            </div>
          </div>
        ) : (
          <button 
            onClick={manifestArt}
            disabled={loading}
            className="group relative px-12 py-6 bg-white/[0.03] border border-white/10 rounded-[2rem] hover:border-amber-500 transition-all active:scale-95"
          >
            {loading ? (
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500 animate-pulse">Invoking Pro Engine...</span>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h14a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Manifest Calligraphy</span>
              </div>
            )}
          </button>
        )}

        <div className="pt-4 flex items-center justify-center gap-3">
           <span className="text-[8px] font-black uppercase tracking-widest text-gray-700">2K High Fidelity</span>
           <div className="w-1 h-1 bg-white/10 rounded-full" />
           <span className="text-[8px] font-black uppercase tracking-widest text-amber-500/60">Requires selected Key</span>
        </div>

        {error && <p className="text-red-500 text-[9px] font-black uppercase tracking-widest">{error}</p>}
      </div>
    </div>
  );
};
