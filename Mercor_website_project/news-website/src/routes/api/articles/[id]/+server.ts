import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getArticleById, updateArticle, deleteArticle } from '$lib/db/queries';
import { syncArticleToMongo, deleteArticleFromMongo } from '$lib/db/mongodb';
import type { ApiResponse } from '$lib/types';

// GET /api/articles/[id] - Get a single article
export const GET: RequestHandler = async ({ params }) => {
  try {
    const id = parseInt(params.id);
    const article = getArticleById(id);

    if (!article) {
      return json<ApiResponse>(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    return json<ApiResponse>({ success: true, data: article });
  } catch (error) {
    console.error('Error fetching article:', error);
    return json<ApiResponse>(
      { success: false, error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
};

// PUT /api/articles/[id] - Update an article
export const PUT: RequestHandler = async ({ params, request }) => {
  try {
    const id = parseInt(params.id);
    const data = await request.json();

    // Check if article exists
    const existing = getArticleById(id);
    if (!existing) {
      return json<ApiResponse>(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    // Build update object with only provided fields
    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.summary !== undefined) updateData.summary = data.summary;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.image_url !== undefined) updateData.image_url = data.image_url;
    if (data.author !== undefined) updateData.author = data.author;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.featured !== undefined) updateData.featured = data.featured ? 1 : 0;

    updateArticle(id, updateData);

    // Sync updated article to MongoDB
    const updatedArticle = getArticleById(id);
    if (updatedArticle) {
      await syncArticleToMongo(updatedArticle);
    }

    return json<ApiResponse>({ success: true, data: { id } });
  } catch (error) {
    console.error('Error updating article:', error);
    return json<ApiResponse>(
      { success: false, error: 'Failed to update article' },
      { status: 500 }
    );
  }
};

// DELETE /api/articles/[id] - Delete an article
export const DELETE: RequestHandler = async ({ params }) => {
  try {
    const id = parseInt(params.id);

    // Check if article exists
    const existing = getArticleById(id);
    if (!existing) {
      return json<ApiResponse>(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    deleteArticle(id);

    // Delete from MongoDB
    await deleteArticleFromMongo(id);

    return json<ApiResponse>({ success: true, data: { id } });
  } catch (error) {
    console.error('Error deleting article:', error);
    return json<ApiResponse>(
      { success: false, error: 'Failed to delete article' },
      { status: 500 }
    );
  }
};
