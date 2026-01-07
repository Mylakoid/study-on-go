
import { GoogleGenAI, Type } from "@google/genai";
import { Chapter, Question, QuestionType, AnswerFeedback } from "../types";

const API_KEY = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const geminiService = {
  async splitIntoChapters(title: string, content: { text?: string, file?: { data: string, mimeType: string } }): Promise<Partial<Chapter>[]> {
    const parts: any[] = [];
    
    if (content.file) {
      parts.push({
        inlineData: {
          data: content.file.data,
          mimeType: content.file.mimeType
        }
      });
    }

    const promptText = `Split the provided educational material into logical, standalone chapters. 
      Subject: ${title}
      
      Return a JSON array of objects with 'title' and 'content' properties. 
      Ensure each chapter is concise but informative.
      
      ${content.text ? `Content Text: ${content.text}` : 'Please extract content from the attached file.'}`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING }
            },
            required: ["title", "content"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text);
    } catch (e) {
      console.error("Failed to parse chapter split response", e);
      return [];
    }
  },

  async generateQuestions(chapterTitle: string, chapterContent: string, count: number = 5): Promise<Question[]> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate ${count} active recall questions for the chapter: "${chapterTitle}".
      Content: ${chapterContent}
      
      Include a mix of:
      1. Multiple Choice Questions (MCQ)
      2. Short Answer Questions
      3. Conceptual questions ("Explain in your own words")
      
      Return as a JSON array.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING, enum: Object.values(QuestionType) },
              prompt: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              conceptualKeyPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["id", "type", "prompt", "explanation"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text);
    } catch (e) {
      console.error("Failed to parse question generation", e);
      return [];
    }
  },

  async evaluateConceptualAnswer(question: Question, userAnswer: string): Promise<AnswerFeedback> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Evaluate this student answer for a conceptual question.
      
      Question: ${question.prompt}
      Expected Key Points: ${question.conceptualKeyPoints?.join(", ")}
      User Answer: ${userAnswer}
      
      Return a JSON evaluation object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            isCorrect: { type: Type.BOOLEAN },
            feedbackText: { type: Type.STRING },
            missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
            understoodConcepts: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["score", "isCorrect", "feedbackText", "missingConcepts", "understoodConcepts"]
        }
      }
    });

    try {
      return JSON.parse(response.text);
    } catch (e) {
      return { score: 50, isCorrect: false, feedbackText: "Error evaluating.", missingConcepts: [], understoodConcepts: [] };
    }
  }
};
