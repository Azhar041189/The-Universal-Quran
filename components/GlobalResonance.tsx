
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';

interface ResonanceResult {
  text: string;
  links: { uri: string; title: string }[];
}

export const GlobalResonance: React.FC<{ query: string; gemini: GeminiService }> = ({ query, gemini }) => {
  const [data, setData] = useState<ResonanceResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResonance = async () => {
      setLoading(true);
      try {
        const result = await gemini.searchGlobalResonance(query);
        setData(result);
      } catch (err) {
        console.error("Global Resonance fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResonance();
  }, [query, gemini]);

  return (
    <div className="reveal-up mt-24 mb-32">
      <div className="glass-card holographic-border p-12 rounded-[3.5rem] bg-blue-500/[0.02] border-blue-500/10 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] -mr-32 -mt-32" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
          <div className="space-y-2">
            <h2 className="serif text-4xl font-black text-white">Global <span className="text-blue-400">Resonance</span></h2>
            <p className="text-[9px] uppercase tracking-[0.6em] text-blue-500/60 font-black">Modern World Synapse</p>
          </div>
          <div className="px-6 py-2 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Live Search Grounding
          </div>
        </div>

        {loading ? (
          <div className="space-y-6 py-10 animate-pulse">
            <div className="h-4 w-full bg-white/5 rounded-full" />
            <div className="h-4 w-5/6 bg-white/5 rounded-full" />
            <div className="h-4 w-4/6 bg-white/5 rounded-full" />
          </div>
        ) : data ? (
          <div className="space-y-10">
            <p className="text-xl md:text-2xl text-gray-300 font-light leading-relaxed serif italic">
              {data.text}
            </p>
            
            {data.links.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-black">Verified Sources</h4>
                <div className="flex flex-wrap gap-4">
                  {data.links.map((link, i) => (
                    <a 
                      key={i} 
                      href={link.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-blue-400 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-xl"
                    >
                      {link.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-600 text-[10px] font-black uppercase tracking-widest text-center py-10">Resonance synthesis failed. Seekers continue.</p>
        )}
      </div>
    </div>
  );
};
