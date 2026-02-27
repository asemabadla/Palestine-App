import { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const path = req.url?.split('?')[0] || '';

    // ✅ Chat Assistant
    if (path.endsWith('/chat') && req.method === 'POST') {
      const { text } = req.body as { text?: string };
      if (!text) return res.status(400).json({ error: 'Text is required' });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: text,
        config: {
          systemInstruction:
            'أنت مساعد ذكي لمنصة أخبار فلسطين. مهمتك تلخيص الأخبار، التحقق من الادعاءات، وتقديم معلومات دقيقة ومحايدة باللغة العربية بأسلوب احترافي وموجز.',
        },
      });

      return res.json({ summary: response.text });
    }

    // ✅ Content Moderation
    if (path.endsWith('/moderate') && req.method === 'POST') {
      const { content } = req.body as { content?: string };
      if (!content) return res.status(400).json({ error: 'Content is required' });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `قم بتحليل النص التالي وتحديد ما إذا كان يحتوي على خطاب كراهية، تحريض على العنف، أو محتوى غير لائق. أجب بـ "نعم" أو "لا" فقط.\n\nالنص: "${content}"`,
      });

      const isFlagged = response.text?.trim().toLowerCase().includes('نعم');
      return res.json({ flagged: isFlagged });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (error) {
    console.error('AI Route Error:', error);
    return res.status(500).json({ error: 'Failed to process AI request' });
  }
}