import Database from 'better-sqlite3';
import path from 'path';

// In a real microservices architecture, each service would have its own DB.
// Here we use separate SQLite files to simulate that isolation.

export const getDb = (serviceName: string) => {
  const dbPath = path.join(process.cwd(), `${serviceName}.db`);
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  return db;
};

// Initialize schemas
export const initDb = () => {
  const authDb = getDb('auth');
  authDb.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'user',
      is_verified INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      token TEXT PRIMARY KEY,
      user_id TEXT,
      expires_at DATETIME
    );
  `);

  const userDb = getDb('user');
  userDb.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY,
      username TEXT UNIQUE,
      display_name TEXT,
      bio TEXT,
      avatar_url TEXT,
      is_verified INTEGER DEFAULT 0,
      followers_count INTEGER DEFAULT 0,
      following_count INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS follows (
      follower_id TEXT,
      following_id TEXT,
      PRIMARY KEY (follower_id, following_id)
    );
  `);

  const postDb = getDb('post');
  postDb.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      content TEXT,
      media_url TEXT,
      media_type TEXT,
      likes_count INTEGER DEFAULT 0,
      comments_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS likes (
      user_id TEXT,
      post_id TEXT,
      PRIMARY KEY (user_id, post_id)
    );
  `);

  const donationDb = getDb('donation');
  donationDb.exec(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      creator_id TEXT,
      title TEXT,
      description TEXT,
      goal_amount REAL,
      current_amount REAL DEFAULT 0,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS donations (
      id TEXT PRIMARY KEY,
      campaign_id TEXT,
      donor_id TEXT,
      amount REAL,
      currency TEXT,
      transaction_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Mock Data
  const campaignCount = donationDb.prepare('SELECT COUNT(*) as count FROM campaigns').get() as any;
  if (campaignCount.count === 0) {
    donationDb.prepare('INSERT INTO campaigns (id, creator_id, title, description, goal_amount, current_amount) VALUES (?, ?, ?, ?, ?, ?)').run(
      'gaza-relief-1', 'admin', 'إغاثة طوارئ غزة', 'توفير الغذاء والمساعدات الطبية للعائلات النازحة في غزة.', 100000, 75400
    );
  }

  const profileCount = userDb.prepare('SELECT COUNT(*) as count FROM profiles').get() as any;
  if (profileCount.count === 0) {
    userDb.prepare('INSERT INTO profiles (user_id, username, display_name, bio, is_verified) VALUES (?, ?, ?, ?, ?)').run(
      'system', 'palestine_news', 'شبكة أخبار فلسطين', 'الأخبار والتحديثات الرسمية من جميع أنحاء فلسطين.', 1
    );
  }

  const postCount = postDb.prepare('SELECT COUNT(*) as count FROM posts').get() as any;
  if (postCount.count === 0) {
    postDb.prepare('INSERT INTO posts (id, user_id, content, likes_count, comments_count) VALUES (?, ?, ?, ?, ?)').run(
      'post-1', 'system', 'مرحباً بكم في منصة فلسطين. مساحة لأصواتنا، أخبارنا، ومجتمعنا.', 1240, 85
    );
  }
};
