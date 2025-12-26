import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, 'linkedin-posts.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    linkedin_url TEXT UNIQUE NOT NULL,
    name TEXT,
    headline TEXT,
    profile_image TEXT,
    last_scraped DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER NOT NULL,
    post_id TEXT UNIQUE,
    content TEXT,
    posted_date TEXT,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    post_url TEXT,
    images TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );

  CREATE INDEX IF NOT EXISTS idx_profile_id ON posts(profile_id);
  CREATE INDEX IF NOT EXISTS idx_posted_date ON posts(posted_date DESC);
`);

// Profile operations
export const getProfile = (linkedinUrl) => {
  const stmt = db.prepare('SELECT * FROM profiles WHERE linkedin_url = ?');
  return stmt.get(linkedinUrl);
};

export const createProfile = (profileData) => {
  const stmt = db.prepare(`
    INSERT INTO profiles (linkedin_url, name, headline, profile_image, last_scraped)
    VALUES (?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    profileData.linkedinUrl,
    profileData.name,
    profileData.headline,
    profileData.profileImage,
    new Date().toISOString()
  );
  return result.lastInsertRowid;
};

export const updateProfile = (linkedinUrl, profileData) => {
  const stmt = db.prepare(`
    UPDATE profiles
    SET name = ?, headline = ?, profile_image = ?, last_scraped = ?
    WHERE linkedin_url = ?
  `);
  stmt.run(
    profileData.name,
    profileData.headline,
    profileData.profileImage,
    new Date().toISOString(),
    linkedinUrl
  );
};

export const getAllProfiles = () => {
  const stmt = db.prepare('SELECT * FROM profiles ORDER BY last_scraped DESC');
  return stmt.all();
};

// Post operations
export const createPost = (postData) => {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO posts
    (profile_id, post_id, content, posted_date, likes, comments, shares, post_url, images)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    postData.profileId,
    postData.postId,
    postData.content,
    postData.postedDate,
    postData.likes || 0,
    postData.comments || 0,
    postData.shares || 0,
    postData.postUrl,
    postData.images ? JSON.stringify(postData.images) : null
  );
};

export const getPostsByProfile = (profileId) => {
  const stmt = db.prepare(`
    SELECT * FROM posts
    WHERE profile_id = ?
    ORDER BY posted_date DESC
  `);
  return stmt.all(profileId);
};

export const getAllPosts = () => {
  const stmt = db.prepare(`
    SELECT posts.*, profiles.name, profiles.profile_image, profiles.headline
    FROM posts
    JOIN profiles ON posts.profile_id = profiles.id
    ORDER BY posts.posted_date DESC
  `);
  return stmt.all();
};

export default db;
