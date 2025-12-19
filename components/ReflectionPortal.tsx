
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';

interface Reflection {
  id: string;
  surah: string;
  verses: string;
  note: string;
  timestamp: number;
}

interface SavedArchetype {
  id: string;
  surah: string;
  url: string;
  timestamp: number;
}

export const ReflectionPortal: React.FC<{ isOpen: boolean; onClose: () => void; gemini: GeminiService; onNavigate: (surah: string) => void }> = ({ isOpen, onClose, gemini, onNavigate }) => {
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [archetypes, setArchetypes] = useState<SavedArchetype[]>([]);
  const [activeTab, setActiveTab] = useState<'journal' | 'canvas'>('journal');
  const [analyzing, setAnalyzing] = useState(false);
  const [soulState, setSoulState] = useState<{ archetype: string, suggestion: string, surah: string, color: string } | null>(null);
  
  useEffect(() => {
    const savedRef = localStorage.getItem('quran_reflections');
    const savedArch = localStorage.getItem('quran_archetypes');
    if (savedRef) setReflections(JSON.parse(savedRef));
    if (savedArch) setArchetypes(JSON.parse(savedArch));
  }, [isOpen]);

  const analyzeSoul = async () => {
    if (reflections.length === 0) return;
    setAnalyzing(true);
    try {
      const state = await gemini.analyzeSoulState(reflections.map(r => r.note));
      setSoulState(state);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in slide-in-from-bottom duration-700">
      <div className="absolute inset-0 bg-[#080c0a]/98 backdrop-blur-3xl" onClick={onClose} />
      
      <div className="relative w-full max-w-5xl glass-card holographic-border rounded-[3.5rem] p-10 md:p-16 overflow-hidden max-h-[90vh] flex flex-col border-none">
        {soulState && (
          <div className="absolute inset-0 pointer-events-none opacity-20 blur-[100px] transition-all duration-[2s]" style={{ background: `radial-gradient(circle at center, ${soulState.color}, transparent)` }} />
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-8 relative z-10">
          <div className="space-y-2">
            <h2 className="serif text-5xl font-black text-white tracking-tighter">Heart <span className="gradient-gold">Journal</span></h2>
            <p className="text-[9px] uppercase tracking-[0.6em] text-amber-500/60 font-black">Spiritual Archive</p>
          </div>
          
          <div className="flex p-1 bg-white/5 rounded-full border border-white/10">
            <button 
              onClick={() => setActiveTab('journal')}
              className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'journal' ? 'bg-amber-500 text-black' : 'text-gray-500 hover:text-white'}`}
            >
              Etched Notes
            </button>
            <button 
              onClick={() => setActiveTab('canvas')}
              className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'canvas' ? 'bg-amber-500 text-black' : 'text-gray-500 hover:text-white'}`}
            >
              Sacred Canvas
            </button>
          </div>

          <div className="flex gap-4">
            {reflections.length > 0 && (
              <button 
                onClick={analyzeSoul}
                disabled={analyzing}
                className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center hover:bg-amber-500 hover:text-black transition-all group"
                title="AI Soul Mirror"
              >
                {analyzing ? (
                   <div className="w-4 h-4 border-2 border-amber-500/40 border-t-amber-500 rounded-full animate-spin" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" />
                  </svg>
                )}
              </button>
            )}
            <button onClick={onClose} className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-4 scrollbar-thin relative z-10">
          {soulState && (
            <div className="mb-12 p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/10 animate-in zoom-in duration-500">
               <div className="flex flex-col md:flex-row items-center gap-10">
                  <div className="w-32 h-32 rounded-full flex items-center justify-center border-4 border-dashed animate-rotate-sacred duration-[10s]" style={{ color: soulState.color }}>
                     <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center">
                        <span className="text-3xl">✨</span>
                     </div>
                  </div>
                  <div className="flex-1 space-y-4 text-center md:text-left">
                     <h4 className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-black">Soul Archetype Detected</h4>
                     <p className="serif text-3xl font-black text-white">{soulState.archetype}</p>
                     <p className="text-lg text-gray-400 italic font-light leading-relaxed">"{soulState.suggestion}"</p>
                     <button 
                      onClick={() => onNavigate(soulState.surah)}
                      className="px-6 py-3 bg-amber-500 text-black text-[9px] font-black uppercase tracking-widest rounded-xl hover:brightness-110"
                     >
                        Navigate to {soulState.surah}
                     </button>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'journal' ? (
            <div className="space-y-6">
              {reflections.length > 0 ? reflections.map((r) => (
                <div key={r.id} className="p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-amber-500/20 transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                      <h4 className="serif text-2xl font-black text-white">{r.surah}</h4>
                      <p className="text-[10px] text-amber-500/60 font-black uppercase tracking-widest">Ayahs {r.verses}</p>
                    </div>
                    <span className="text-[8px] text-gray-700 font-medium">
                      {new Date(r.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xl text-gray-300 font-light leading-relaxed italic serif">
                    "{r.note}"
                  </p>
                </div>
              )) : (
                <EmptyState icon="journal" />
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
               {archetypes.length > 0 ? archetypes.map((a) => (
                 <div key={a.id} className="group relative aspect-[4/5] rounded-[2.5rem] overflow-hidden border border-white/5 hover:border-amber-500/30 transition-all">
                    <img src={a.url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <h4 className="serif text-xl font-black text-white">{a.surah}</h4>
                      <p className="text-[8px] uppercase tracking-[0.4em] text-amber-500/60 font-black">{new Date(a.timestamp).toLocaleDateString()}</p>
                    </div>
                 </div>
               )) : (
                <div className="col-span-full">
                  <EmptyState icon="canvas" />
                </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const EmptyState: React.FC<{ icon: 'journal' | 'canvas' }> = ({ icon }) => (
  <div className="flex flex-col items-center justify-center h-full space-y-8 opacity-40 py-20">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      {icon === 'journal' ? (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h14a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      )}
    </svg>
    <p className="text-center text-lg font-light text-gray-500 max-w-sm serif italic">
      {icon === 'journal' ? 'No reflections have been etched into the digital scroll yet.' : 'The sacred canvas awaits your saved visions.'}
    </p>
  </div>
);
