import { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const path = req.url?.split('?')[0] || '';

    // ✅ Trending News
    if (path.endsWith('/trending') && req.method === 'GET') {
      return res.json([
        { id: 1, title: 'دخول المساعدات الإنسانية إلى غزة عبر معبر رفح', source: 'الجزيرة', time: 'منذ ساعتين', trending: true },
        { id: 2, title: 'تطورات ميدانية في الضفة الغربية والقدس', source: 'وكالة وفا', time: 'منذ 5 ساعات' },
        { id: 3, title: 'تنبيه طارئ: أمطار غزيرة متوقعة في غزة', source: 'الأرصاد الجوية', time: 'منذ ساعة', alert: true },
      ]);
    }

    // ✅ Summarize
    if (path.endsWith('/summarize') && req.method === 'POST') {
      const { text } = req.body as { text?: string };
      if (!text) return res.status(400).json({ error: 'Text is required' });

      return res.json({ summary: 'AI Summary is now handled on the client side. Raw text: ' + text });
    }

    // ✅ Verify
    if (path.endsWith('/verify') && req.method === 'POST') {
      const { text, source } = req.body as { text?: string; source?: string };
      if (!text || !source) return res.status(400).json({ error: 'Text and source are required' });

      return res.json({ verification: 'AI Verification is now handled on the client side. Claim: ' + text + ' Source: ' + source });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (error) {
    console.error('News Route Error:', error);
    return res.status(500).json({ error: 'Failed to process news request' });
  }
}