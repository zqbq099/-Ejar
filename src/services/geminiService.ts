import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface HunterResult {
  id: string;
  source: 'web' | 'whatsapp';
  title: string;
  price: number;
  location: {
    city: string;
    neighborhood: string;
    address: string;
  };
  features: {
    rooms: number;
    bathrooms: number;
    area: number;
  };
  description: string;
  imageUrl: string;
  originalLink?: string;
  ownerPhone?: string;
}

export async function runWebScout(city: string, type: string): Promise<HunterResult[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      tools: [{ googleSearch: {} }],
      contents: `ابحث عن إعلانات عقارات ${type} في مدينة ${city} في اليمن من مواقع مثل حراج أو السوق المفتوح أو مواقع عقارية يمنية.
      استخرج البيانات التالية لكل عقار تجده:
      - العنوان
      - السعر (بالريال اليمني أو الدولار)
      - الحي
      - الرابط المباشر للإعلان
      - وصف مختصر
      
      قواعد صارمة:
      1. لا تألف أرقام هواتف أبداً.
      2. جلب الروابط المباشرة فقط.
      3. إذا لم تجد صوراً واضحة، استخدم الرابط لجلب معلومات دقيقة.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              price: { type: Type.NUMBER },
              neighborhood: { type: Type.STRING },
              description: { type: Type.STRING },
              originalLink: { type: Type.STRING },
              imageUrl: { type: Type.STRING }
            },
            required: ["title", "price", "neighborhood"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      source: 'web' as const,
      location: {
        city,
        neighborhood: item.neighborhood,
        address: `${item.neighborhood}، ${city}`
      },
      features: { rooms: 0, bathrooms: 0, area: 0 } // Default for now
    }));
  } catch (error) {
    console.error("WebScout failed:", error);
    return [];
  }
}

export async function runWhatsAppHunter(chatText: string, images: string[]): Promise<HunterResult[]> {
  try {
    // Pack images into parts with clear index markers for the model
    const parts: any[] = [];
    images.forEach((img, i) => {
      let mimeType = "image/jpeg";
      let data = img;
      const match = img.match(/^data:(.*?);base64,/);
      if (match) {
        mimeType = match[1];
        data = img.replace(/^data:.*?;base64,/, '');
      } else if (img.includes(',')) {
        data = img.split(',')[1];
      }

      parts.push({ text: `صورة المرفوعة رقم: ${i}` });
      parts.push({
        inlineData: {
          mimeType,
          data
        }
      });
    });

    parts.push({
      text: `قم بتحليل نص محادثة الواتساب التالية ومطابقتها مع الصور المرفقة أعلاه.
      النص:
      ${chatText}
      
      المطلوب باحترافية:
      1. تحديد العقارات المذكورة في النص بشكل منفصل.
      2. ربط كل عقار بالصورة المناسبة له، وإرجاع رقم الصورة (imageIndex) المطابق بناءً على الأرقام المعطاة. إذا لم تجد صوراً إضافية، استخدم 0.
      3. استخراج (العنوان، الوصف المختصر، رقم الجوال ownerPhone، السعر price، الحي neighborhood).
      
      أعد البيانات مصفوفة JSON متوافقة مع الـ schema.`
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              price: { type: Type.NUMBER },
              neighborhood: { type: Type.STRING },
              description: { type: Type.STRING },
              ownerPhone: { type: Type.STRING },
              imageIndex: { type: Type.NUMBER, description: "index of the matched image (0-based)" }
            },
            required: ["title", "price", "imageIndex"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      source: 'whatsapp' as const,
      imageUrl: images[item.imageIndex] || images[0],
      location: {
        city: 'صنعاء', // Default or guess from text
        neighborhood: item.neighborhood,
        address: item.neighborhood
      },
      features: { rooms: 0, bathrooms: 0, area: 0 }
    }));
  } catch (error) {
    console.error("WhatsAppHunter failed:", error);
    return [];
  }
}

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
      model: "gemini-3.1-pro-preview",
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
