import type { PageServerLoad } from './$types';
import { getArticlesByCategory, getCategoryBySlug, getAllCategories } from '$lib/db/queries';
import { error } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, url }) => {
  const category = getCategoryBySlug(params.slug);

  if (!category) {
    throw error(404, 'Category not found');
  }

  const page = parseInt(url.searchParams.get('page') || '1');
  const pageSize = 10;

  const paginatedArticles = getArticlesByCategory(params.slug, page, pageSize);
  const categories = getAllCategories();

  return {
    category,
    articles: paginatedArticles.articles,
    pagination: {
      currentPage: paginatedArticles.page,
      totalPages: paginatedArticles.totalPages,
      total: paginatedArticles.total
    },
    categories
  };
};
