import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { searchArticles } from '$lib/db/mongodb';
import { fallbackSearch } from '$lib/db/fallback-search';
import type { ApiResponse } from '$lib/types';

// GET /api/search?q=query - Search articles using MongoDB (with SQLite fallback)
export const GET: RequestHandler = async ({ url }) => {
  const query = url.searchParams.get('q');
  const limit = parseInt(url.searchParams.get('limit') || '10');

  if (!query || query.trim().length === 0) {
    return json<ApiResponse>(
      { success: false, error: 'Search query is required' },
      { status: 400 }
    );
  }

  try {
    let articles: any[] = [];

    // Try MongoDB first
    try {
      const results = await searchArticles(query.trim(), limit);

      // Transform results to match our Article type
      articles = results.map((doc: any) => ({
        id: doc.id,
        title: doc.title,
        slug: doc.slug,
        summary: doc.summary,
        content: doc.content,
        image_url: doc.image_url,
        author: doc.author,
        category: doc.category,
        published_date: doc.published_date,
        views: doc.views,
        featured: doc.featured
      }));
      console.log(`MongoDB search found ${articles.length} results`);
    } catch (mongoError) {
      // If MongoDB fails, use SQLite fallback
      console.log('MongoDB not available, using SQLite fallback search for query:', query.trim());
      articles = fallbackSearch(query.trim(), limit);
      console.log(`SQLite fallback found ${articles.length} results`);
    }

    return json<ApiResponse>({
      success: true,
      data: {
        query,
        results: articles,
        count: articles.length
      }
    });
  } catch (error) {
    console.error('Search error:', error);
    return json<ApiResponse>(
      { success: false, error: 'Search failed' },
      { status: 500 }
    );
  }
};
