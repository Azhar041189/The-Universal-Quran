
import React from 'react';

interface MobileNavProps {
  onSearchClick: () => void;
  onLibraryClick: () => void;
  onRoadmapClick: () => void;
  isLibraryActive: boolean;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onSearchClick, onLibraryClick, onRoadmapClick, isLibraryActive }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-[80] md:hidden p-4 pb-8 bg-gradient-to-t from-[#080c0a] via-[#080c0a]/90 to-transparent">
      <div className="glass-card holographic-border rounded-full p-2 flex items-center justify-between shadow-3xl">
        <button 
          onClick={onLibraryClick}
          className={`flex-1 flex flex-col items-center py-2 transition-all ${isLibraryActive ? 'text-amber-500' : 'text-gray-500'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span className="text-[8px] font-black uppercase tracking-widest">Library</span>
        </button>

        <button 
          onClick={onSearchClick}
          className="w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center text-black shadow-2xl transform -translate-y-4 border-4 border-[#080c0a] active:scale-90 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>

        <button 
          onClick={onRoadmapClick}
          className="flex-1 flex flex-col items-center py-2 text-gray-500 hover:text-amber-500 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="text-[8px] font-black uppercase tracking-widest">Roadmap</span>
        </button>
      </div>
    </div>
  );
};
