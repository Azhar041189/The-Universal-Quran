
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';

interface Landmark {
  title: string;
  uri: string;
  description?: string;
}

export const SacredNexus: React.FC<{ isOpen: boolean; onClose: () => void; gemini: GeminiService }> = ({ isOpen, onClose, gemini }) => {
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [loading, setLoading] = useState(false);
  const [globalTheme, setGlobalTheme] = useState<string>('Patience');
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    if (isOpen) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.warn("Location access denied. Using global nexus.")
      );
      fetchNexusData();
    }
  }, [isOpen]);

  const fetchNexusData = async () => {
    setLoading(true);
    try {
      const resonance = await gemini.searchGlobalResonance("Current spiritual trends and positive humanitarian news");
      const places = await gemini.searchSacredPlaces("Historic mosques and spiritual landmarks", userLocation?.lat, userLocation?.lng);
      
      // Extract links from resonance to populate landmarks for this demo
      const mappedLandmarks = resonance.links.map(l => ({
        title: l.title,
        uri: l.uri
      }));
      setLandmarks(mappedLandmarks);
      setGlobalTheme(resonance.text.split('.')[0] || 'Universal Peace');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[500] flex flex-col bg-[#080c0a] animate-in fade-in zoom-in duration-700">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-amber-500/10" />
        <div className="h-full w-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      <header className="relative z-10 p-8 flex justify-between items-center border-b border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="space-y-1">
          <h2 className="serif text-3xl font-black text-white">The Sacred <span className="gradient-gold">Nexus</span></h2>
          <p className="text-[9px] uppercase tracking-[0.6em] text-emerald-500 font-black">Communal Synchronicity Engine</p>
        </div>
        <button onClick={onClose} className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      <main className="flex-1 relative flex flex-col lg:flex-row overflow-hidden">
        {/* Left: The Global Heartbeat */}
        <div className="flex-1 p-8 lg:p-16 flex flex-col items-center justify-center text-center space-y-12 relative">
          <div className="relative">
            <div className="w-64 h-64 rounded-full border border-emerald-500/20 animate-ping absolute inset-0" />
            <div className="w-64 h-64 rounded-full bg-gradient-to-br from-emerald-500/5 to-amber-500/5 backdrop-blur-3xl flex items-center justify-center border border-white/10 shadow-3xl">
              <div className="space-y-2">
                <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400">Current Pulse</span>
                <p className="serif text-4xl font-black text-white px-4">{globalTheme}</p>
              </div>
            </div>
          </div>
          
          <div className="max-w-md space-y-6">
             <h3 className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-black">Global Inquiry</h3>
             <p className="text-xl text-gray-300 font-light italic leading-relaxed serif">
               "How does the concept of 'Divine Light' manifest in your daily struggle for justice?"
             </p>
             <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-black transition-all">
               Add Your Resonance
             </button>
          </div>
        </div>

        {/* Right: The Map Sidebar */}
        <div className="w-full lg:w-[450px] bg-black/60 backdrop-blur-2xl border-l border-white/5 flex flex-col">
          <div className="p-8 border-b border-white/5">
            <h4 className="text-[10px] uppercase tracking-[0.4em] text-amber-500 font-black mb-2">Stations of Light</h4>
            <p className="text-xs text-gray-500">Spiritual landmarks within your resonance field.</p>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="h-32 rounded-3xl bg-white/5 animate-pulse" />
              ))
            ) : landmarks.length > 0 ? (
              landmarks.map((l, i) => (
                <a 
                  key={i} 
                  href={l.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                    </span>
                    <span className="text-[7px] font-black uppercase tracking-widest text-gray-600">Active Node</span>
                  </div>
                  <h5 className="serif text-xl font-black text-white group-hover:text-emerald-300 transition-colors">{l.title}</h5>
                  <p className="mt-2 text-[9px] font-black uppercase tracking-widest text-gray-500">Explore Grounded Wisdom</p>
                </a>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-center opacity-30 p-12">
                 <p className="serif text-lg italic">Searching the global topography for spiritual resonance...</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="p-6 bg-black border-t border-white/5 text-center">
        <p className="text-[8px] font-black uppercase tracking-[0.6em] text-gray-700">Powered by Gemini 2.5 Maps Grounding • Phase 11 Active</p>
      </footer>
    </div>
  );
};
