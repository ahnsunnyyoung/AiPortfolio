import { GoogleGenAI } from "@google/genai";
import { storage } from "./storage.js";

// Google Gemini via its official SDK.
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const gemini = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

interface TranslationRequest {
  text: string;
  targetLanguage: string;
  context?: string;
}

export async function translateText({ text, targetLanguage, context }: TranslationRequest): Promise<string> {
  if (targetLanguage === 'en') {
    return text; // No translation needed for English
  }

  // Check cache first
  const cachedTranslation = await storage.getCachedTranslation(text, targetLanguage, context);
  if (cachedTranslation) {
    return cachedTranslation.translatedText;
  }

  const languageMap: Record<string, string> = {
    ko: "Korean",
    de: "German",
    nl: "Dutch",
    fr: "French"
  };

  const targetLang = languageMap[targetLanguage] || targetLanguage;

  try {
    const systemPrompt = `You are a professional translator. Translate the given text to ${targetLang} while maintaining:
1. Natural, fluent language that sounds native
2. Professional tone appropriate for a portfolio/resume context
3. Technical terms should be appropriately localized
4. Personal names should remain unchanged
5. Keep the same structure and formatting

${context ? `Context: ${context}` : ''}

Respond only with the translated text, no explanations or additional content.`;

    if (!gemini) {
      return text;
    }

    const response = await gemini.models.generateContent({
      model: MODEL,
      contents: text,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
        maxOutputTokens: 2000,
      },
    });

    const translatedText = response.text?.trim() || text;

    // Cache the translation for future use
    try {
      await storage.addTranslation({
        originalText: text,
        translatedText,
        language: targetLanguage,
        context: context || null
      });
    } catch (cacheError) {
      console.error("Failed to cache translation:", cacheError);
      // Continue even if caching fails
    }

    return translatedText;
  } catch (error) {
    console.error("Translation error:", error);
    return text; // Return original text if translation fails
  }
}

export async function translateProjectsAndExperiences(data: any, targetLanguage: string): Promise<any> {
  if (targetLanguage === 'en') {
    return data; // No translation needed for English
  }

  try {
    // Names, companies, and tech stacks are proper nouns and stay untranslated.
    const translateFields = async <T extends Record<string, any>>(item: T, fields: Record<string, string>): Promise<T> => {
      const entries = await Promise.all(
        Object.entries(fields).map(async ([field, context]) => {
          const value = item[field];
          if (typeof value !== "string" || !value.trim()) return [field, value];
          return [field, await translateText({ text: value, targetLanguage, context })];
        })
      );
      return { ...item, ...Object.fromEntries(entries) };
    };

    if (data.projects && Array.isArray(data.projects)) {
      data.projects = await Promise.all(
        data.projects.map((project: any) => translateFields(project, {
          subtitle: "project subtitle",
          summary: "project summary",
          detailedContent: "project detailed content",
        }))
      );
    }

    if (data.experiences && Array.isArray(data.experiences)) {
      data.experiences = await Promise.all(
        data.experiences.map((experience: any) => translateFields(experience, {
          position: "job title",
          location: "work location (city, country)",
          description: "work experience description",
          detailedContent: "experience detailed content",
        }))
      );
    }

    return data;
  } catch (error) {
    console.error("Content translation error:", error);
    return data;
  }
}