
import React, { useState, useEffect } from 'react';
import { SurahInfo } from '../data/surahs';
import { GeminiService } from '../services/geminiService';

interface SurahManifestProps {
  surah: SurahInfo;
  thematicInsight: string;
  gemini: GeminiService;
}

export const SurahManifest: React.FC<SurahManifestProps> = ({ surah, thematicInsight, gemini }) => {
  const [visualArchetype, setVisualArchetype] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const fetchArchetype = async () => {
      setLoading(true);
      try {
        const prompt = `A grand, cinematic visual archetype for Surah ${surah.name}. Core theme: ${thematicInsight}. Style: Sacred abstract art, celestial lighting, gold and deep emerald hues, high contrast chiaroscuro. No human faces.`;
        const imageUrl = await gemini.generateImage(prompt);
        setVisualArchetype(imageUrl);
      } catch (error) {
        console.error("Failed to generate Surah Archetype:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArchetype();
    setIsSaved(false);
  }, [surah.id, thematicInsight, gemini]);

  const saveToCanvas = () => {
    if (!visualArchetype || isSaved) return;
    const savedArch = localStorage.getItem('quran_archetypes');
    const archetypes = savedArch ? JSON.parse(savedArch) : [];
    
    const newEntry = {
      id: `${surah.id}-${Date.now()}`,
      surah: surah.name,
      url: visualArchetype,
      timestamp: Date.now()
    };
    
    localStorage.setItem('quran_archetypes', JSON.stringify([...archetypes, newEntry]));
    setIsSaved(true);
  };

  return (
    <div className="reveal-up mb-20 relative group">
      <div className="glass-card holographic-border p-1 md:p-1.5 rounded-[4rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.9)] border-none">
        <div className="bg-[#0a0f0d] rounded-[3.8rem] p-10 md:p-16 relative overflow-hidden">
          
          <div className="absolute -right-20 -top-20 text-[25rem] font-black text-white/[0.01] serif italic select-none pointer-events-none transform rotate-12 group-hover:rotate-0 transition-transform duration-[3s]">
            {surah.id}
          </div>

          <div className="grid lg:grid-cols-12 gap-16 items-center relative z-10">
            <div className="lg:col-span-7 space-y-12">
              <div className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-1 bg-gradient-to-r from-amber-500 to-transparent rounded-full" />
                  <span className="text-[10px] font-black uppercase tracking-[0.8em] text-amber-500/60">Revelation Manifest</span>
                </div>
                
                <div className="flex flex-col gap-2">
                  <h2 className="serif text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.85]">
                    {surah.name}
                  </h2>
                  <p className="text-2xl md:text-3xl font-light italic text-gray-500 serif lowercase tracking-tight">
                    — {surah.englishName}
                  </p>
                </div>
              </div>

              <div className="p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 shadow-inner relative overflow-hidden group/insight">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.03] to-transparent opacity-0 group-hover/insight:opacity-100 transition-opacity duration-1000" />
                <h4 className="text-[9px] font-black uppercase tracking-[0.5em] text-amber-500 mb-6 flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Thematic Essence
                </h4>
                <p className="text-2xl md:text-3xl text-gray-200 font-light leading-snug italic serif tracking-tight relative z-10">
                  {thematicInsight}
                </p>
              </div>

              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex flex-col">
                  <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-600 mb-2">Total Ayahs</span>
                  <div className="px-8 py-3 rounded-2xl bg-white/5 border border-white/10 text-xl font-black text-white shadow-xl">
                    {surah.totalVerses}
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-600 mb-2">Origin Site</span>
                  <div className={`px-8 py-3 rounded-2xl border text-xl font-black uppercase tracking-widest shadow-xl ${
                    surah.type === 'Meccan' 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                  }`}>
                    {surah.type}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="aspect-[4/5] w-full rounded-[3.5rem] overflow-hidden glass-card holographic-border border-none relative group/img shadow-2xl">
                {loading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-slate-900/40">
                    <div className="w-10 h-10 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                    <span className="text-[8px] font-black uppercase tracking-[0.5em] text-amber-500 animate-pulse">Synthesizing Archetype</span>
                  </div>
                ) : visualArchetype ? (
                  <>
                    <img 
                      src={visualArchetype} 
                      className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-[15s] ease-out brightness-90 group-hover/img:brightness-110" 
                      alt="Surah Archetype" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                    
                    {/* Archiving Trigger */}
                    <button 
                      onClick={saveToCanvas}
                      className={`absolute top-6 right-6 p-4 rounded-2xl backdrop-blur-xl border transition-all z-20 ${isSaved ? 'bg-emerald-500 border-emerald-400 text-black' : 'bg-black/40 border-white/10 text-white hover:bg-black/60'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                      {isSaved && <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[7px] font-black uppercase tracking-widest text-emerald-400">Etched</span>}
                    </button>

                    <div className="absolute bottom-10 left-10 right-10 flex items-center justify-between pointer-events-none">
                      <div className="flex flex-col">
                        <span className="text-[7px] font-black uppercase tracking-[0.5em] text-white/40 mb-1">Visual Signature</span>
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">Divine Archetype {surah.id}</span>
                      </div>
                      <div className="w-8 h-8 rounded-full border border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-center">
                        <div className="w-1 h-1 bg-amber-500 rounded-full animate-ping" />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center p-12 text-center">
                    <p className="text-gray-600 text-[10px] font-black uppercase tracking-widest leading-relaxed">
                      Archaeology of the Unseen...<br/>Failed to render.
                    </p>
                  </div>
                )}
              </div>
              
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-amber-500 rounded-[2rem] flex items-center justify-center text-black shadow-[0_20px_40px_rgba(212,175,55,0.4)] transform -rotate-12 group-hover:rotate-0 transition-transform duration-700">
                <span className="serif text-4xl font-black">{surah.id}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
