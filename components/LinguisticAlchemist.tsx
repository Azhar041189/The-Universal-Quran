
import React, { useState, useEffect } from 'react';
import { GeminiService, RootInsight } from '../services/geminiService';

export const LinguisticAlchemist: React.FC<{ isOpen: boolean; onClose: () => void; gemini: GeminiService; verseText: string }> = ({ isOpen, onClose, gemini, verseText }) => {
  const [insights, setInsights] = useState<RootInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeRoot, setActiveRoot] = useState<RootInsight | null>(null);

  useEffect(() => {
    if (isOpen && verseText) {
      handleDeconstruction();
    }
  }, [isOpen, verseText]);

  const handleDeconstruction = async () => {
    setLoading(true);
    try {
      const data = await gemini.alchemyzeVerse(verseText);
      setInsights(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 md:p-8 animate-in slide-in-from-top duration-700">
      <div className="absolute inset-0 bg-[#080c0a]/98 backdrop-blur-3xl" onClick={onClose} />
      
      <div className="relative w-full max-w-6xl h-[85vh] glass-card holographic-border rounded-[4rem] p-10 md:p-16 flex flex-col border-none overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 blur-[120px] -mr-32 -mt-32 pointer-events-none" />

        <header className="flex justify-between items-center mb-12 relative z-10">
          <div className="space-y-2">
            <h2 className="serif text-4xl font-black text-white">Linguistic <span className="gradient-gold">Alchemy</span></h2>
            <p className="text-[9px] uppercase tracking-[0.6em] text-amber-500/60 font-black">Deconstructing the Eternal Seed</p>
          </div>
          <button onClick={onClose} className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row gap-12 overflow-hidden relative z-10">
          {/* Left: Root Orbs */}
          <div className="flex-1 flex flex-col gap-6">
            <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 italic font-light text-gray-400 serif text-lg mb-4">
              "{verseText}"
            </div>
            
            <div className="flex-1 overflow-y-auto pr-4 scrollbar-thin grid grid-cols-1 sm:grid-cols-2 gap-6">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <div key={i} className="h-48 rounded-[2.5rem] bg-white/5 animate-pulse" />
                ))
              ) : insights.map((insight, i) => (
                <button 
                  key={i} 
                  onClick={() => setActiveRoot(insight)}
                  className={`p-10 rounded-[2.5rem] border text-left transition-all group ${activeRoot?.root === insight.root ? 'bg-amber-500/10 border-amber-500 shadow-2xl' : 'bg-white/[0.02] border-white/10 hover:border-amber-500/30'}`}
                >
                  <div className="flex justify-between items-center mb-6">
                    <span className="serif text-4xl font-black text-white">{insight.root}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-500/40">The Seed</span>
                  </div>
                  <h4 className="text-xl font-black text-white mb-1">{insight.word}</h4>
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">{insight.transliteration}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Alchemy Breakdown */}
          <div className="w-full lg:w-[450px] flex flex-col">
            {activeRoot ? (
              <div className="flex-1 glass-card p-12 rounded-[3.5rem] bg-amber-500/[0.02] border-amber-500/20 animate-in zoom-in duration-500 flex flex-col">
                <div className="text-center space-y-4 mb-10">
                  <div className="w-24 h-24 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto border-4 border-amber-500/20 animate-rotate-sacred duration-[20s]">
                    <span className="serif text-5xl font-black text-amber-500">{activeRoot.root}</span>
                  </div>
                  <div>
                    <h3 className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-black">Spiritual Etymology</h3>
                    <p className="serif text-2xl font-black text-white">{activeRoot.primary_meaning}</p>
                  </div>
                </div>

                <div className="flex-1 space-y-8 overflow-y-auto pr-4 scrollbar-thin">
                  <div className="space-y-3">
                    <h5 className="text-[8px] font-black uppercase tracking-[0.4em] text-amber-500/60">The Alchemy</h5>
                    <p className="text-lg text-gray-300 font-light italic leading-relaxed serif border-l-2 border-amber-500/20 pl-6">
                      {activeRoot.spiritual_alchemy}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[8px] font-black uppercase tracking-[0.4em] text-amber-500/60">Semantic Branches</h5>
                    <div className="flex flex-wrap gap-2">
                      {activeRoot.related_concepts.map((concept, i) => (
                        <span key={i} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest text-gray-400">
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button className="mt-10 w-full py-5 bg-amber-500 text-black font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl hover:brightness-110 active:scale-95 transition-all">
                  Etch Into Garden
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 opacity-30 border border-white/5 rounded-[3.5rem] bg-white/[0.01] border-dashed">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-gray-700 mb-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a2 2 0 00-1.96 1.414l-.727 2.903a2 2 0 01-3.568 0l-.727-2.903a2 2 0 00-1.96-1.414l-2.387.477a2 2 0 00-1.022.547l2.261 2.261a2 2 0 002.828 0l6.788-6.788a2 2 0 000-2.828l-2.261-2.261z" />
                </svg>
                <p className="serif text-xl italic">Select a root orb to perform the alchemical breakdown.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
