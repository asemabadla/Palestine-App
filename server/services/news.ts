import { Router } from 'express';

const router = Router();

router.get('/trending', async (req, res) => {
  // Return mock data as fallback for the backend route
  res.json([
    { id: 1, title: "دخول المساعدات الإنسانية إلى غزة عبر معبر رفح", source: "الجزيرة", time: "منذ ساعتين", trending: true },
    { id: 2, title: "تطورات ميدانية في الضفة الغربية والقدس", source: "وكالة وفا", time: "منذ 5 ساعات" },
    { id: 3, title: "تنبيه طارئ: أمطار غزيرة متوقعة في غزة", source: "الأرصاد الجوية", time: "منذ ساعة", alert: true },
  ]);
});

router.post('/summarize', async (req, res) => {
  const { text } = req.body;
  res.json({ summary: "AI Summary is now handled on the client side. Raw text: " + text });
});

router.post('/verify', async (req, res) => {
  const { text, source } = req.body;
  res.json({ verification: "AI Verification is now handled on the client side. Claim: " + text + " Source: " + source });
});

export const newsRouter = router;
