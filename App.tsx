
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { GeminiService } from './services/geminiService';
import { ContentResponse, ExperienceMode } from './types';
import { ExperienceToggle } from './components/ExperienceToggle';
import { ContentDisplay } from './components/ContentDisplay';
import { AmbientBackground } from './components/AmbientBackground';
import { SurahManifest } from './components/SurahManifest';
import { VoiceAssistant } from './components/VoiceAssistant';
import { Roadmap } from './components/Roadmap';
import { MobileNav } from './components/MobileNav';
import { ProfileDashboard } from './components/ProfileDashboard';
import { ReflectionPortal } from './components/ReflectionPortal';
import { SkeletonLoader } from './components/SkeletonLoader';
import { GlobalResonance } from './components/GlobalResonance';
import { InsightExplorer } from './components/InsightExplorer';
import { WisdomNodes } from './components/WisdomNodes';
import { TheSanctuary } from './components/TheSanctuary';
import { OracleChamber } from './components/OracleChamber';
import { CalligraphyGallery } from './components/CalligraphyGallery';
import { BreathingGuide } from './components/BreathingGuide';
import { TasbihCounter } from './components/TasbihCounter';
import { SacredNexus } from './components/SacredNexus';
import { ChronologicalLoom } from './components/ChronologicalLoom';
import { CelestialNavigator } from './components/CelestialNavigator';
import { SURAHS, SurahInfo } from './data/surahs';

export interface PlayerCommand {
  type: 'play' | 'pause' | 'skip';
  timestamp: number;
}

const INITIAL_DISPLAY_COUNT = 12;

