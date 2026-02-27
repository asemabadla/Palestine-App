import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import 'dotenv/config'; // ✅ تحميل ملف البيئة

const router = Router();

// ✅ استخدام المفتاح من ملف .env
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// 1. AI News Assistant (Chat)
router.post('/chat', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: text,
      config: {
        systemInstruction:
          'أنت مساعد ذكي لمنصة أخبار فلسطين. مهمتك تلخيص الأخبار، التحقق من الادعاءات، وتقديم معلومات دقيقة ومحايدة حول الشأن الفلسطيني. أجب باللغة العربية بأسلوب احترافي وموجز.',
      },
    });

    res.json({ summary: response.text });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({ error: 'Failed to process AI request' });
  }
});

// 2. Content Moderation (Auto-flagging)
router.post('/moderate', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Content is required' });

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `قم بتحليل النص التالي وتحديد ما إذا كان يحتوي على خطاب كراهية، تحريض على العنف، أو محتوى غير لائق. أجب بـ "نعم" أو "لا" فقط.\n\nالنص: "${content}"`,
    });

    const isFlagged = response.text?.trim().toLowerCase().includes('نعم');
    res.json({ flagged: isFlagged });
  } catch (error) {
    console.error('AI Moderation Error:', error);
    res.status(500).json({ error: 'Failed to moderate content' });
  }
});

export const aiRouter = router;