
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateActionPlan = async (questionText: string, failureReason: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `The following inspection item failed: "${questionText}". Reason: "${failureReason}". Suggest a concise, professional corrective action plan including steps and a priority level.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          priority: { type: Type.STRING },
          suggestedDays: { type: Type.NUMBER }
        },
        required: ["description", "priority", "suggestedDays"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const analyzeInspectionPhoto = async (photoBase64: string, questionText: string) => {
  const ai = getAI();
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: photoBase64.split(',')[1] || photoBase64,
    },
  };
  const textPart = {
    text: `Analyze this photo for the inspection criteria: "${questionText}". Does it pass? Why? Provide a brief expert assessment.`
  };
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [imagePart, textPart] },
  });
  
  return response.text;
};

export const getDashboardInsights = async (inspections: any[]) => {
  const ai = getAI();
  const dataSummary = JSON.stringify(inspections.map(i => ({
    title: i.checklistTitle,
    score: i.complianceScore,
    date: new Date(i.date).toLocaleDateString()
  })));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze these inspection results and provide 3 key management insights or trends: ${dataSummary}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            insight: { type: Type.STRING },
            impact: { type: Type.STRING }
          }
        }
      }
    }
  });
  return JSON.parse(response.text);
};
