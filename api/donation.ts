import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from '../server/db';
import { v4 as uuidv4 } from 'uuid';

const db = getDb('donation');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const path = req.url?.split('?')[0] || '';

    // ✅ Get Active Campaigns
    if (path.endsWith('/campaigns') && req.method === 'GET') {
      const campaigns = db.prepare('SELECT * FROM campaigns WHERE status = "active"').all();
      return res.json(campaigns);
    }

    // ✅ Get Stats
    if (path.endsWith('/stats') && req.method === 'GET') {
      const totalDonations = db.prepare('SELECT SUM(amount) as total FROM donations').get() as any;
      const totalCampaigns = db.prepare('SELECT COUNT(*) as count FROM campaigns').get() as any;
      return res.json({
        totalDonated: totalDonations?.total || 0,
        activeCampaigns: totalCampaigns?.count || 0,
      });
    }

    // ✅ Donate
    if (path.endsWith('/donate') && req.method === 'POST') {
      const { campaignId, donorId, amount, currency } = req.body as {
        campaignId?: string;
        donorId?: string;
        amount?: number;
        currency?: string;
      };

      if (!campaignId || !donorId || !amount || !currency) {
        return res.status(400).json({ error: 'Missing donation fields' });
      }

      const id = uuidv4();

      db.prepare('INSERT INTO donations (id, campaign_id, donor_id, amount, currency) VALUES (?, ?, ?, ?, ?)')
        .run(id, campaignId, donorId, amount, currency);

      db.prepare('UPDATE campaigns SET current_amount = current_amount + ? WHERE id = ?')
        .run(amount, campaignId);

      return res.json({ success: true, donationId: id });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (error) {
    console.error('Donation Route Error:', error);
    return res.status(500).json({ error: 'Failed to process donation request' });
  }
}