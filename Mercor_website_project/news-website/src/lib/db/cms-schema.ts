import Database from 'better-sqlite3';

export function migrateToCMS(db: Database.Database) {
  // Add new columns to articles table
  db.exec(`
    ALTER TABLE articles ADD COLUMN content_html TEXT;
    ALTER TABLE articles ADD COLUMN content_json TEXT;
    ALTER TABLE articles ADD COLUMN featured_image_id INTEGER;
    ALTER TABLE articles ADD COLUMN seo_score INTEGER DEFAULT 0;
    ALTER TABLE articles ADD COLUMN status TEXT DEFAULT 'published';
    ALTER TABLE articles ADD COLUMN scheduled_date DATETIME;
    ALTER TABLE articles ADD COLUMN excerpt_auto TEXT;
    ALTER TABLE articles ADD COLUMN meta_title TEXT;
    ALTER TABLE articles ADD COLUMN meta_description TEXT;
    ALTER TABLE articles ADD COLUMN meta_keywords TEXT;
  `.split(';').filter(s => s.trim()).forEach(statement => {
    try {
      db.exec(statement + ';');
    } catch (e) {
      // Column might already exist
    }
  }));

  // Create images table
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

  // Update categories table with new fields
  db.exec(`
    ALTER TABLE categories ADD COLUMN description TEXT;
    ALTER TABLE categories ADD COLUMN meta_title TEXT;
    ALTER TABLE categories ADD COLUMN meta_description TEXT;
    ALTER TABLE categories ADD COLUMN parent_id INTEGER;
    ALTER TABLE categories ADD COLUMN order_position INTEGER DEFAULT 0;
    ALTER TABLE categories ADD COLUMN is_active BOOLEAN DEFAULT 1;
    ALTER TABLE categories ADD COLUMN color TEXT DEFAULT '#3b82f6';
  `.split(';').filter(s => s.trim()).forEach(statement => {
    try {
      db.exec(statement + ';');
    } catch (e) {
      // Column might already exist
    }
  }));

  // Create CMS users table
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

  // Create activity log table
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

  // Create sessions table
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

  // Create indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_images_article_id ON images(article_id);
    CREATE INDEX IF NOT EXISTS idx_images_upload_date ON images(upload_date DESC);
    CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
    CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
    CREATE INDEX IF NOT EXISTS idx_articles_featured_image_id ON articles(featured_image_id);
    CREATE INDEX IF NOT EXISTS idx_activity_log_user_id ON activity_log(user_id);
    CREATE INDEX IF NOT EXISTS idx_activity_log_timestamp ON activity_log(timestamp DESC);
    CREATE INDEX IF NOT EXISTS idx_cms_sessions_user_id ON cms_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_cms_sessions_expires_at ON cms_sessions(expires_at);
  `);

  console.log('CMS schema migration completed');
}

export function seedCMSUser(db: Database.Database, username: string, passwordHash: string) {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO cms_users (username, password_hash, role)
    VALUES (?, ?, ?)
  `);

  stmt.run(username, passwordHash, 'admin');
  console.log('CMS user seeded');
}
