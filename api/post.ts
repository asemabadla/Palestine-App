import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from '../server/db';
import { v4 as uuidv4 } from 'uuid';

const postDb = getDb('post');
const userDb = getDb('user');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const path = req.url?.split('?')[0] || '';

    // ✅ Feed
    if (path.endsWith('/feed') && req.method === 'GET') {
      const posts = postDb.prepare('SELECT * FROM posts ORDER BY created_at DESC LIMIT 50').all() as any[];
      const userIds = [...new Set(posts.map(p => p.user_id))];
      let profiles: any[] = [];

      if (userIds.length > 0) {
        const placeholders = userIds.map(() => '?').join(',');
        profiles = userDb.prepare(
          `SELECT user_id, username, display_name, avatar_url, is_verified FROM profiles WHERE user_id IN (${placeholders})`
        ).all(...userIds) as any[];
      }

      const profileMap = new Map(profiles.map(p => [p.user_id, p]));
      const enrichedPosts = posts.map(post => {
        const profile = profileMap.get(post.user_id) || {};
        return { ...post, ...profile };
      });

      return res.json(enrichedPosts);
    }

    // ✅ User Posts
    if (path.includes('/user/') && req.method === 'GET') {
      const userId = path.split('/user/')[1];
      const posts = postDb.prepare('SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC').all(userId) as any[];
      const profile = userDb.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
      const enrichedPosts = posts.map(post => ({ ...post, ...profile }));
      return res.json(enrichedPosts);
    }

    // ✅ Create Post
    if (path.endsWith('/post') && req.method === 'POST') {
      const { userId, content, mediaUrl, mediaType } = req.body as any;
      if (!userId || !content) return res.status(400).json({ error: 'User ID and content required' });

      const id = uuidv4();
      postDb.prepare('INSERT INTO posts (id, user_id, content, media_url, media_type) VALUES (?, ?, ?, ?, ?)').run(id, userId, content, mediaUrl, mediaType);
      return res.status(201).json({ id, content, mediaUrl });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (error) {
    console.error('Post Route Error:', error);
    return res.status(500).json({ error: 'Failed to process post request' });
  }
}