
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';

interface WisdomNode {
  theme: string;
  description: string;
  resonance_level: number;
}

export const WisdomNodes: React.FC<{ gemini: GeminiService }> = ({ gemini }) => {
  const [nodes, setNodes] = useState<WisdomNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeNode, setActiveNode] = useState<WisdomNode | null>(null);

  useEffect(() => {
    const fetchNodes = async () => {
      setLoading(true);
      try {
        const data = await gemini.fetchWisdomNodes();
        setNodes(data);
      } catch (e) {
        console.error("Wisdom Nodes failed", e);
      } finally {
        setLoading(false);
      }
    };
    fetchNodes();
  }, [gemini]);

  if (loading) return null;

  return (
    <div className="reveal-up mt-32 relative py-20 overflow-hidden">
      <div className="text-center mb-16 space-y-4">
        <h2 className="serif text-4xl font-black text-white">Wisdom <span className="gradient-gold">Nodes</span></h2>
        <p className="text-[10px] uppercase tracking-[0.6em] text-gray-500 font-black">Collective Spiritual Pulse</p>
      </div>

      <div className="relative h-[400px] max-w-4xl mx-auto flex items-center justify-center">
        {/* Connection Lines (Aesthetic) */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 800 400">
            <path d="M200,100 L400,200 L600,100 M400,200 L400,350 M100,250 L400,200 L700,250" fill="none" stroke="currentColor" strokeWidth="1" className="text-amber-500 animate-pulse" />
          </svg>
        </div>

        {nodes.map((node, i) => {
          const angle = (i / nodes.length) * Math.PI * 2;
          const radius = 150 + Math.random() * 50;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;

          return (
            <button
              key={i}
              onClick={() => setActiveNode(node)}
              className="absolute group transition-all duration-700 hover:scale-125 z-20"
              style={{ transform: `translate(${x}px, ${y}px)` }}
            >
              <div className={`rounded-full flex items-center justify-center border transition-all duration-500 ${
                activeNode?.theme === node.theme ? 'bg-amber-500 border-amber-400 shadow-[0_0_30px_rgba(212,175,55,0.6)]' : 'bg-white/5 border-white/10 hover:border-amber-500/50'
              }`}
              style={{ width: `${40 + node.resonance_level / 2}px`, height: `${40 + node.resonance_level / 2}px` }}
              >
                 <div className="w-1 h-1 bg-white rounded-full animate-ping opacity-40" />
              </div>
              <span className="absolute top-full mt-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-black uppercase tracking-[0.3em] text-gray-400 group-hover:text-amber-500 transition-colors">
                {node.theme}
              </span>
            </button>
          );
        })}

        {activeNode && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="glass-card p-10 rounded-[3rem] border-amber-500/20 max-w-xs text-center space-y-4 animate-in zoom-in fade-in duration-500 pointer-events-auto shadow-3xl">
              <h4 className="serif text-2xl font-black text-amber-500">{activeNode.theme}</h4>
              <p className="text-sm font-light text-gray-300 leading-relaxed italic italic">"{activeNode.description}"</p>
              <div className="flex items-center justify-center gap-4 pt-4">
                 <div className="h-0.5 w-12 bg-white/10" />
                 <span className="text-[8px] font-black uppercase tracking-widest text-amber-500/60">Pulse: {activeNode.resonance_level}%</span>
                 <div className="h-0.5 w-12 bg-white/10" />
              </div>
              <button onClick={() => setActiveNode(null)} className="text-[8px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors mt-4">Dismiss Node</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
