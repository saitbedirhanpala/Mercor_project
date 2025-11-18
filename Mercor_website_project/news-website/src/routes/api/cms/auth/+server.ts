import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { verifyCredentials, createSession, deleteSession } from '$lib/cms/auth';

export const POST: RequestHandler = async ({ request, cookies }) => {
  try {
    const body = await request.json();
    console.log('CMS Auth POST request:', { action: body.action, username: body.username });

    const { action, username, password, rememberMe } = body;

    if (action === 'login') {
      // Validate input
      if (!username || !password) {
        console.log('CMS Auth: Missing username or password');
        return json({ success: false, error: 'Username and password are required' }, { status: 400 });
      }

      // Verify credentials
      console.log('CMS Auth: Verifying credentials for:', username);
      const user = verifyCredentials(username, password);
      if (!user) {
        console.log('CMS Auth: Invalid credentials for:', username);
        return json({ success: false, error: 'Invalid credentials' }, { status: 401 });
      }

      console.log('CMS Auth: Credentials verified for:', username);

      // Create session
      const sessionId = createSession(user.id, rememberMe || false);

      // Set secure HTTP-only cookie
      cookies.set('cms_session', sessionId, {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: rememberMe ? 30 * 24 * 60 * 60 : 30 * 60 // 30 days or 30 minutes
      });

      return json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    }

    if (action === 'logout') {
      const sessionId = cookies.get('cms_session');
      if (sessionId) {
        deleteSession(sessionId);
        cookies.delete('cms_session', { path: '/' });
      }
      return json({ success: true });
    }

    return json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('CMS Auth Error:', error);
    return json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
};

// GET endpoint to check current session status
export const GET: RequestHandler = async ({ cookies }) => {
  try {
    const sessionId = cookies.get('cms_session');
    if (!sessionId) {
      return json({ authenticated: false });
    }

    const { validateSession } = await import('$lib/cms/auth');
    const user = validateSession(sessionId);

    if (!user) {
      cookies.delete('cms_session', { path: '/' });
      return json({ authenticated: false });
    }

    return json({
      authenticated: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Session validation error:', error);
    return json({ authenticated: false });
  }
};
