
import React, { useState, useEffect } from 'react';
import { ContentResponse, ExperienceMode, StorySegment } from '../types';
import { GeminiService } from '../services/geminiService';
import { AudioPlayer } from './AudioPlayer';
import { SummaryVideo } from './SummaryVideo';
import { LinguisticAlchemist } from './LinguisticAlchemist';
import { PlayerCommand } from '../App';

interface ContentDisplayProps {
  content: ContentResponse;
  mode: ExperienceMode;
  gemini: GeminiService;
  onNext: (range: string) => void;
  externalCommand: PlayerCommand | null;
}

const StorySegmentView: React.FC<{ segment: StorySegment; gemini: GeminiService }> = ({ segment, gemini }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchImg = async () => {
      setLoading(true);
      try {
        const url = await gemini.generateImage(segment.visual_prompt);
        setImage(url);
      } catch (e) {
        console.error("Segment image failed", e);
      } finally {
        setLoading(false);
      }
    };
    fetchImg();
  }, [segment, gemini]);

  return (
    <div className="space-y-8 stagger-item">
      <div className="relative aspect-[16/10] w-full rounded-[2.5rem] overflow-hidden glass-card holographic-border shadow-2xl border-none">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/[0.02]">
            <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
          </div>
        ) : image ? (
          <img src={image} className="w-full h-full object-cover transition-transform duration-[10s] hover:scale-110" alt="Story Illustration" />
        ) : (
          <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center text-[10px] text-gray-500 font-black uppercase tracking-widest">Awaiting Visualization...</div>
        )}
      </div>
      <div className="space-y-4 px-4 text-center">
        <p className="text-2xl md:text-3xl font-light italic text-gray-100 serif leading-relaxed">
          {segment.text}
        </p>
        {segment.text_urdu && (
          <p className="text-xl md:text-2xl font-medium text-amber-500/80 leading-relaxed dir-rtl">
            {segment.text_urdu}
          </p>
        )}
      </div>
    </div>
  );
};

