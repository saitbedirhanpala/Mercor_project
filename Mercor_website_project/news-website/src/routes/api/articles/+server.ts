import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAllArticles, createArticle, getArticleById } from '$lib/db/queries';
import { syncArticleToMongo } from '$lib/db/mongodb';
import type { ApiResponse } from '$lib/types';

// GET /api/articles - Get all articles with pagination
export const GET: RequestHandler = async ({ url }) => {
  const page = parseInt(url.searchParams.get('page') || '1');
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10');

  try {
    const result = getAllArticles(page, pageSize);
    return json<ApiResponse>({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching articles:', error);
    return json<ApiResponse>(
      { success: false, error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
};

// POST /api/articles - Create a new article
export const POST: RequestHandler = async ({ request }) => {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.slug || !data.content) {
      return json<ApiResponse>(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const articleId = createArticle({
      title: data.title,
      slug: data.slug,
      summary: data.summary || null,
      content: data.content,
      image_url: data.image_url || null,
      author: data.author || null,
      category: data.category || null,
      featured: data.featured ? 1 : 0
    });

    // Sync to MongoDB for search
    const newArticle = getArticleById(articleId as number);
    if (newArticle) {
      await syncArticleToMongo(newArticle);
    }

    return json<ApiResponse>({ success: true, data: { id: articleId } }, { status: 201 });
  } catch (error) {
    console.error('Error creating article:', error);
    return json<ApiResponse>(
      { success: false, error: 'Failed to create article' },
      { status: 500 }
    );
  }
};
