import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from '../server/db';

const db = getDb('user');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const path = req.url?.split('?')[0] || '';

    if (path.endsWith('/users') && req.method === 'GET') {
      const profiles = db.prepare('SELECT * FROM profiles LIMIT 50').all();
      return res.json(profiles);
    }

    if (path.includes('/users/') && req.method === 'GET') {
      const userId = path.split('/users/')[1];
      const profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId);
      if (!profile) return res.status(404).json({ error: 'Profile not found' });
      return res.json(profile);
    }

    if (path.includes('/users/') && req.method === 'PUT') {
      const userId = path.split('/users/')[1];
      const { display_name, bio, avatar_url } = req.body as any;
      db.prepare('UPDATE profiles SET display_name = ?, bio = ?, avatar_url = ? WHERE user_id = ?').run(display_name, bio, avatar_url, userId);
      return res.json({ message: 'Profile updated' });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (error) {
    console.error('User Route Error:', error);
    return res.status(500).json({ error: 'Failed to process user request' });
  }
}