
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService, VoiceName } from '../services/geminiService';
import { PlayerCommand } from '../App';

interface AudioPlayerProps {
  text: string;
  textUrdu?: string;
  defaultVoice: VoiceName;
  gemini: GeminiService;
  externalCommand?: PlayerCommand | null;
}

const VOICES: { id: VoiceName; label: string; desc: string }[] = [
  { id: 'Zephyr', label: 'Warm', desc: 'Friendly & Clear' },
  { id: 'Kore', label: 'Soft', desc: 'Gentle & Magical' },
  { id: 'Charon', label: 'Deep', desc: 'Resonant & Solemn' },
  { id: 'Puck', label: 'Lively', desc: 'High Energy' },
  { id: 'Fenrir', label: 'Venerable', desc: 'Mature & Profound' },
];

const CelestialVisualizer: React.FC<{ isPlaying: boolean }> = ({ isPlaying }) => {
  return (
    <div className={`absolute -inset-20 flex items-center justify-center pointer-events-none transition-opacity duration-1000 ${isPlaying ? 'opacity-100' : 'opacity-0'}`}>
      <div className="relative w-64 h-64">
        {[...Array(3)].map((_, i) => (
          <div 
            key={i}
            className={`absolute inset-0 rounded-full border border-amber-500/10 ${isPlaying ? 'animate-ping' : ''}`}
            style={{ animationDuration: `${3 + i}s`, animationDelay: `${i * 0.5}s` }}
          />
        ))}
        <div className={`absolute inset-0 rounded-full border border-amber-500/5 ${isPlaying ? 'animate-rotate-sacred duration-[20s]' : ''}`}
             style={{ backgroundImage: 'radial-gradient(circle, rgba(212,175,55,0.05) 0%, transparent 70%)' }} />
      </div>
    </div>
  );
};

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ text, textUrdu, defaultVoice, gemini, externalCommand }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>(defaultVoice);
  const [showPicker, setShowPicker] = useState(false);
  const [audioLang, setAudioLang] = useState<'en' | 'ur'>('en');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  const decodeAudioData = async (data: ArrayBuffer, ctx: AudioContext): Promise<AudioBuffer> => {
    const safeLength = data.byteLength - (data.byteLength % 2);
    const dataInt16 = new Int16Array(data.slice(0, safeLength));
    const numChannels = 1;
    const sampleRate = 24000;
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const handleToggle = async (forceAction?: 'play' | 'pause') => {
    const action = forceAction || (isPlaying ? 'pause' : 'play');

    if (action === 'pause') {
      if (sourceRef.current) {
        try { sourceRef.current.stop(); } catch (e) {}
        sourceRef.current = null;
      }
      setIsPlaying(false);
      return;
    }

    if (isPlaying) return;

    setLoading(true);
    setError(null);
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const targetText = audioLang === 'ur' && textUrdu ? textUrdu : text;
      const audioBufferData = await gemini.generateSpeech(targetText, selectedVoice);
      const audioBuffer = await decodeAudioData(audioBufferData, audioContextRef.current);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsPlaying(false);
      
      sourceRef.current = source;
      source.start(0);
      setIsPlaying(true);
    } catch (err: any) {
      console.error("Audio player error:", err);
      setError("Celestial voice is currently unavailable. Synthesis failed.");
      setTimeout(() => setError(null), 6000);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalCommand) {
      if (externalCommand.type === 'play') handleToggle('play');
      if (externalCommand.type === 'pause') handleToggle('pause');
    }
  }, [externalCommand]);

  return (
    <div className="relative flex flex-col gap-6 items-center w-full max-w-md mx-auto">
      <CelestialVisualizer isPlaying={isPlaying} />
      
      <div className="flex flex-col items-center gap-4 z-10 w-full">
        {textUrdu && (
          <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 w-32">
            <button 
              onClick={() => { setAudioLang('en'); if(isPlaying) handleToggle('pause'); }}
              className={`flex-1 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${audioLang === 'en' ? 'bg-amber-500 text-black shadow-lg' : 'text-gray-500 hover:text-white'}`}
            >
              EN
            </button>
            <button 
              onClick={() => { setAudioLang('ur'); if(isPlaying) handleToggle('pause'); }}
              className={`flex-1 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${audioLang === 'ur' ? 'bg-amber-500 text-black shadow-lg' : 'text-gray-500 hover:text-white'}`}
            >
              UR
            </button>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleToggle()}
            disabled={loading}
            className={`group relative flex items-center space-x-6 px-10 py-5 rounded-[2rem] transition-all duration-500 shadow-2xl overflow-hidden active:scale-95 magnetic-btn border ${
              isPlaying 
                ? 'bg-amber-500 text-black border-amber-400 shadow-[0_0_40px_rgba(212,175,55,0.4)]' 
                : 'bg-white/5 hover:bg-white/10 text-amber-500 border-white/10'
            }`}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
            ) : isPlaying ? (
              <div className="flex items-end space-x-1 h-5 relative z-10">
                {[0.2, 0.5, 0.3, 0.7, 0.4].map((d, i) => (
                  <div 
                    key={i} 
                    className="w-[3px] bg-black rounded-full wave-bar"
                    style={{ height: `${20 + Math.random() * 80}%`, animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 relative z-10" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            )}
            
            <span className="font-black text-[10px] uppercase tracking-[0.3em] relative z-10">
              {loading ? "Synthesis..." : isPlaying ? "Silence Voyage" : `Hear in ${audioLang === 'ur' ? 'Urdu' : 'English'}`}
            </span>
          </button>

          <button
            onClick={() => setShowPicker(!showPicker)}
            className={`p-5 rounded-[1.5rem] border transition-all duration-500 ${
              showPicker ? 'bg-amber-500 border-amber-500 text-black' : 'bg-white/5 border-white/10 text-gray-500 hover:text-amber-500'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>
        </div>
      </div>

      {showPicker && (
        <div className="absolute bottom-full mb-24 left-1/2 -translate-x-1/2 w-72 glass-card p-4 rounded-[2.5rem] shadow-3xl border border-white/10 animate-in fade-in slide-in-from-bottom-6 duration-300 z-[100]">
          <p className="px-4 py-2 text-[8px] font-black uppercase tracking-[0.5em] text-gray-600 mb-3">Reciter Profiles</p>
          <div className="space-y-1.5">
            {VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setSelectedVoice(v.id);
                  setShowPicker(false);
                  if (isPlaying) handleToggle('pause');
                }}
                className={`w-full text-left px-5 py-4 rounded-2xl transition-all flex items-center justify-between group ${
                  selectedVoice === v.id ? 'bg-amber-500 text-black' : 'hover:bg-white/10 text-gray-300'
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-black text-[11px] uppercase tracking-wider">{v.label}</span>
                  <span className={`text-[9px] font-medium lowercase italic ${selectedVoice === v.id ? 'text-black/60' : 'text-gray-500'}`}>{v.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      
      {error && (
        <p className="text-red-400 text-[9px] font-black uppercase tracking-[0.3em] leading-relaxed animate-pulse">
          {error}
        </p>
      )}
    </div>
  );
};
