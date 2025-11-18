import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import Database from 'better-sqlite3';

export interface CMSUser {
  id: number;
  username: string;
  role: string;
}

export interface CMSSession {
  id: string;
  user_id: number;
  expires_at: string;
  remember_me: number;
}

// Lazy database getter
function getDb() {
  return new Database('news.db');
}

// Generate secure session ID
export function generateSessionId(): string {
  return randomBytes(32).toString('hex');
}

// Verify user credentials
export function verifyCredentials(username: string, password: string): CMSUser | null {
  const db = getDb();
  const stmt = db.prepare('SELECT id, username, password_hash, role FROM cms_users WHERE username = ?');
  const user = stmt.get(username) as { id: number; username: string; password_hash: string; role: string } | undefined;

  if (!user) {
    db.close();
    return null;
  }

  const isValid = bcrypt.compareSync(password, user.password_hash);
  if (!isValid) {
    db.close();
    return null;
  }

  // Update last login
  db.prepare('UPDATE cms_users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);

  db.close();

  return {
    id: user.id,
    username: user.username,
    role: user.role
  };
}

// Create session
export function createSession(userId: number, rememberMe: boolean = false): string {
  const db = getDb();
  const sessionId = generateSessionId();
  const expiresIn = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 30 * 60 * 1000; // 30 days or 30 minutes
  const expiresAt = new Date(Date.now() + expiresIn).toISOString();

  db.prepare(`
    INSERT INTO cms_sessions (id, user_id, expires_at, remember_me)
    VALUES (?, ?, ?, ?)
  `).run(sessionId, userId, expiresAt, rememberMe ? 1 : 0);

  db.close();
  return sessionId;
}

// Validate session
export function validateSession(sessionId: string): CMSUser | null {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT s.id, s.user_id, s.expires_at, u.username, u.role
    FROM cms_sessions s
    JOIN cms_users u ON s.user_id = u.id
    WHERE s.id = ? AND s.expires_at > CURRENT_TIMESTAMP
  `);

  const session = stmt.get(sessionId) as {
    id: string;
    user_id: number;
    expires_at: string;
    username: string;
    role: string;
  } | undefined;

  db.close();

  if (!session) {
    return null;
  }

  return {
    id: session.user_id,
    username: session.username,
    role: session.role
  };
}

// Delete session (logout)
export function deleteSession(sessionId: string): void {
  const db = getDb();
  db.prepare('DELETE FROM cms_sessions WHERE id = ?').run(sessionId);
  db.close();
}

// Clean up expired sessions
export function cleanupExpiredSessions(): void {
  const db = getDb();
  db.prepare('DELETE FROM cms_sessions WHERE expires_at < CURRENT_TIMESTAMP').run();
  db.close();
}

// Log activity
export function logActivity(userId: number, action: string, entityType: string, entityId: number | null = null, details: string | null = null): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO activity_log (user_id, action, entity_type, entity_id, details)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, action, entityType, entityId, details);
  db.close();
}
