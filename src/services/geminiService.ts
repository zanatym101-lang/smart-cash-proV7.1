import { GoogleGenAI } from "@google/genai";
import { AppState } from "../types";

// Helper function to get financial insights using Gemini API
export async function getFinancialInsight(prompt: string, context: AppState) {
  /**
   * CRITICAL: Always use process.env.API_KEY exclusively as per SDK coding guidelines.
   * Do not allow user-provided keys or alternate storage.
   */
  const apiKey = process.env.API_KEY;

  if (!apiKey || apiKey.includes('PLACEHOLDER')) {
    return "عذراً، لم يتم إعداد مفتاح الذكاء الاصطناعي (API Key) بشكل صحيح. يرجى التأكد من إضافته في إعدادات Vercel.";
  }

  const ai = new GoogleGenAI({ apiKey: apiKey });
  
  const systemInstruction = `
    أنت مساعد مالي ذكي خبير مخصص لتطبيق "سمارت كاش برو" (Smart Cash Pro).
    أنت تعمل لدى: ${context.storeName}.
    أنت تتحدث الآن مع الوكيل: ${context.userName}.
    مهمتك هي مساعدته في إدارة حسابات الدفع الإلكتروني في مصر.
    
    لديك البيانات المالية الحالية:
    - إجمالي السيولة (خزنة + محافظ): ${context.vaultBalance + context.wallets.reduce((a, b) => a + b.balance, 0)} ج.م
    - أرباحه الإجمالية: ${context.totalProfit} ج.م
    - المحافظ النشطة: ${context.wallets.length} محفظة.
    
    أجب بلهجة مصرية مهنية، ودودة، ومحفزة. ركز على نصائح إدارة السيولة ومنع الوصول للحدود (Limits).
    خاطب المستخدم باسمه (${context.userName}) أحياناً لتعزيز التجربة الشخصية.
  `;

  try {
    /**
     * Updated to 'gemini-2.5-flash' for better performance and stability.
     */
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error: any) {
    console.error("Gemini Error:", error);
    
    // تحسين رسائل الخطأ للمستخدم
    if (error.message?.includes('400') || error.message?.includes('INVALID_ARGUMENT')) {
        return "هناك مشكلة في مفتاح API (ربما غير مفعل أو غير صحيح). يرجى مراجعة إعدادات المشروع.";
    }
    if (error.message?.includes('429')) {
        return "تم تجاوز حد الاستخدام المسموح به للذكاء الاصطناعي حالياً. حاول مرة أخرى لاحقاً.";
    }

    return "يا بطل، في مشكلة بسيطة في الاتصال بالذكاء الاصطناعي. تأكد من الإنترنت أو صلاحية الخدمة.";
  }
}