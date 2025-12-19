
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';

export const OracleChamber: React.FC<{ gemini: GeminiService; isOpen: boolean; onClose: () => void }> = ({ gemini, isOpen, onClose }) => {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;
    
    setIsThinking(true);
    setResponse(null);
    try {
      const result = await gemini.askOracle(input);
      setResponse(result);
    } catch (err) {
      setResponse("The Oracle encountered a veil. Please try again.");
    } finally {
      setIsThinking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-700">
      <div className="absolute inset-0 bg-[#080c0a]/98 backdrop-blur-3xl" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl glass-card holographic-border rounded-[4rem] p-10 md:p-16 flex flex-col shadow-[0_100px_200px_rgba(0,0,0,1)] border-none h-[85vh]">
        <div className="flex justify-between items-center mb-10">
          <div className="space-y-1">
            <h2 className="serif text-4xl font-black text-white">The <span className="gradient-gold">Oracle</span></h2>
            <p className="text-[9px] uppercase tracking-[0.6em] text-amber-500 font-black">Chamber of Deep Insight</p>
          </div>
          <button onClick={onClose} className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-10 pr-4 scrollbar-thin">
          {isThinking ? (
            <div className="flex flex-col items-center justify-center h-full space-y-12">
               <div className="relative w-32 h-32">
                  <div className="absolute inset-0 border-4 border-amber-500/10 border-t-amber-500 rounded-full animate-spin" />
                  <div className="absolute inset-4 border-2 border-white/5 border-b-amber-500/40 rounded-full animate-spin direction-reverse duration-[2s]" />
               </div>
               <div className="text-center space-y-4">
                  <p className="serif text-2xl text-gray-400 italic animate-pulse">Consulting the linguistic roots and archetypal patterns...</p>
                  <p className="text-[10px] uppercase tracking-[0.5em] text-gray-600 font-black">Thinking Budget: 16k Tokens Active</p>
               </div>
            </div>
          ) : response ? (
            <div className="animate-in fade-in slide-in-from-bottom-10 duration-1000 space-y-8">
               <div className="p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 shadow-inner">
                  <p className="text-2xl text-gray-200 font-light leading-relaxed serif italic whitespace-pre-wrap">
                    {response}
                  </p>
               </div>
               <button onClick={() => setResponse(null)} className="text-[10px] font-black uppercase tracking-widest text-amber-500 hover:text-white transition-colors">Begin New Inquiry</button>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-10 opacity-60">
               <div className="w-24 h-24 bg-amber-500/10 rounded-[2.5rem] flex items-center justify-center text-amber-500 shadow-2xl">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                 </svg>
               </div>
               <div className="space-y-4 max-w-lg">
                 <h3 className="serif text-3xl font-black text-white">Ask the Unaskable</h3>
                 <p className="text-lg text-gray-500 font-light leading-relaxed italic">
                   "The Oracle uses advanced reasoning to explore the intersections of revelation, psychology, and personal growth."
                 </p>
               </div>
            </div>
          )}
        </div>

        {!response && !isThinking && (
          <form onSubmit={handleInquiry} className="mt-10 relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="What weighs upon your heart?"
              className="w-full bg-white/5 border border-white/10 rounded-[2.5rem] px-12 py-7 text-xl focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500/60 transition-all placeholder:text-gray-800 text-white font-medium pr-24 shadow-2xl"
            />
            <button 
              type="submit"
              className="absolute right-3 top-3 bottom-3 w-20 bg-amber-500 rounded-[2rem] flex items-center justify-center text-black shadow-xl hover:brightness-110 active:scale-90 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
