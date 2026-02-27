import { Router } from 'express';
import { getDb } from '../db';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const db = getDb('donation');

router.get('/campaigns', (req, res) => {
  const campaigns = db.prepare('SELECT * FROM campaigns WHERE status = "active"').all();
  res.json(campaigns);
});

router.get('/stats', (req, res) => {
  const totalDonations = db.prepare('SELECT SUM(amount) as total FROM donations').get() as any;
  const totalCampaigns = db.prepare('SELECT COUNT(*) as count FROM campaigns').get() as any;
  res.json({
    totalDonated: totalDonations?.total || 0,
    activeCampaigns: totalCampaigns?.count || 0,
  });
});

router.post('/donate', (req, res) => {
  const { campaignId, donorId, amount, currency } = req.body;
  if (!campaignId || !donorId || !amount || !currency) {
    return res.status(400).json({ error: 'Missing donation fields' });
  }

  const id = uuidv4();
  db.prepare('INSERT INTO donations (id, campaign_id, donor_id, amount, currency) VALUES (?, ?, ?, ?, ?)')
    .run(id, campaignId, donorId, amount, currency);
  db.prepare('UPDATE campaigns SET current_amount = current_amount + ? WHERE id = ?')
    .run(amount, campaignId);

  res.json({ success: true, donationId: id });
});

export const donationRouter = router;