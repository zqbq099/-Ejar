import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateRoyalDescription(property: {
  title: string,
  type: string,
  city: string,
  neighborhood: string,
  rooms: number,
  bathrooms: number,
  area: number
}) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `اكتب وصفاً تسويقياً فاخراً جداً (بأسلوب ملكي وراقي) لعقار في اليمن. 
      العقار هو ${property.type} في ${property.city}، حي ${property.neighborhood}.
      المواصفات: ${property.rooms} غرف، ${property.bathrooms} حمامات، مساحة ${property.area} متر مربع.
      العنوان المقترح: ${property.title}.
      
      المطلوب:
      1. ابدأ بعبارة افتتاحية قوية وملكية (مثل: "فخامة تتجاوز الحدود"، "قصر الأحلام في قلب العاصمة").
      2. استخدم لغة عربية فصحى ممزوجة بلمسة عصرية راقية.
      3. ركز على التفاصيل التي توحي بالرفاهية (الرخام، الإضاءة، الإطلالة، الخصوصية).
      4. اجعل الوصف جذاباً جداً للمستأجرين أو المشترين الباحثين عن التميز.
      5. استخدم كلمات مثل: "تحفة معمارية"، "رقي ملكي"، "إطلالة بانورامية"، "تشطيبات فاخرة".
      6. الطول المطلوب: حوالي 60-100 كلمة.
      7. لا تذكر السعر في الوصف.`,
    });

    return response.text || "";
  } catch (error) {
    console.error("AI Generation failed:", error);
    return "عقار فاخر يتميز بموقع استراتيجي وتصميم عصري يلبي كافة احتياجاتك الملكية.";
  }
}
