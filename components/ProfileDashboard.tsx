
import React, { useState, useEffect } from 'react';

interface UserStats {
  versesRead: number;
  questsCompleted: number;
  lastSurah: string;
  badges: string[];
}

export const ProfileDashboard: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [stats, setStats] = useState<UserStats>({
    versesRead: 0,
    questsCompleted: 0,
    lastSurah: 'None',
    badges: []
  });

  useEffect(() => {
    const saved = localStorage.getItem('quran_user_stats');
    if (saved) setStats(JSON.parse(saved));
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in slide-in-from-right duration-700">
      <div className="absolute inset-0 bg-[#080c0a]/98 backdrop-blur-3xl" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl glass-card holographic-border rounded-[4rem] p-10 md:p-16 overflow-hidden shadow-[0_60px_120px_-30px_rgba(0,0,0,1)] border-none">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 space-y-12">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <h2 className="serif text-5xl font-black text-white tracking-tighter">Seeker <span className="gradient-gold">Profile</span></h2>
              <p className="text-[9px] uppercase tracking-[0.6em] text-amber-500/60 font-black">Spiritual Progress Manifest</p>
            </div>
            <button onClick={onClose} className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 space-y-2">
              <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-500">Verses Absorbed</span>
              <p className="text-4xl font-black text-white serif italic">{stats.versesRead}</p>
            </div>
            <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 space-y-2">
              <span className="text-[8px] font-black uppercase tracking-[0.4em] text-gray-500">Quests Initiated</span>
              <p className="text-4xl font-black text-white serif italic">{stats.questsCompleted}</p>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-black border-b border-white/5 pb-4">Illuminated Badges</h4>
            <div className="flex flex-wrap gap-4">
              {stats.badges.length > 0 ? stats.badges.map((b, i) => (
                <div key={i} className="px-6 py-3 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[9px] font-black uppercase tracking-widest">
                  {b}
                </div>
              )) : (
                <p className="text-gray-600 text-[10px] font-black uppercase tracking-[0.3em] italic">Begin your journey to earn celestial honors...</p>
              )}
            </div>
          </div>

          <div className="pt-8 flex gap-4">
            <button className="flex-1 py-5 rounded-[1.8rem] bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-all">
              Export Soul-Backup
            </button>
            <button className="flex-1 py-5 rounded-[1.8rem] bg-amber-500 text-black text-[10px] font-black uppercase tracking-widest shadow-xl shadow-amber-900/20 active:scale-95 transition-all">
              Share Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