const App: React.FC = () => {
  const [surah, setSurah] = useState('Al-Mulk');
  const [verses, setVerses] = useState('1-5');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<(ContentResponse & { surah_thematic_insight: string }) | null>(null);
  const [mode, setMode] = useState<ExperienceMode>('kids');
  const [playerCommand, setPlayerCommand] = useState<PlayerCommand | null>(null);
  const [isOracleOpen, setIsOracleOpen] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [isTasbihOpen, setIsTasbihOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);
  const [isNexusOpen, setIsNexusOpen] = useState(false);
  const [isLoomOpen, setIsLoomOpen] = useState(false);
  const [isCelestialOpen, setIsCelestialOpen] = useState(false);
  
  // Library State
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_DISPLAY_COUNT);

  const gemini = useMemo(() => new GeminiService(), []);
  const libraryRef = useRef<HTMLDivElement>(null);

  const selectedSurahInfo = useMemo(() => 
    SURAHS.find(s => s.name.toLowerCase() === (content?.meta?.surah || surah).toLowerCase()) || SURAHS[66]
  , [content, surah]);

  const filteredSurahs = useMemo(() => {
    return SURAHS.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toString() === searchQuery
    );
  }, [searchQuery]);

  const displayedSurahs = useMemo(() => 
    filteredSurahs.slice(0, visibleCount)
  , [filteredSurahs, visibleCount]);

  const handleSearch = useCallback(async (e?: React.FormEvent, customSurah?: string, customVerses?: string) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const result = await gemini.generateQuranicContent(customSurah || surah, customVerses || verses);
      setContent(result);
      if (customSurah) setSurah(customSurah);
      if (customVerses) setVerses(customVerses);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [surah, verses, gemini]);

  const onSelectSurah = (name: string) => {
    setSurah(name);
    setVerses('1-5');
    handleSearch(undefined, name, '1-5');
  };

  const loadMore = () => {
    setVisibleCount(prev => Math.min(prev + 12, filteredSurahs.length));
  };

  return (
    <div className="min-h-screen bg-[#080c0a] text-gray-100 pb-32 transition-colors duration-1000">
      <AmbientBackground />
      <VoiceAssistant gemini={gemini} onCommand={(action) => setPlayerCommand({ type: action, timestamp: Date.now() })} surahContext={selectedSurahInfo.name} />
      <BreathingGuide isOpen={isBreathingOpen} onClose={() => setIsBreathingOpen(false)} />
      <TasbihCounter isOpen={isTasbihOpen} onClose={() => setIsTasbihOpen(false)} />
      <SacredNexus isOpen={isNexusOpen} onClose={() => setIsNexusOpen(false)} gemini={gemini} />
      <ChronologicalLoom isOpen={isLoomOpen} onClose={() => setIsLoomOpen(false)} gemini={gemini} surahName={selectedSurahInfo.name} />
      <CelestialNavigator isOpen={isCelestialOpen} onClose={() => setIsCelestialOpen(false)} gemini={gemini} surahName={selectedSurahInfo.name} />
      <OracleChamber gemini={gemini} isOpen={isOracleOpen} onClose={() => setIsOracleOpen(false)} />
      <ReflectionPortal 
        isOpen={isJournalOpen} 
        onClose={() => setIsJournalOpen(false)} 
        gemini={gemini}
        onNavigate={(s) => { setIsJournalOpen(false); onSelectSurah(s); }}
      />
      <Roadmap isOpen={isRoadmapOpen} onClose={() => setIsRoadmapOpen(false)} />
      
      <header className="relative pt-16 pb-12 px-4 z-10 text-center reveal-up">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex justify-center flex-wrap gap-4 mb-8">
            <button onClick={() => setIsOracleOpen(true)} className="glass-card px-6 py-2 rounded-full border border-amber-500/10 text-amber-500 text-[8px] font-black uppercase tracking-widest hover:border-amber-500 transition-all flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
              The Oracle
            </button>
            <button onClick={() => setIsCelestialOpen(true)} className="glass-card px-6 py-2 rounded-full border border-blue-500/10 text-blue-400 text-[8px] font-black uppercase tracking-widest hover:border-blue-400 transition-all flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              Celestial
            </button>
            <button onClick={() => setIsLoomOpen(true)} className="glass-card px-6 py-2 rounded-full border border-amber-500/10 text-amber-300 text-[8px] font-black uppercase tracking-widest hover:border-amber-300 transition-all flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-300" />
              History
            </button>
            <button onClick={() => setIsNexusOpen(true)} className="glass-card px-6 py-2 rounded-full border border-emerald-500/10 text-emerald-400 text-[8px] font-black uppercase tracking-widest hover:border-emerald-400 transition-all flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Nexus
            </button>
            <button onClick={() => setIsTasbihOpen(true)} className="glass-card px-6 py-2 rounded-full border border-gray-500/10 text-amber-300 text-[8px] font-black uppercase tracking-widest hover:border-amber-300 transition-all">
              Tasbih
            </button>
            <button onClick={() => setIsBreathingOpen(true)} className="glass-card px-6 py-2 rounded-full border border-blue-500/10 text-blue-500 text-[8px] font-black uppercase tracking-widest hover:border-blue-500 transition-all">
              Breath
            </button>
            <button onClick={() => setIsJournalOpen(true)} className="glass-card px-6 py-2 rounded-full border border-gray-500/10 text-gray-400 text-[8px] font-black uppercase tracking-widest hover:border-white transition-all">
              Vault
            </button>
          </div>
          <h1 className="serif text-5xl md:text-7xl font-black tracking-tight text-white leading-[0.8]">
            Universal <span className="gradient-gold">Heartbeat</span>
          </h1>
        </div>
      </header>

      <main className="relative max-w-6xl mx-auto px-6 z-10">
        <section className="sticky top-6 z-50 mb-20 reveal-up">
          <form onSubmit={(e) => handleSearch(e)} className="glass-card holographic-border p-2 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-3">
            <input 
              value={surah} 
              onChange={(e) => setSurah(e.target.value)} 
              placeholder="Chapter Name" 
              className="bg-transparent border-none focus:ring-0 px-8 py-4 w-full text-xl font-bold text-white" 
            />
            <input 
              value={verses} 
              onChange={(e) => setVerses(e.target.value)} 
              placeholder="Verses" 
              className="bg-transparent border-none focus:ring-0 px-6 py-4 w-full md:w-32 text-xl font-bold text-amber-500 text-center" 
            />
            <button disabled={loading} className="w-full md:w-auto px-10 py-5 bg-gradient-to-br from-amber-400 to-amber-600 rounded-[1.8rem] text-black font-black uppercase tracking-widest text-[10px]">
              {loading ? "Invoking..." : "Initiate"}
            </button>
          </form>
        </section>

        {loading ? <SkeletonLoader /> : content ? (
          <div className="space-y-16">
            <ExperienceToggle mode={mode} setMode={setMode} />
            <SurahManifest surah={selectedSurahInfo} thematicInsight={content.surah_thematic_insight} gemini={gemini} />
            <ContentDisplay content={content} mode={mode} gemini={gemini} onNext={(r) => handleSearch(undefined, surah, r)} externalCommand={playerCommand} />
            <CalligraphyGallery surah={selectedSurahInfo.name} theme={content.surah_thematic_insight} gemini={gemini} />
            <GlobalResonance query={content.surah_thematic_insight} gemini={gemini} />
            <WisdomNodes gemini={gemini} />
            <div className="flex justify-center py-20">
               <button onClick={() => setContent(null)} className="text-[10px] font-black uppercase tracking-[0.6em] text-gray-700 hover:text-amber-500 transition-colors">Return to Compendium</button>
            </div>
          </div>
        ) : (
          <div className="space-y-24">
            <TheSanctuary onSelect={onSelectSurah} />
            
            <section ref={libraryRef} className="space-y-12 pb-20 reveal-up">
              <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-white/5 pb-8">
                <div className="space-y-2">
                   <h2 className="serif text-4xl font-black text-white">The <span className="gradient-gold">Compendium</span></h2>
                   <p className="text-[10px] uppercase tracking-[0.5em] text-gray-500 font-black">{filteredSurahs.length} Chapters Found</p>
                </div>
                <div className="w-full md:w-80 relative">
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setVisibleCount(INITIAL_DISPLAY_COUNT); }}
                    placeholder="Search revelation..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-3 text-sm focus:border-amber-500 transition-all font-medium"
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              {displayedSurahs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {displayedSurahs.map((s) => (
                    <button 
                      key={s.id} 
                      onClick={() => onSelectSurah(s.name)} 
                      className="glass-card p-8 rounded-[2rem] flex flex-col gap-4 border-none text-left group hover:scale-[1.05]"
                    >
                      <span className="text-amber-500/40 font-black text-3xl group-hover:text-amber-500 transition-colors">{s.id}</span>
                      <div className="space-y-1">
                        <h4 className="serif text-xl font-black text-white group-hover:text-amber-300 transition-colors">{s.name}</h4>
                        <p className="text-[9px] text-gray-600 font-black uppercase tracking-widest">{s.englishName}</p>
                      </div>
                      <div className="flex justify-between items-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <span className={`text-[7px] font-black uppercase px-2 py-1 rounded-md ${s.type === 'Meccan' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>{s.type}</span>
                         <span className="text-[7px] font-black uppercase text-gray-700">{s.totalVerses} Ayahs</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center opacity-40">
                   <p className="serif text-2xl italic font-light">No resonance found for "{searchQuery}"</p>
                </div>
              )}

              {visibleCount < filteredSurahs.length && (
                <div className="flex justify-center pt-10">
                   <button 
                    onClick={loadMore}
                    className="group relative px-12 py-6 glass-card rounded-[2rem] border-white/10 hover:border-amber-500 transition-all flex items-center gap-4 active:scale-95"
                   >
                     <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 group-hover:animate-spin">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                        </svg>
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Reveal More Chapters</span>
                   </button>
                </div>
              )}
            </section>
            
            <div className="text-center pb-20">
               <button onClick={() => setIsRoadmapOpen(true)} className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-700 hover:text-amber-500 transition-colors">View Vision Roadmap</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
