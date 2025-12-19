
import React from 'react';
import { ExperienceMode } from '../types';

interface ExperienceToggleProps {
  mode: ExperienceMode;
  setMode: (mode: ExperienceMode) => void;
}

export const ExperienceToggle: React.FC<ExperienceToggleProps> = ({ mode, setMode }) => {
  return (
    <div className="flex p-1.5 glass-card rounded-[2rem] max-w-[320px] mx-auto mb-16 relative ring-1 ring-white/5 shadow-2xl overflow-hidden active:scale-95 transition-transform duration-300">
      <div 
        className={`absolute top-1.5 bottom-1.5 w-[47%] bg-gradient-to-br from-amber-400 to-amber-600 rounded-[1.8rem] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] z-0 shadow-[0_4px_15px_rgba(212,175,55,0.4)] ${
          mode === 'kids' ? 'left-1.5' : 'left-[51.5%]'
        }`}
      />
      <button
        onClick={() => setMode('kids')}
        className={`flex-1 py-3 px-6 rounded-full text-xs font-black uppercase tracking-[0.15em] transition-all duration-500 z-10 relative ${
          mode === 'kids' ? 'text-black' : 'text-gray-500 hover:text-gray-300'
        }`}
      >
        <span className={mode === 'kids' ? 'scale-110 inline-block transition-transform duration-500' : ''}>
          Little Hearts
        </span>
      </button>
      <button
        onClick={() => setMode('adults')}
        className={`flex-1 py-3 px-6 rounded-full text-xs font-black uppercase tracking-[0.15em] transition-all duration-500 z-10 relative ${
          mode === 'adults' ? 'text-black' : 'text-gray-500 hover:text-gray-300'
        }`}
      >
        <span className={mode === 'adults' ? 'scale-110 inline-block transition-transform duration-500' : ''}>
          Deep Souls
        </span>
      </button>
    </div>
  );
};
