
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';

export const SacredPlaces: React.FC<{ query: string; gemini: GeminiService }> = ({ query, gemini }) => {
  const [data, setData] = useState<{ text: string, places: { uri: string, title: string }[] } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPlaces = async () => {
      setLoading(true);
      try {
        // Attempt to get user location for more relevant grounding
        let lat, lng;
        try {
          const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
        } catch (e) { /* Fallback to global search if location fails */ }

        const result = await gemini.searchSacredPlaces(query, lat, lng);
        setData(result);
      } catch (err) {
        console.error("Sacred Places fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaces();
  }, [query, gemini]);

  if (loading) return (
    <div className="w-full max-w-4xl mx-auto mt-12 animate-pulse space-y-4">
      <div className="h-32 bg-white/5 rounded-[2rem]" />
    </div>
  );

  if (!data || data.places.length === 0) return null;

  return (
    <div className="reveal-up mt-16 max-w-4xl mx-auto">
      <div className="glass-card holographic-border p-10 rounded-[3rem] bg-emerald-500/[0.02] border-emerald-500/10">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h3 className="serif text-2xl font-black text-white">Sacred Topography</h3>
            <p className="text-[8px] uppercase tracking-[0.4em] text-emerald-500/60 font-black">Historical & Spiritual Grounding</p>
          </div>
        </div>

        <p className="text-gray-400 text-lg leading-relaxed font-light italic mb-8 border-l-2 border-emerald-500/20 pl-6">
          {data.text}
        </p>

        <div className="flex flex-wrap gap-4">
          {data.places.map((place, i) => (
            <a 
              key={i} 
              href={place.uri} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all group flex items-center gap-4"
            >
              <span className="text-xs font-bold text-white group-hover:text-emerald-400">{place.title}</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
