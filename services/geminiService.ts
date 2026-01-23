import { GoogleGenAI } from "@google/genai";
import { AppState } from "../types";

// Helper function to get financial insights using Gemini API
export async function getFinancialInsight(prompt: string, context: AppState) {
  /**
   * CRITICAL: Always use process.env.API_KEY exclusively as per SDK coding guidelines.
   * Do not allow user-provided keys or alternate storage.
   */
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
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
  } catch (error) {
    console.error("Gemini Error:", error);
    return "يا بطل، في مشكلة بسيطة في الاتصال بالذكاء الاصطناعي. تأكد من الإنترنت أو صلاحية الخدمة.";
  }
}