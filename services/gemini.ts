
import { GoogleGenAI, Type } from "@google/genai";
import { Camper, Activity } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseCamperData = async (inputText: string): Promise<Camper[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Parse the following list of campers and their top 4 activity choices. 
    Look for a field like "Camp Grade" or "Grade" (values between 4 and 10). 
    Ensure you capture exactly 4 choices per camper. 
    Return a clean JSON array of objects. 
    Input: ${inputText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            grade: { type: Type.INTEGER, description: "The camp grade of the camper, usually 4-10." },
            choice1: { type: Type.STRING },
            choice2: { type: Type.STRING },
            choice3: { type: Type.STRING },
            choice4: { type: Type.STRING },
          },
          required: ["id", "name", "grade", "choice1", "choice2", "choice3", "choice4"],
        }
      }
    }
  });

  try {
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return [];
  }
};

export const parseActivityData = async (inputText: string): Promise<Activity[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Parse the following list of activities and their maximum capacities. 
    Return a clean JSON array of objects.
    Input: ${inputText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            capacity: { type: Type.NUMBER },
          },
          required: ["id", "name", "capacity"],
        }
      }
    }
  });

  try {
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return [];
  }
};
