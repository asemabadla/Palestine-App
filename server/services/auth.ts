import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDb } from '../db';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const db = getDb('auth');
const JWT_SECRET = process.env.JWT_SECRET || 'palestine-secret-key';

router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const id = uuidv4();

  try {
    db.prepare('INSERT INTO users (id, email, password) VALUES (?, ?, ?)').run(id, email, hashedPassword);
    const userDb = getDb('user');
    userDb.prepare('INSERT INTO profiles (user_id, username, display_name) VALUES (?, ?, ?)').run(
      id,
      email.split('@')[0] + Math.floor(Math.random() * 1000),
      email.split('@')[0]
    );
    res.status(201).json({ message: 'User registered successfully' });
  } catch {
    res.status(400).json({ error: 'Email already exists' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

export const authRouter = router;