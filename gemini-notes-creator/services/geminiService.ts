import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY not found in environment variables. Gemini features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const summarizeNote = async (content: string): Promise<{ title: string; summary: string } | null> => {
  if (!API_KEY) return null;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Summarize the following note content. Provide a concise title (under 8 words) and a brief one-sentence summary.
        
        Content: "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A concise title for the note."
            },
            summary: {
              type: Type.STRING,
              description: "A one-sentence summary of the note."
            },
          },
          required: ["title", "summary"],
        },
      },
    });
    
    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result;

  } catch (error) {
    console.error("Error summarizing note:", error);
    return null;
  }
};

export const reformatText = async (text: string): Promise<string | null> => {
  if (!API_KEY || !text.trim()) return null;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Rewrite the following text to improve clarity, grammar, and flow. Do not add any new information or introductory phrases like "Here is the rewritten text:". Only return the rewritten text itself.

      Original text: "${text}"`,
    });
    
    return response.text.trim();

  } catch (error) {
    console.error("Error reformatting text:", error);
    return null;
  }
};
