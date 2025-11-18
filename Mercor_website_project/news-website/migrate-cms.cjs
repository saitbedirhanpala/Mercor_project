// CMS Database Migration Script
// Run this once: node migrate-cms.js

const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const db = new Database('news.db');

console.log('Starting CMS migration...');

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create images table
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      original_filename TEXT NOT NULL,
      stored_filename TEXT UNIQUE NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      width INTEGER,
      height INTEGER,
      alt_text TEXT,
      title_text TEXT,
      caption TEXT,
      thumbnail_path TEXT,
      medium_path TEXT,
      large_path TEXT,
      uploaded_by TEXT,
      upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      article_id INTEGER,
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE SET NULL
    )
  `);
  console.log('✓ Images table created');
} catch (e) {
  console.log('Images table already exists');
}

// Add new columns to articles table (ignore errors if they exist)
const articleColumns = [
  'content_html TEXT',
  'content_json TEXT',
  'featured_image_id INTEGER',
  'seo_score INTEGER DEFAULT 0',
  'status TEXT DEFAULT "published"',
  'scheduled_date DATETIME',
  'excerpt_auto TEXT',
  'meta_title TEXT',
  'meta_description TEXT',
  'meta_keywords TEXT'
];

articleColumns.forEach(col => {
  try {
    db.exec(`ALTER TABLE articles ADD COLUMN ${col}`);
    console.log(`✓ Added column to articles: ${col.split(' ')[0]}`);
  } catch (e) {
    // Column already exists
  }
});

// Add new columns to categories table
const categoryColumns = [
  'description TEXT',
  'meta_title TEXT',
  'meta_description TEXT',
  'parent_id INTEGER',
  'order_position INTEGER DEFAULT 0',
  'is_active BOOLEAN DEFAULT 1',
  'color TEXT DEFAULT "#3b82f6"'
];

categoryColumns.forEach(col => {
  try {
    db.exec(`ALTER TABLE categories ADD COLUMN ${col}`);
    console.log(`✓ Added column to categories: ${col.split(' ')[0]}`);
  } catch (e) {
    // Column already exists
  }
});

// Create CMS users table
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cms_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'editor',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME
    )
  `);
  console.log('✓ CMS users table created');
} catch (e) {
  console.log('CMS users table already exists');
}

// Create activity log table
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER,
      details TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES cms_users(id) ON DELETE SET NULL
    )
  `);
  console.log('✓ Activity log table created');
} catch (e) {
  console.log('Activity log table already exists');
}

// Create sessions table
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cms_sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at DATETIME NOT NULL,
      remember_me BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES cms_users(id) ON DELETE CASCADE
    )
  `);
  console.log('✓ Sessions table created');
} catch (e) {
  console.log('Sessions table already exists');
}

// Create indexes
const indexes = [
  'CREATE INDEX IF NOT EXISTS idx_images_article_id ON images(article_id)',
  'CREATE INDEX IF NOT EXISTS idx_images_upload_date ON images(upload_date DESC)',
  'CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id)',
  'CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status)',
  'CREATE INDEX IF NOT EXISTS idx_articles_featured_image_id ON articles(featured_image_id)',
  'CREATE INDEX IF NOT EXISTS idx_activity_log_user_id ON activity_log(user_id)',
  'CREATE INDEX IF NOT EXISTS idx_activity_log_timestamp ON activity_log(timestamp DESC)',
  'CREATE INDEX IF NOT EXISTS idx_cms_sessions_user_id ON cms_sessions(user_id)',
  'CREATE INDEX IF NOT EXISTS idx_cms_sessions_expires_at ON cms_sessions(expires_at)'
];

indexes.forEach(idx => {
  try {
    db.exec(idx);
  } catch (e) {
    // Index already exists
  }
});
console.log('✓ Indexes created');

// Seed default CMS user
const passwordHash = bcrypt.hashSync('SecureEditor2024!', 10);
try {
  const stmt = db.prepare(`
    INSERT INTO cms_users (username, password_hash, role)
    VALUES (?, ?, ?)
  `);
  stmt.run('editor', passwordHash, 'admin');
  console.log('✓ Default CMS user created');
  console.log('  Username: editor');
  console.log('  Password: SecureEditor2024!');
} catch (e) {
  console.log('CMS user already exists');
}

// Create uploads directory
const fs = require('fs');
const path = require('path');
const uploadsDir = path.join(__dirname, 'static', 'uploads', 'images');
try {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✓ Uploads directory created');
} catch (e) {
  console.log('Uploads directory already exists');
}

console.log('\n✅ CMS migration completed successfully!');
console.log('\nYou can now access the CMS at:');
console.log('http://localhost:5173/internal-cms-dashboard-2024/login');

db.close();
