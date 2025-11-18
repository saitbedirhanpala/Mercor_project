import { redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { isAuthenticated, validateCredentials, setAuthCookie, clearAuthCookie } from '$lib/auth';
import { getAllArticles, getAllCategories } from '$lib/db/queries';

export const load: PageServerLoad = async ({ cookies }) => {
  if (!isAuthenticated(cookies)) {
    return {
      authenticated: false
    };
  }

  const articlesData = getAllArticles(1, 100); // Get all articles for admin
  const categories = getAllCategories();

  return {
    authenticated: true,
    articles: articlesData.articles,
    categories
  };
};

export const actions: Actions = {
  login: async ({ request, cookies }) => {
    const data = await request.formData();
    const username = data.get('username') as string;
    const password = data.get('password') as string;

    if (!username || !password) {
      return fail(400, { error: 'Username and password are required' });
    }

    if (!validateCredentials(username, password)) {
      return fail(401, { error: 'Invalid credentials' });
    }

    setAuthCookie(cookies);
    throw redirect(303, '/admin');
  },

  logout: async ({ cookies }) => {
    clearAuthCookie(cookies);
    throw redirect(303, '/admin');
  }
};
