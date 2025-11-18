import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAllCategories } from '$lib/db/queries';
import type { ApiResponse } from '$lib/types';

// GET /api/categories - Get all categories
export const GET: RequestHandler = async () => {
  try {
    const categories = getAllCategories();
    return json<ApiResponse>({ success: true, data: categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return json<ApiResponse>(
      { success: false, error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
};
