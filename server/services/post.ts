import { Router } from 'express';
import { getDb } from '../db';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const postDb = getDb('post');
const userDb = getDb('user');

// ✅ Feed
router.get('/feed', (req, res) => {
  try {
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

    res.json(enrichedPosts);
  } catch (error) {
    console.error('Post Feed Error:', error);
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

// ✅ User Posts
router.get('/user/:id', (req, res) => {
  try {
    const posts = postDb.prepare('SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC').all(req.params.id) as any[];
    const profile = userDb.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.params.id) as any;
    const enrichedPosts = posts.map(post => ({ ...post, ...profile }));
    res.json(enrichedPosts);
  } catch (error) {
    console.error('User Posts Error:', error);
    res.status(500).json({ error: 'Failed to fetch user posts' });
  }
});

// ✅ Create Post
router.post('/post', (req, res) => {
  try {
    const { userId, content, mediaUrl, mediaType } = req.body;
    if (!userId || !content) return res.status(400).json({ error: 'User ID and content required' });

    const id = uuidv4();
    postDb.prepare('INSERT INTO posts (id, user_id, content, media_url, media_type) VALUES (?, ?, ?, ?, ?)')
      .run(id, userId, content, mediaUrl, mediaType);

    res.status(201).json({ id, content, mediaUrl });
  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

export const postRouter = router;