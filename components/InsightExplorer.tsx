
import React, { useState, useEffect, useRef } from 'react';
import { GeminiService } from '../services/geminiService';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const InsightExplorer: React.FC<{ surah: string; gemini: GeminiService; isOpen: boolean; onClose: () => void }> = ({ surah, gemini, isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !chatRef.current) {
      chatRef.current = gemini.createInsightChat(surah);
    }
  }, [isOpen, surah, gemini]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: userText });
      setMessages(prev => [...prev, { role: 'model', text: response.text }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [...prev, { role: 'model', text: "Forgive me, my neural circuits encountered a void. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-xl z-[110] p-4 md:p-8 animate-in slide-in-from-right duration-500">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-3xl -z-10" onClick={onClose} />
      
      <div className="h-full glass-card holographic-border rounded-[3rem] p-8 md:p-10 flex flex-col shadow-[0_50px_100px_rgba(0,0,0,1)] border-none">
        <div className="flex justify-between items-center mb-8 pb-8 border-b border-white/5">
          <div className="space-y-1">
            <h2 className="serif text-3xl font-black text-white">Insight <span className="gradient-gold">Explorer</span></h2>
            <p className="text-[9px] uppercase tracking-[0.4em] text-amber-500/60 font-black">Deep Dive: Surah {surah}</p>
          </div>
          <button onClick={onClose} className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-thin">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-10 space-y-6 opacity-40">
              <div className="w-20 h-20 rounded-[2rem] bg-amber-500/10 flex items-center justify-center text-amber-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="serif text-xl italic font-light">Ask any question about these verses. Our AI Tafsir engine awaits.</p>
            </div>
          )}
          
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-6 rounded-[2rem] ${
                m.role === 'user' 
                  ? 'bg-amber-500 text-black rounded-tr-none font-bold' 
                  : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-none font-light italic serif text-lg leading-relaxed'
              }`}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] rounded-tl-none flex gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="mt-8 relative">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Seek wisdom..."
            className="w-full bg-white/5 border border-white/10 rounded-[2rem] px-8 py-5 text-sm focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500/60 transition-all placeholder:text-gray-700 font-bold pr-20"
          />
          <button 
            type="submit"
            disabled={loading}
            className="absolute right-2 top-2 bottom-2 w-16 bg-amber-500 rounded-[1.5rem] flex items-center justify-center text-black shadow-lg hover:brightness-110 active:scale-95 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};
