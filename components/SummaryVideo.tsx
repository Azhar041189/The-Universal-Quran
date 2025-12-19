
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';

interface SummaryVideoProps {
  prompt: string;
  gemini: GeminiService;
}

const REASSURING_MESSAGES = [
  "Gathering celestial light...",
  "Drafting the topography of the unseen...",
  "Synthesizing divine archetypes...",
  "Weaving the tapestry of revelation...",
  "Infusing visual depth with spiritual wisdom...",
  "Almost there. The vision is crystallizing..."
];

export const SummaryVideo: React.FC<SummaryVideoProps> = ({ prompt, gemini }) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    let interval: number;
    if (loading) {
      interval = window.setInterval(() => {
        setMessageIndex(prev => (prev + 1) % REASSURING_MESSAGES.length);
      }, 15000); // Change message every 15 seconds
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = await gemini.generateSummaryVideo(prompt);
      setVideoUrl(url);
    } catch (err: any) {
      if (err.message === "KEY_REQUIRED") {
        setError("Cinematic summaries require a selected API key.");
        await (window as any).aistudio?.openSelectKey();
        // Proceeding immediately after openSelectKey as per race-condition instructions
        handleGenerate(); 
      } else if (err.message === "KEY_PERMISSION_DENIED") {
        setError("This feature requires a paid project API key. Please re-select.");
        await (window as any).aistudio?.openSelectKey();
      } else {
        setError("The synthesis was interrupted. Please try again.");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  if (videoUrl) {
    return (
      <div className="relative rounded-[2.5rem] overflow-hidden glass-card holographic-border shadow-2xl aspect-video mb-16 animate-in fade-in zoom-in duration-[1.5s] border-none group/video">
        <video src={videoUrl} controls autoPlay className="w-full h-full object-cover brightness-105" />
        <div className="absolute top-6 left-6 bg-black/60 backdrop-blur-xl px-4 py-2 rounded-full border border-white/10 text-[9px] font-black uppercase tracking-[0.4em] text-amber-500 shadow-xl opacity-0 group-hover/video:opacity-100 transition-opacity">
          Sacred Synthesis
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass-card holographic-border p-16 md:p-24 rounded-[3rem] mb-16 text-center space-y-12 shadow-3xl overflow-hidden relative border-none min-h-[400px] flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-[#080c0a]/60 backdrop-blur-sm" />
        <div className="relative z-10 space-y-8 animate-in fade-in zoom-in duration-1000">
          <div className="relative w-32 h-32 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-amber-500/10 border-t-amber-500 animate-spin" />
            <div className="absolute inset-4 rounded-full border border-amber-500/5 animate-ping opacity-30" />
            <div className="absolute inset-0 flex items-center justify-center">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-amber-500/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
               </svg>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="serif text-2xl font-black text-white italic tracking-tight animate-pulse">
              {REASSURING_MESSAGES[messageIndex]}
            </h3>
            <p className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-black">
              Generating 1080p Cinematic Summary...
            </p>
          </div>
          <p className="text-gray-600 text-[9px] font-medium leading-relaxed max-w-xs mx-auto italic">
            This process involves deep visual synthesis and may take 1-2 minutes. Please remain centered.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card holographic-border p-12 md:p-16 rounded-[3rem] mb-16 text-center space-y-8 group border-dashed border-amber-500/20 border-2 hover:border-amber-500/40 transition-all shadow-xl overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.01] to-transparent pointer-events-none" />
      <div className="w-24 h-24 bg-amber-500/10 rounded-[2rem] flex items-center justify-center mx-auto group-hover:scale-105 transition-all shadow-xl relative z-10">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      </div>
      <div className="space-y-3 relative z-10">
        <h3 className="serif text-3xl md:text-4xl font-black text-white tracking-tighter">Visual Essence</h3>
        <p className="text-gray-500 text-base font-light max-w-md mx-auto leading-relaxed">Invoke the Veo engine for a cinematic 1080p meditation on these verses.</p>
      </div>
      <button
        onClick={handleGenerate}
        className="px-10 py-5 bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-black font-black uppercase tracking-[0.2em] text-[10px] rounded-[1.8rem] shadow-xl transition-all active:scale-92 relative z-10 group-hover:shadow-amber-500/20"
      >
        Initiate Cinematic Synthesis
      </button>
      <div className="pt-4 flex items-center justify-center gap-3 relative z-10">
         <span className="text-[8px] font-black uppercase tracking-widest text-gray-700">Powered by Veo 3.1</span>
         <div className="w-1 h-1 bg-white/10 rounded-full" />
         <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-[8px] font-black uppercase tracking-widest text-amber-500/60 hover:text-amber-500 transition-colors">Billing Required</a>
      </div>
      {error && (
        <div className="mt-4 p-4 rounded-2xl bg-red-500/5 border border-red-500/20 animate-in slide-in-from-top-4">
           <p className="text-red-400 text-[10px] font-black tracking-widest uppercase text-center">{error}</p>
        </div>
      )}
    </div>
  );
};
