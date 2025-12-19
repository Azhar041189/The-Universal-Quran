
import React from 'react';

interface Milestone {
  phase: string;
  title: string;
  status: 'completed' | 'current' | 'upcoming';
  items: string[];
}

const MILESTONES: Milestone[] = [
  {
    phase: "Phases 1-6",
    title: "The Foundation & Synthesis",
    status: 'completed',
    items: ["AI Content Engine", "Sacred Topography", "Journal Archiving", "Mobile Mastery"]
  },
  {
    phase: "Phase 7",
    title: "Infinite Light",
    status: 'current',
    items: ["The Living Voice (Conversational Live API)", "Community Wisdom Nodes (Trend Mapping)"]
  },
  {
    phase: "Future",
    title: "Universal Heartbeat",
    status: 'upcoming',
    items: ["Real-time Multilingual Group Sessions", "Global Wisdom Oracle"]
  }
];

export const Roadmap: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-[#080c0a]/95 backdrop-blur-2xl" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl glass-card holographic-border rounded-[3rem] p-8 md:p-12 overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-12">
          <div className="space-y-2">
            <h2 className="serif text-4xl font-black text-white">Project <span className="gradient-gold">Vision</span></h2>
            <p className="text-[10px] uppercase tracking-[0.4em] text-amber-500 font-black">Roadmap to Universal Reach</p>
          </div>
          <button onClick={onClose} className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {MILESTONES.map((m, i) => (
            <div 
              key={i} 
              className={`p-8 rounded-[2rem] border transition-all duration-700 ${
                m.status === 'completed' ? 'bg-emerald-500/5 border-emerald-500/20' :
                m.status === 'current' ? 'bg-amber-500/10 border-amber-500/30 scale-105 shadow-2xl shadow-amber-900/20' :
                'bg-white/5 border-white/10 opacity-40'
              }`}
            >
              <div className="flex justify-between items-start mb-6">
                <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-500">{m.phase}</span>
                <span className={`text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                  m.status === 'completed' ? 'border-emerald-500/40 text-emerald-500' :
                  m.status === 'current' ? 'border-amber-500/40 text-amber-500 animate-pulse' :
                  'border-white/10 text-gray-600'
                }`}>
                  {m.status}
                </span>
              </div>
              <h3 className="serif text-2xl font-black text-white mb-4">{m.title}</h3>
              <ul className="space-y-3">
                {m.items.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm text-gray-400">
                    <div className={`w-1.5 h-1.5 rounded-full ${m.status === 'completed' ? 'bg-emerald-500' : m.status === 'current' ? 'bg-amber-500' : 'bg-gray-700'}`} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 p-8 rounded-[2rem] bg-amber-500/5 border border-amber-500/20 text-center">
          <p className="text-gray-400 text-sm font-light italic">
            "Phase 7: Infinite Light is active. You can now engage in real-time conversations with the Living Voice and explore the collective wisdom of the global community."
          </p>
        </div>
      </div>
    </div>
  );
};
