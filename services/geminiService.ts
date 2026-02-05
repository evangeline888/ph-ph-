import { GoogleGenAI } from "@google/genai";
import { Bean, BrewLog } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBaristaAdvice = async (bean: Bean, log: Partial<BrewLog>): Promise<string> => {
  const beanAge = Math.floor((new Date().getTime() - new Date(bean.roastDate).getTime()) / (1000 * 60 * 60 * 24));
  
  const prompt = `
    Act as a world-class coffee expert (Barista).
    I just brewed a coffee with the following parameters:
    
    Bean: ${bean.name} from ${bean.roaster}
    Origin: ${bean.origin}
    Process: ${bean.process}
    Variety: ${bean.variety || 'N/A'}
    Altitude: ${bean.altitude || 'N/A'}
    Roast Age: ${beanAge} days (Roasted on ${bean.roastDate})
    
    Method: ${log.method}
    Dose: ${log.dose}g
    Yield: ${log.yield}g
    Time: ${log.timeSeconds} seconds
    Temperature: ${log.temperature}°C
    Grind Setting: ${log.grindSetting}
    
    My tasting notes: "${log.tastingNotes}"
    Rating: ${log.rating}/5
    
    Please provide brief feedback (under 100 words) regarding the brew ratio and time.
    If the tasting notes indicate issues (bitterness, sourness, blandness) relative to this specific bean type, suggest adjustments.
    Answer in English, with a friendly and professional tone.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Cannot generate advice at this moment.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to AI Barista.";
  }
};