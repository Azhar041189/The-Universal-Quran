
import { GoogleGenAI, Type, Modality, FunctionDeclaration, LiveServerMessage, Chat } from "@google/genai";
import { ContentResponse } from "../types";

export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

const DB_NAME = 'QuranVault';
const STORE_NAME = 'assets';

const getVault = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const getAsset = async (key: string): Promise<string | null> => {
  const db = await getVault();
  return new Promise((resolve) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(key);
    request.onsuccess = () => resolve(request.result || null);
  });
};

const saveAsset = async (key: string, data: string) => {
  const db = await getVault();
  const transaction = db.transaction(STORE_NAME, 'readwrite');
  transaction.objectStore(STORE_NAME).put(data, key);
};

const generateCacheKey = (prefix: string, input: string) => {
  try {
    const utf8Text = encodeURIComponent(input);
    return `${prefix}_${btoa(utf8Text).substring(0, 48)}`;
  } catch (e) {
    return `${prefix}_${input.length}_${input.substring(0, 10)}`;
  }
};

export interface RootInsight {
  word: string;
  root: string;
  transliteration: string;
  primary_meaning: string;
  spiritual_alchemy: string;
  related_concepts: string[];
}

export interface TemporalContext {
  revelation_year: string;
  chronological_order: number;
  seerah_event: string;
  historical_significance: string;
  emotional_landscape: string;
}

export interface CelestialAnchor {
  entity: string;
  significance: string;
  verse_ref: string;
  scientific_echo: string;
  spiritual_reflection: string;
}

export class GeminiService {
  private getAI(key?: string) {
    return new GoogleGenAI({ apiKey: key || process.env.API_KEY as string });
  }

