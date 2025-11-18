// Simple authentication for demo purposes
// In production, use proper authentication with hashed passwords

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123'
};

export function validateCredentials(username: string, password: string): boolean {
  return username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password;
}

export function isAuthenticated(cookies: { get: (name: string) => string | undefined }): boolean {
  return cookies.get('admin_session') === 'authenticated';
}

export function setAuthCookie(cookies: { set: (name: string, value: string, options: unknown) => void }): void {
  cookies.set('admin_session', 'authenticated', {
    path: '/',
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 // 24 hours
  });
}

export function clearAuthCookie(cookies: { delete: (name: string, options: unknown) => void }): void {
  cookies.delete('admin_session', {
    path: '/'
  });
}
