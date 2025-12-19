
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { Blob } from '@google/genai';

interface VoiceAssistantProps {
  gemini: GeminiService;
  onCommand: (action: 'play' | 'pause' | 'skip') => void;
  surahContext: string;
}

const SacredMandala: React.FC<{ status: string; isOutputting: boolean }> = ({ status, isOutputting }) => {
  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      {/* Outer Rotating Rings */}
      <div className={`absolute inset-0 rounded-full border border-amber-500/10 animate-rotate-sacred duration-[120s]`} />
      <div className={`absolute inset-2 rounded-full border border-amber-500/5 animate-rotate-sacred duration-[90s] direction-reverse`} />
      
      {/* Dynamic Pulse Orb */}
      <div className={`w-12 h-12 rounded-full transition-all duration-700 relative flex items-center justify-center ${
        status === 'listening' ? 'bg-amber-500/20 scale-110 shadow-[0_0_30px_rgba(212,175,55,0.2)]' :
        status === 'executing' ? 'bg-emerald-500/40 scale-125' :
        isOutputting ? 'bg-blue-500/40 animate-pulse scale-115' : 'bg-white/5'
      }`}>
        {/* Core Icon */}
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-colors duration-500 ${
          status === 'listening' ? 'text-amber-500' : 
          status === 'executing' ? 'text-emerald-500' : 
          isOutputting ? 'text-blue-400' : 'text-gray-600'
        }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>

        {/* Output Waves */}
        {isOutputting && (
          <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-20" />
        )}
      </div>

      {/* Ambient Particle Dust */}
      {status === 'listening' && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div 
              key={i}
              className="absolute w-1 h-1 bg-amber-500/40 rounded-full animate-float"
              style={{
                left: `${50 + 40 * Math.cos(i * Math.PI / 4)}%`,
                top: `${50 + 40 * Math.sin(i * Math.PI / 4)}%`,
                animationDelay: `${i * 0.5}s`
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ gemini, onCommand, surahContext }) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'executing' | 'error'>('idle');
  const [isActive, setIsActive] = useState(false);
  const [isOutputting, setIsOutputting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const sessionRef = useRef<any>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  // Implementation of base64 helpers as required by guidelines
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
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

  const createBlob = (data: Float32Array): Blob => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const handleAudioChunk = async (base64: string) => {
    if (!outputCtxRef.current) return;
    const audioBytes = decode(base64);
    const audioBuffer = await decodeAudioData(audioBytes, outputCtxRef.current);
    
    const source = outputCtxRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(outputCtxRef.current.destination);
    
    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtxRef.current.currentTime);
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += audioBuffer.duration;
    
    setIsOutputting(true);
    source.onended = () => {
      if (outputCtxRef.current && outputCtxRef.current.currentTime >= nextStartTimeRef.current - 0.1) {
        setIsOutputting(false);
      }
    };
  };

  const startSession = async () => {
    setStatus('connecting');
    setErrorMessage(null);
    try {
      const hasKey = await (window as any).aistudio?.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio?.openSelectKey();
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      inputCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      nextStartTimeRef.current = 0;

      const sessionPromise = gemini.connectLiveSession({
        onCommand,
        onMessage: (msg) => console.log("Conversational Node:", msg),
        onAudioChunk: handleAudioChunk,
        onStatusChange: (s) => setStatus(s),
        surahContext
      });

      sessionRef.current = sessionPromise;

      const source = inputCtxRef.current.createMediaStreamSource(stream);
      const scriptProcessor = inputCtxRef.current.createScriptProcessor(4096, 1, 1);
      
      scriptProcessor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData);
        sessionPromise.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob });
        }).catch(() => setStatus('error'));
      };

      source.connect(scriptProcessor);
      scriptProcessor.connect(inputCtxRef.current.destination);
      setIsActive(true);
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage("The Living Voice requires a verified API Key.");
    }
  };

  const stopSession = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (inputCtxRef.current) inputCtxRef.current.close();
    if (outputCtxRef.current) outputCtxRef.current.close();
    sessionRef.current?.then((s: any) => s.close());
    setIsActive(false);
    setStatus('idle');
    setIsOutputting(false);
  };

  return (
    <div className="fixed bottom-32 right-8 z-[120] flex flex-col items-end gap-6">
      {isActive && (
        <div className="glass-card p-6 rounded-[2.5rem] border border-amber-500/20 shadow-3xl animate-in fade-in slide-in-from-right-8 duration-700 flex flex-col items-center gap-4 max-w-[280px]">
          <SacredMandala status={status} isOutputting={isOutputting} />
          <div className="space-y-1 text-center">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500 block">
              {status === 'listening' ? 'Soul Synchronized' : status}
            </span>
            <p className="text-[8px] text-gray-500 font-medium tracking-widest uppercase">
              {isOutputting ? 'The Voice is Speaking...' : 'Voice Conversation Active'}
            </p>
          </div>
        </div>
      )}

      <button
        onClick={isActive ? stopSession : startSession}
        className={`w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-3xl transition-all duration-700 hover:scale-110 active:scale-90 border-2 ${
          isActive 
            ? 'bg-amber-500 text-black border-amber-400 ring-8 ring-amber-500/10' 
            : status === 'error'
              ? 'bg-red-500/20 text-red-500 border-red-500/40'
              : 'bg-white/5 text-amber-500 border-white/10 hover:bg-white/10'
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isActive ? 3 : 2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </button>
    </div>
  );
};