  async generateQuranicContent(
    surah: string,
    verses: string,
    language: string = 'English'
  ): Promise<ContentResponse & { surah_thematic_insight: string }> {
    const ai = this.getAI();
    const prompt = `
      Act as the content engine for "The Universal Quran" app.
      SURAH_NAME: ${surah}
      VERSE_RANGE: ${verses}
      TARGET_LANGUAGE: ${language}
      Transform this verse range into storybook segments for Kids and deep insights for Adults. Return strictly JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            meta: {
              type: Type.OBJECT,
              properties: {
                surah: { type: Type.STRING },
                verses: { type: Type.STRING },
                next_verse_range: { type: Type.STRING },
              },
              required: ["surah", "verses", "next_verse_range"],
            },
            surah_thematic_insight: { type: Type.STRING },
            summary_video_prompt: { type: Type.STRING },
            did_you_know: { type: Type.STRING },
            content_kids: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                story_segments: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING },
                      text_urdu: { type: Type.STRING },
                      visual_prompt: { type: Type.STRING }
                    },
                    required: ["text", "text_urdu", "visual_prompt"]
                  }
                },
                interactive_action: { type: Type.STRING }
              },
              required: ["title", "story_segments", "interactive_action"],
            },
            content_adults: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                historical_context: { type: Type.STRING },
                translation_meaning: { type: Type.STRING },
                translation_meaning_urdu: { type: Type.STRING },
                reflection_points: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                visual_prompt_ai: { type: Type.STRING },
              },
              required: ["title", "historical_context", "translation_meaning", "translation_meaning_urdu", "reflection_points", "visual_prompt_ai"],
            },
            engagement: {
              type: Type.OBJECT,
              properties: {
                cliffhanger_text: { type: Type.STRING },
                quiz_question: { type: Type.STRING },
              },
              required: ["cliffhanger_text", "quiz_question"],
            },
          },
          required: ["meta", "surah_thematic_insight", "summary_video_prompt", "did_you_know", "content_kids", "content_adults", "engagement"],
        },
      },
    });

    if (!response.text) throw new Error("No response from AI");
    return JSON.parse(response.text.trim());
  }

  async fetchTemporalContext(surah: string): Promise<TemporalContext> {
    const ai = this.getAI();
    const prompt = `Provide historical chronological context for Surah ${surah}. Include its revelation order and sync it with the Seerah of the Prophet (PBUH). Return JSON.`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            revelation_year: { type: Type.STRING },
            chronological_order: { type: Type.INTEGER },
            seerah_event: { type: Type.STRING },
            historical_significance: { type: Type.STRING },
            emotional_landscape: { type: Type.STRING }
          },
          required: ["revelation_year", "chronological_order", "seerah_event", "historical_significance", "emotional_landscape"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  }

  async fetchCelestialContext(surah: string): Promise<CelestialAnchor[]> {
    const ai = this.getAI();
    const prompt = `Identify cosmic/celestial entities (stars, planets, orbits, mansions) mentioned or alluded to in Surah ${surah}. Provide spiritual and modern scientific context. Return JSON array of CelestialAnchor.`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              entity: { type: Type.STRING },
              significance: { type: Type.STRING },
              verse_ref: { type: Type.STRING },
              scientific_echo: { type: Type.STRING },
              spiritual_reflection: { type: Type.STRING }
            },
            required: ["entity", "significance", "verse_ref", "scientific_echo", "spiritual_reflection"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  }

  async alchemyzeVerse(translation: string): Promise<RootInsight[]> {
    const ai = this.getAI();
    const prompt = `Deconstruct the Arabic roots of the primary keywords in this verse: "${translation}". Provide triliteral roots and their spiritual "alchemy". Return JSON array of RootInsight.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              root: { type: Type.STRING },
              transliteration: { type: Type.STRING },
              primary_meaning: { type: Type.STRING },
              spiritual_alchemy: { type: Type.STRING },
              related_concepts: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["word", "root", "transliteration", "primary_meaning", "spiritual_alchemy", "related_concepts"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  }

  async analyzeSoulState(reflections: string[]): Promise<{ archetype: string, suggestion: string, surah: string, color: string }> {
    const ai = this.getAI();
    const prompt = `Analyze these journal entries: ${reflections.join(' | ')}. Detect the emotional archetype. Suggest a Quranic Surah for healing. Return JSON.`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            archetype: { type: Type.STRING },
            suggestion: { type: Type.STRING },
            surah: { type: Type.STRING },
            color: { type: Type.STRING, description: "hex code representing the mood" }
          },
          required: ["archetype", "suggestion", "surah", "color"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  }

  async askOracle(question: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: question,
      config: { thinkingConfig: { thinkingBudget: 16000 } }
    });
    return response.text || "Oracle timeout.";
  }

  async generateCalligraphyArt(surah: string, theme: string): Promise<string> {
    const cacheKey = generateCacheKey('callig', `${surah}_${theme}`);
    const cached = await getAsset(cacheKey);
    if (cached) return cached;

    const hasKey = await (window as any).aistudio?.hasSelectedApiKey();
    if (!hasKey) throw new Error("KEY_REQUIRED");

    const ai = this.getAI(process.env.API_KEY);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: `A 2K resolution masterpiece of sacred abstract Arabic calligraphy for Surah ${surah}. Core Theme: ${theme}. Style: Chiaroscuro cinematic lighting, gold leaf textures on deep charcoal obsidian, no human figures, atmospheric, museum quality.` }]
        },
        config: {
          imageConfig: {
            aspectRatio: "9:16",
            imageSize: "2K"
          }
        }
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const dataUrl = `data:image/png;base64,${part.inlineData.data}`;
          await saveAsset(cacheKey, dataUrl);
          return dataUrl;
        }
      }
      throw new Error("No imagery found.");
    } catch (error: any) {
      if (error.message?.includes("entity was not found")) throw new Error("KEY_PERMISSION_DENIED");
      throw error;
    }
  }

  async generateImage(prompt: string): Promise<string> {
    const cacheKey = generateCacheKey('img', prompt);
    const cached = await getAsset(cacheKey);
    if (cached) return cached;
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "16:9" } }
    });
    const data = response.candidates[0].content.parts.find(p => p.inlineData)?.inlineData?.data;
    if (!data) throw new Error("Image error");
    const dataUrl = `data:image/png;base64,${data}`;
    await saveAsset(cacheKey, dataUrl);
    return dataUrl;
  }

  async generateSummaryVideo(prompt: string): Promise<string> {
    const ai = this.getAI(process.env.API_KEY);
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: '16:9' }
    });
    while (!operation.done) {
      await new Promise(r => setTimeout(r, 10000));
      operation = await ai.operations.getVideosOperation({ operation });
    }
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const res = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    return new Promise((r) => {
      const reader = new FileReader();
      reader.onloadend = () => r(reader.result as string);
      reader.readAsDataURL(blob);
    });
  }

  async generateSpeech(text: string, voiceName: VoiceName = 'Zephyr'): Promise<ArrayBuffer> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
      },
    });
    const data = response.candidates?.[0]?.content?.parts[0]?.inlineData?.data;
    const binary = atob(data!);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }

  async fetchWisdomNodes() {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Trending spiritual themes JSON.",
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || "[]");
  }

  async searchGlobalResonance(query: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find modern positive news resonant with: ${query}`,
      config: { tools: [{ googleSearch: {} }] },
    });
    return {
      text: response.text,
      links: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((c: any) => ({
        uri: c.web?.uri,
        title: c.web?.title
      })).filter((l: any) => l.uri) || []
    };
  }

  async searchSacredPlaces(query: string, lat?: number, lng?: number) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Islamic sites: ${query}`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: { retrievalConfig: { latLng: lat && lng ? { latitude: lat, longitude: lng } : undefined } }
      },
    });
    return { text: response.text, places: [] };
  }

  createInsightChat(surahContext: string): Chat {
    const ai = this.getAI();
    return ai.chats.create({ model: 'gemini-3-pro-preview' });
  }

  async connectLiveSession(callbacks: any) {
    const ai = this.getAI();
    return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks,
      config: { responseModalalities: [Modality.AUDIO] }
    });
  }
}
