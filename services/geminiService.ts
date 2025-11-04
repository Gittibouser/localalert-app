
import { GoogleGenAI, Type } from "@google/genai";
import { Alert, AlertCategory } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function generateLocalAlerts(latitude: number, longitude: number): Promise<Alert[]> {
  const prompt = `
    Generate a list of 5 realistic, hyperlocal community alerts for the location with latitude ${latitude} and longitude ${longitude}.
    The alerts should cover a mix of categories: SAFETY, TRAFFIC, WEATHER, COMMUNITY, EVENT.
    For each alert, provide a unique ID, category, a concise title, a detailed description, a specific location name (like a street or neighborhood), and a recent timestamp.
    Make the alerts sound authentic and relevant to a local resident.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: 'A unique identifier for the alert.' },
              category: { 
                type: Type.STRING, 
                enum: Object.values(AlertCategory),
                description: 'The category of the alert.'
              },
              title: { type: Type.STRING, description: 'A short, catchy title for the alert.' },
              description: { type: Type.STRING, description: 'A detailed description of the alert.' },
              location: { type: Type.STRING, description: 'A specific street or area for the alert.' },
              timestamp: { type: Type.STRING, description: 'An ISO 8601 timestamp for when the alert was generated.' },
            },
            required: ['id', 'category', 'title', 'description', 'location', 'timestamp'],
          },
        },
      },
    });
    
    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Received an empty response from the AI.");
    }

    const alerts = JSON.parse(jsonText);
    
    // Validate that the response is an array
    if (!Array.isArray(alerts)) {
        console.error("Parsed response is not an array:", alerts);
        throw new Error("AI response was not in the expected format (array).");
    }

    return alerts as Alert[];

  } catch (error) {
    console.error("Error generating local alerts:", error);
    throw new Error("Failed to communicate with the Gemini API.");
  }
}
