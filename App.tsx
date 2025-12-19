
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
import { SacredPlaces } from './components/SacredPlaces';
import { InsightExplorer } from './components/InsightExplorer';
import { WisdomNodes } from './components/WisdomNodes';
import { TheSanctuary } from './components/TheSanctuary';
import { OracleChamber } from './components/OracleChamber';
import { SURAHS, SurahInfo } from './data/surahs';

const LANGUAGES = ['English', 'Arabic', 'Urdu', 'Hindi', 'French', 'Spanish', 'Malay', 'Turkish'];
const INITIAL_DISPLAY_COUNT = 12;

type SortOption = 'id-asc' | 'id-desc' | 'verses-asc' | 'verses-desc' | 'name-asc';
type FilterType = 'All' | 'Meccan' | 'Medinan';

export interface PlayerCommand {
  type: 'play' | 'pause' | 'skip';
  timestamp: number;
}

const App: React.FC = () => {
  const [surah, setSurah] = useState('Al-Mulk');
  const [verses, setVerses] = useState('1-5');
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<(ContentResponse & { surah_thematic_insight: string }) | null>(null);
  const [mode, setMode] = useState<ExperienceMode>('kids');
  const [error, setError] = useState<string | null>(null);
  const [playerCommand, setPlayerCommand] = useState<PlayerCommand | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('id-asc');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_DISPLAY_COUNT);
  
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  const [isOracleOpen, setIsOracleOpen] = useState(false);

  const searchFormRef = useRef<HTMLFormElement>(null);
  const libraryRef = useRef<HTMLElement>(null);

  const gemini = useMemo(() => new GeminiService(), []);

  const selectedSurahInfo = useMemo(() => {
    return SURAHS.find(s => s.name.toLowerCase() === (content?.meta?.surah || surah).toLowerCase()) || SURAHS[66];
  }, [content, surah]);

  const updateStats = useCallback((surahName: string, verseRange: string) => {
    const saved = localStorage.getItem('quran_user_stats');
    const stats = saved ? JSON.parse(saved) : { versesRead: 0, questsCompleted: 0, lastSurah: '', badges: [] };
    stats.questsCompleted += 1;
    stats.lastSurah = surahName;
    const [start, end] = verseRange.split('-').map(Number);
    if (!isNaN(start) && !isNaN(end)) stats.versesRead += (end - start + 1);
    localStorage.setItem('quran_user_stats', JSON.stringify(stats));
  }, []);

  const handleSearch = useCallback(async (e?: React.FormEvent, customSurah?: string, customVerses?: string) => {
    if (e) e.preventDefault();
    const targetSurah = customSurah || surah;
    const targetVerses = customVerses || verses;
    if (!targetSurah || !targetVerses) return;
    setLoading(true);
    setError(null);
    setShowSuggestions(false);
    try {
      const result = await gemini.generateQuranicContent(targetSurah, targetVerses, language);
      setContent(result);
      if (customSurah) setSurah(customSurah);
      if (customVerses) setVerses(customVerses);
      updateStats(targetSurah, targetVerses);
    } catch (err: any) {
      setError(err.message || 'Error occurred.');
    } finally {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [surah, verses, language, gemini, updateStats]);

  const handleNext = useCallback((nextRange: string) => {
    handleSearch(undefined, surah, nextRange);
  }, [surah, handleSearch]);

  const onSelectSurah = (name: string) => {
    setSurah(name);
    setVerses('1-5');
    handleSearch(undefined, name, '1-5');
  };

  const filteredAndSortedSurahs = useMemo(() => {
    let result = SURAHS.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.englishName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch && (filterType === 'All' || s.type === filterType);
    });
    result.sort((a, b) => {
      switch (sortBy) {
        case 'id-asc': return a.id - b.id;
        case 'id-desc': return b.id - a.id;
        default: return a.id - b.id;
      }
    });
    return result;
  }, [searchQuery, filterType, sortBy]);

  const displayedSurahs = useMemo(() => filteredAndSortedSurahs.slice(0, visibleCount), [filteredAndSortedSurahs, visibleCount]);

  return (
    <div className="min-h-screen bg-[#080c0a] text-gray-100 pb-32 md:pb-40 selection:bg-amber-500 selection:text-black transition-colors duration-1000 scroll-smooth">
      <AmbientBackground />
      <VoiceAssistant gemini={gemini} onCommand={(action) => setPlayerCommand({ type: action, timestamp: Date.now() })} surahContext={selectedSurahInfo.name} />
      
      <Roadmap isOpen={isRoadmapOpen} onClose={() => setIsRoadmapOpen(false)} />
      <ProfileDashboard isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      <ReflectionPortal isOpen={isJournalOpen} onClose={() => setIsJournalOpen(false)} />
      <InsightExplorer isOpen={isExplorerOpen} onClose={() => setIsExplorerOpen(false)} surah={selectedSurahInfo.name} gemini={gemini} />
      <OracleChamber gemini={gemini} isOpen={isOracleOpen} onClose={() => setIsOracleOpen(false)} />
      
      <MobileNav 
        onSearchClick={() => searchFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} 
        onLibraryClick={() => { setContent(null); setTimeout(() => libraryRef.current?.scrollIntoView({ behavior: 'smooth' }), 100); }} 
        onRoadmapClick={() => setIsRoadmapOpen(true)}
        isLibraryActive={!content}
      />

      <header className="relative pt-16 pb-12 px-4 z-10 text-center reveal-up">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex justify-center flex-wrap gap-4 mb-8">
            <button onClick={() => setIsOracleOpen(true)} className="glass-card px-6 py-2 rounded-full border border-amber-500/10 text-amber-500 text-[8px] font-black uppercase tracking-widest hover:border-amber-500 transition-all flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
              The Oracle
            </button>
            <button onClick={() => setIsJournalOpen(true)} className="glass-card px-6 py-2 rounded-full border border-blue-500/10 text-blue-500 text-[8px] font-black uppercase tracking-widest hover:border-blue-500 transition-all">
              Heart Journal
            </button>
          </div>
          <h1 className="serif text-5xl md:text-7xl font-black tracking-tight text-white leading-[0.8] mb-4">
            Universal <span className="gradient-gold">Heartbeat</span>
          </h1>
          <p className="text-gray-500 text-base md:text-lg font-light max-w-2xl mx-auto leading-relaxed border-t border-white/5 pt-6">
            Where your soul state meets <span className="text-white font-medium">Infinite Wisdom</span>.
          </p>
        </div>
      </header>

      <main className="relative max-w-6xl mx-auto px-6 z-10">
        <section ref={searchFormRef} className="sticky top-6 z-50 mb-20 reveal-up">
          <form onSubmit={(e) => handleSearch(e)} className="glass-card holographic-border p-2 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-3">
            <div className="flex-1 flex w-full flex-col md:flex-row group relative">
              <input value={surah} onChange={(e) => setSurah(e.target.value)} placeholder="Chapter" className="bg-transparent border-none focus:ring-0 px-8 py-4 w-full text-xl font-bold text-white" required />
              <input value={verses} onChange={(e) => setVerses(e.target.value)} placeholder="Verses" className="bg-transparent border-none focus:ring-0 px-6 py-4 w-full md:w-32 text-xl font-bold text-amber-500 text-center" required />
            </div>
            <button disabled={loading} className="w-full md:w-auto px-10 py-5 bg-gradient-to-br from-amber-400 to-amber-600 rounded-[1.8rem] text-black font-black uppercase tracking-widest text-[10px]">
              {loading ? "Harvesting..." : "Initiate Quest"}
            </button>
          </form>
        </section>

        {loading ? <SkeletonLoader /> : content ? (
          <div className="space-y-16">
            <ExperienceToggle mode={mode} setMode={setMode} />
            <SurahManifest surah={selectedSurahInfo} thematicInsight={content.surah_thematic_insight} gemini={gemini} />
            <ContentDisplay content={content} mode={mode} gemini={gemini} onNext={handleNext} externalCommand={playerCommand} />
            <WisdomNodes gemini={gemini} />
          </div>
        ) : (
          <div className="space-y-24">
            <TheSanctuary onSelect={onSelectSurah} />
            <section ref={libraryRef} className="space-y-12 reveal-up">
              <div className="glass-card p-10 rounded-[3rem] flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-none">
                <h2 className="serif text-3xl font-black text-white">The Compendium</h2>
                <div className="flex gap-4 flex-1 max-w-md">
                   <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." className="w-full bg-white/[0.04] border border-white/10 rounded-[1.5rem] px-8 py-4 text-sm font-bold" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {displayedSurahs.map((s, idx) => (
                  <button key={s.id} onClick={() => onSelectSurah(s.name)} className="glass-card p-8 rounded-[2rem] flex flex-col gap-4 border-none text-left group">
                    <span className="text-amber-500/40 font-black text-3xl group-hover:text-amber-500 transition-colors">{s.id}</span>
                    <h4 className="serif text-xl font-black text-white group-hover:text-amber-300 transition-colors">{s.name}</h4>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{s.englishName}</p>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