export const ContentDisplay: React.FC<ContentDisplayProps> = ({ content, mode, gemini, onNext, externalCommand }) => {
  const [adultImage, setAdultImage] = useState<string | null>(null);
  const [loadingAdultImage, setLoadingAdultImage] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [isAlchemistOpen, setIsAlchemistOpen] = useState(false);

  useEffect(() => {
    const fetchAdultImage = async () => {
      if (mode === 'adults') {
        setLoadingAdultImage(true);
        try {
          const imgUrl = await gemini.generateImage(content.content_adults.visual_prompt_ai);
          setAdultImage(imgUrl);
        } catch (error) {
          console.error("Adult image failed", error);
        } finally {
          setLoadingAdultImage(false);
        }
      }
    };
    fetchAdultImage();
    setQuizAnswered(false);
  }, [mode, content, gemini]);

  const renderKidsContent = () => {
    return (
      <div className="space-y-24">
        {/* Recitation Section */}
        <div className="flex flex-col items-center gap-10">
          <p className="text-amber-500 font-black uppercase tracking-[0.5em] text-[10px]">Heart Synchronization</p>
          <AudioPlayer 
            text={content.content_kids.story_segments.map(s => s.text).join(' ')} 
            textUrdu={content.content_kids.story_segments.map(s => s.text_urdu || '').join(' ')}
            defaultVoice="Kore" 
            gemini={gemini} 
            externalCommand={externalCommand} 
          />
        </div>

        {/* Story Chapters */}
        <div className="space-y-32">
          {content.content_kids.story_segments.map((segment, idx) => (
            <StorySegmentView key={idx} segment={segment} gemini={gemini} />
          ))}
        </div>

        {/* Interactive Conclusion */}
        <div className="max-w-2xl mx-auto space-y-12">
          <div className="p-12 glass-card rounded-[3rem] border-amber-500/20 bg-amber-500/[0.03] text-center space-y-8 shadow-2xl border-none">
            <div className="w-20 h-20 bg-amber-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-lg rotate-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-[10px] uppercase tracking-[0.6em] text-amber-500 font-black">Today's Sacred Quest</h3>
            <p className="text-3xl font-black text-white italic leading-tight">
              {content.content_kids.interactive_action}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderAdultsContent = () => {
    return (
      <div className="space-y-32">
        <LinguisticAlchemist 
          isOpen={isAlchemistOpen} 
          onClose={() => setIsAlchemistOpen(false)} 
          gemini={gemini} 
          verseText={content.content_adults.translation_meaning} 
        />

        {/* Divine Recitation & Meaning */}
        <div className="space-y-12">
          <div className="flex flex-col items-center gap-10">
            <p className="text-amber-500 font-black uppercase tracking-[0.5em] text-[10px]">The Sacred Frequency</p>
            <AudioPlayer 
              text={content.content_adults.translation_meaning} 
              textUrdu={content.content_adults.translation_meaning_urdu}
              defaultVoice="Zephyr" 
              gemini={gemini} 
              externalCommand={externalCommand} 
            />
          </div>
          <div className="glass-card p-12 md:p-20 rounded-[4rem] border-none text-center space-y-10 relative overflow-hidden bg-white/[0.01]">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-24 bg-amber-500/40 rounded-full" />
            <div className="space-y-8">
              <p className="text-2xl md:text-3xl font-light text-white italic serif leading-relaxed">
                {content.content_adults.translation_meaning}
              </p>
              <button 
                onClick={() => setIsAlchemistOpen(true)}
                className="inline-flex items-center gap-4 px-8 py-3 bg-amber-500/10 border border-amber-500/20 rounded-full text-[9px] font-black uppercase tracking-widest text-amber-500 hover:bg-amber-500 hover:text-black transition-all group"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 group-hover:bg-black animate-pulse" />
                Alchemical Breakdown
              </button>
              {content.content_adults.translation_meaning_urdu && (
                <p className="text-xl md:text-2xl font-medium text-amber-500/60 leading-relaxed italic dir-rtl">
                  {content.content_adults.translation_meaning_urdu}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Historical Context & Imagery */}
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="serif text-4xl md:text-6xl font-black tracking-tighter text-white leading-tight">
                {content.content_adults.title}
              </h2>
              <div className="h-1.5 w-32 bg-gradient-to-r from-amber-500 to-transparent rounded-full" />
            </div>
            <p className="text-xl text-gray-400 leading-relaxed font-light italic border-l-2 border-amber-500/20 pl-8">
              {content.content_adults.historical_context}
            </p>
          </div>
          <div className="relative rounded-[3.5rem] overflow-hidden glass-card shadow-2xl border-none aspect-[4/5] bg-white/[0.02]">
            {loadingAdultImage ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div>
              </div>
            ) : adultImage ? (
              <img src={adultImage} className="w-full h-full object-cover contrast-125 brightness-75 hover:brightness-100 transition-all duration-1000" alt="Adult Insight" />
            ) : null}
          </div>
        </div>

        {/* Reflection Spectrum */}
        <div className="space-y-16">
          <div className="text-center space-y-2">
            <h3 className="text-[10px] uppercase tracking-[0.8em] text-amber-500 font-black">Reflection Spectrum</h3>
            <p className="text-gray-500 text-sm font-light serif italic">Contemplate the layers of wisdom</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {content.content_adults.reflection_points.map((point, i) => (
              <div key={i} className="glass-card p-10 rounded-[3rem] border-white/5 hover:border-amber-500/20 transition-all group hover:scale-[1.02] shadow-xl relative overflow-hidden border-none bg-white/[0.01]">
                <div className="text-5xl text-white/5 font-black serif italic mb-6 group-hover:text-amber-500/10 transition-colors">0{i + 1}</div>
                <p className="text-xl text-gray-300 leading-relaxed font-light group-hover:text-white transition-colors">{point}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Historical Nuance Card */}
        <div className="p-12 glass-card rounded-[3.5rem] bg-blue-500/[0.02] border-none text-center space-y-4">
          <p className="text-[10px] uppercase tracking-[0.6em] text-blue-400 font-black">Historical Nuance</p>
          <p className="text-2xl text-blue-100 font-light italic leading-relaxed tracking-tight">{content.did_you_know}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 relative group/content">
      {/* Intro Video - Remains at top for both modes */}
      <SummaryVideo prompt={content.summary_video_prompt} gemini={gemini} />

      <div className="space-y-32 mb-40">
        {mode === 'kids' ? renderKidsContent() : renderAdultsContent()}
      </div>

      {/* Advance Navigation Button - Now integrated at the bottom of the content flow */}
      <div className="flex flex-col items-center gap-20 py-20 border-t border-white/5">
        <div className="space-y-4 text-center">
           <p className="text-[10px] uppercase tracking-[0.8em] text-gray-700 font-black italic">{content.engagement.cliffhanger_text}</p>
           <div className={`inline-block p-10 glass-card rounded-[3rem] transition-all duration-1000 border-none ${quizAnswered ? 'bg-emerald-500/[0.05]' : 'bg-white/[0.01]'}`}>
              <p className="text-xl md:text-2xl text-gray-400 italic serif mb-8">"{content.engagement.quiz_question}"</p>
              {!quizAnswered ? (
                 <button 
                  onClick={() => setQuizAnswered(true)}
                  className="px-8 py-4 border border-white/10 rounded-full text-[9px] font-black uppercase tracking-widest text-amber-500 hover:bg-amber-500 hover:text-black transition-all"
                 >
                   Etch Insight Into Heart
                 </button>
              ) : (
                 <div className="text-emerald-500 font-black uppercase tracking-[0.4em] text-[9px] animate-bounce">Wisdom Locked.</div>
              )}
           </div>
        </div>

        <button 
          onClick={() => onNext(content.meta.next_verse_range)}
          className="group relative px-16 py-8 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 rounded-[2.5rem] text-black font-black uppercase tracking-[0.3em] text-[12px] shadow-[0_30px_60px_-15px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95 transition-all flex items-center gap-6"
        >
          <span>Advance Revelation</span>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-2 transition-transform" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
};
