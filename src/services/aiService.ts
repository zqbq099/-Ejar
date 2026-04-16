import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generatePropertyDescription(details: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `قم بإنشاء وصف إعلاني جذاب ومحترف لعقار بناءً على التفاصيل التالية: ${details}. اجعل الوصف بأسلوب تسويقي فاخر باللغة العربية.`,
    });
    return response.text;
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "عذراً، حدث خطأ أثناء توليد الوصف.";
  }
}
