
import React, { useState, useEffect, useMemo } from 'react';
import { GeminiService, CelestialAnchor } from '../services/geminiService';

export const CelestialNavigator: React.FC<{ isOpen: boolean; onClose: () => void; gemini: GeminiService; surahName: string }> = ({ isOpen, onClose, gemini, surahName }) => {
  const [anchors, setAnchors] = useState<CelestialAnchor[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<CelestialAnchor | null>(null);

  useEffect(() => {
    if (isOpen && surahName) {
      fetchCelestialData();
    }
  }, [isOpen, surahName]);

  const fetchCelestialData = async () => {
    setLoading(true);
    try {
      const data = await gemini.fetchCelestialContext(surahName);
      setAnchors(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const starPositions = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${1 + Math.random() * 3}px`,
      opacity: 0.1 + Math.random() * 0.5,
      animationDelay: `${Math.random() * 10}s`
    }));
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 md:p-8 animate-in zoom-in duration-1000">
      <div className="absolute inset-0 bg-[#020404]/98 backdrop-blur-3xl" onClick={onClose} />
      
      {/* Dynamic Star Field Background */}
      <div className="absolute inset-0 pointer-events-none">
        {starPositions.map(star => (
          <div 
            key={star.id}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              opacity: star.opacity,
              animationDelay: star.animationDelay
            }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-blue-500/5 mix-blend-screen opacity-20" />
      </div>

      <div className="relative w-full max-w-6xl h-[85vh] glass-card holographic-border rounded-[4rem] p-10 md:p-16 flex flex-col border-none overflow-hidden bg-black/40">
        
        <header className="flex justify-between items-center mb-12 relative z-10">
          <div className="space-y-2">
            <h2 className="serif text-4xl font-black text-white">Celestial <span className="gradient-gold">Navigator</span></h2>
            <p className="text-[9px] uppercase tracking-[0.6em] text-amber-500/60 font-black">Heavenly Signs in Surah {surahName}</p>
          </div>
          <button onClick={onClose} className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row gap-12 overflow-hidden relative z-10">
          {/* Left: Interactive Star Chamber */}
          <div className="flex-1 relative glass-card rounded-[3.5rem] bg-white/[0.01] border-white/5 flex items-center justify-center overflow-hidden">
             {loading ? (
                <div className="flex flex-col items-center gap-6">
                   <div className="w-16 h-16 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                   <p className="serif text-xl italic text-gray-500">Scanning the mansions of the stars...</p>
                </div>
             ) : anchors.length > 0 ? (
               <div className="relative w-full h-full">
                  {/* Decorative Orbit Rings */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-10">
                    <div className="w-[80%] h-[80%] rounded-full border border-white/20 animate-rotate-sacred duration-[60s]" />
                    <div className="w-[60%] h-[60%] rounded-full border border-white/10 animate-rotate-sacred duration-[100s] direction-reverse" />
                  </div>

                  {anchors.map((anchor, i) => {
                    const angle = (i / anchors.length) * Math.PI * 2;
                    const r = 35; // radius in percentage
                    const x = 50 + r * Math.cos(angle);
                    const y = 50 + r * Math.sin(angle);

                    return (
                      <button
                        key={i}
                        onClick={() => setActiveAnchor(anchor)}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-all duration-700 ${activeAnchor?.entity === anchor.entity ? 'scale-125 z-30' : 'hover:scale-110 z-20'}`}
                        style={{ left: `${x}%`, top: `${y}%` }}
                      >
                        <div className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 border ${
                          activeAnchor?.entity === anchor.entity ? 'bg-amber-500 border-amber-300 shadow-[0_0_50px_rgba(212,175,55,0.4)]' : 'bg-white/5 border-white/10'
                        }`}>
                          <div className={`w-2 h-2 rounded-full ${activeAnchor?.entity === anchor.entity ? 'bg-black animate-ping' : 'bg-amber-500 animate-pulse'}`} />
                          
                          {/* Label on Hover/Active */}
                          <div className={`absolute top-full mt-4 whitespace-nowrap text-[8px] font-black uppercase tracking-widest transition-opacity ${activeAnchor?.entity === anchor.entity ? 'opacity-100 text-amber-500' : 'opacity-0 group-hover:opacity-60 text-gray-400'}`}>
                            {anchor.entity}
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <div className="text-center space-y-2 opacity-20">
                        <span className="text-[7px] font-black uppercase tracking-[1.5em] text-white">Infinite Expanse</span>
                        <p className="serif text-sm italic">Signs for those who believe</p>
                     </div>
                  </div>
               </div>
             ) : (
               <div className="text-center p-12 opacity-30">
                  <p className="serif text-xl italic">No celestial anchors detected in these specific verses. The sky remains silent, waiting for reflection.</p>
               </div>
             )}
          </div>

          {/* Right: Cosmic Intelligence Sidebar */}
          <div className="w-full lg:w-[450px] flex flex-col">
            {activeAnchor ? (
              <div className="flex-1 glass-card p-12 rounded-[3.5rem] bg-amber-500/[0.02] border-amber-500/20 animate-in slide-in-from-right duration-700 overflow-y-auto scrollbar-thin flex flex-col">
                <div className="space-y-6 mb-10">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h4 className="text-[10px] uppercase tracking-[0.5em] text-amber-500/60 font-black">Celestial Body</h4>
                      <h3 className="serif text-4xl font-black text-white">{activeAnchor.entity}</h3>
                    </div>
                    <span className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-gray-500">{activeAnchor.verse_ref}</span>
                  </div>
                  <p className="text-xl text-gray-300 font-light italic leading-relaxed serif border-l-2 border-amber-500/20 pl-8">
                    {activeAnchor.significance}
                  </p>
                </div>

                <div className="flex-1 space-y-10">
                  <div className="space-y-4">
                    <h5 className="text-[9px] font-black uppercase tracking-[0.4em] text-blue-400/60">Scientific Echo</h5>
                    <div className="p-8 rounded-[2rem] bg-blue-500/[0.03] border border-blue-500/10">
                      <p className="text-sm text-gray-400 leading-relaxed font-medium">
                        {activeAnchor.scientific_echo}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[9px] font-black uppercase tracking-[0.4em] text-amber-500/60">Spiritual Reflection</h5>
                    <p className="text-lg text-gray-300 font-light italic leading-relaxed serif">
                      {activeAnchor.spiritual_reflection}
                    </p>
                  </div>
                </div>

                <button className="mt-10 w-full py-5 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl hover:brightness-110 active:scale-95 transition-all">
                  Align My Soul
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 opacity-30 border border-white/5 rounded-[3.5rem] bg-white/[0.01] border-dashed">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-700 mb-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" />
                </svg>
                <p className="serif text-xl italic font-light">Invoke the Navigator by selecting a star point on the left.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
