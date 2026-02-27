import { Router } from 'express';
import { getDb } from '../db';

const router = Router();
const db = getDb('user');

// ✅ Get all profiles
router.get('/users', (req, res) => {
  try {
    const profiles = db.prepare('SELECT * FROM profiles LIMIT 50').all();
    res.json(profiles);
  } catch (error) {
    console.error('Get Users Error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ✅ Get single profile
router.get('/users/:id', (req, res) => {
  try {
    const profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.params.id);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    res.json(profile);
  } catch (error) {
    console.error('Get User Error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// ✅ Update profile
router.put('/users/:id', (req, res) => {
  try {
    const { display_name, bio, avatar_url } = req.body;
    db.prepare('UPDATE profiles SET display_name = ?, bio = ?, avatar_url = ? WHERE user_id = ?')
      .run(display_name, bio, avatar_url, req.params.id);
    res.json({ message: 'Profile updated' });
  } catch (error) {
    console.error('Update User Error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export const userRouter = router;