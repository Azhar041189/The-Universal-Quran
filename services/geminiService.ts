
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

      Transform this verse range into two distinct experiences:
      1. "Little Hearts" (Kids 4-10): A magical, multi-part storybook journey.
      2. "Deep Souls" (Adults 11-60+): Historical context, psychological depth, and intellectual reflection.

      Format: Return strictly JSON.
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

  async askOracle(question: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `User Question: ${question}. 
      Provide a deep, multi-layered spiritual and psychological response rooted in Quranic wisdom. 
      Analyze Arabic linguistic roots where applicable. Provide a roadmap for healing or growth based on the answer.`,
      config: {
        thinkingConfig: { thinkingBudget: 16000 }
      }
    });
    return response.text || "The Oracle is silent. Try reframing your inquiry.";
  }

  async generateImage(prompt: string): Promise<string> {
    const cacheKey = generateCacheKey('img', prompt);
    const cached = await getAsset(cacheKey);
    if (cached) return cached;

    const ai = this.getAI();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: `${prompt}. High detail, artistic masterpiece, serene atmosphere. No human figures or faces.` }] },
        config: { imageConfig: { aspectRatio: "16:9" } }
      });

      if (!response.candidates?.[0]?.content?.parts) throw new Error("No imagery candidates generated.");

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const dataUrl = `data:image/png;base64,${part.inlineData.data}`;
          await saveAsset(cacheKey, dataUrl);
          return dataUrl;
        }
      }
      throw new Error("Visual part not found.");
    } catch (error: any) {
      throw error;
    }
  }

  async generateSummaryVideo(prompt: string): Promise<string> {
    const cacheKey = generateCacheKey('vid', prompt);
    const cached = await getAsset(cacheKey);
    if (cached) return cached;

    const ai = this.getAI(process.env.API_KEY);
    
    try {
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt + ", cinematic high quality, ethereal lighting, slow-motion, 1080p, no human figures, sacred atmosphere",
        config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: '16:9' }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      const fetchResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      const videoBlob = await fetchResponse.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUrl = reader.result as string;
          await saveAsset(cacheKey, dataUrl);
          resolve(dataUrl);
        };
        reader.onerror = reject;
        reader.readAsDataURL(videoBlob);
      });
    } catch (error: any) {
      throw error;
    }
  }

  async generateSpeech(text: string, voiceName: VoiceName = 'Zephyr'): Promise<ArrayBuffer> {
    const ai = this.getAI();
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say naturally: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
        },
      });
      const base64Audio = response.candidates?.[0]?.content?.parts[0]?.inlineData?.data;
      if (!base64Audio) throw new Error("Audio generation failed");
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
      return bytes.buffer;
    } catch (error: any) {
      throw error;
    }
  }

  async fetchWisdomNodes() {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate 6 trending spiritual or psychological themes resonant globally, connecting them to Islamic wisdom. Return JSON.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              theme: { type: Type.STRING },
              description: { type: Type.STRING },
              resonance_level: { type: Type.NUMBER }
            },
            required: ["theme", "description", "resonance_level"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  }

  createInsightChat(surahContext: string): Chat {
    const ai = this.getAI();
    return ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: `You are the Insight Explorer for "The Universal Quran". Focus on Surah ${surahContext}.`,
      },
    });
  }

  async connectLiveSession(callbacks: any) {
    const ai = this.getAI();
    return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks: {
        onopen: callbacks.onopen,
        onmessage: callbacks.onmessage,
        onerror: callbacks.onerror,
        onclose: callbacks.onclose,
      },
      config: {
        responseModalities: [Modality.AUDIO],
        systemInstruction: `You are the Living Voice. Help the user explore Surah ${callbacks.surahContext}.`,
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
      }
    });
  }
}
