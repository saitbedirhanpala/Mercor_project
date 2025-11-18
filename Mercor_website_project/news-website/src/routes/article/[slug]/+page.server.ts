import type { PageServerLoad } from './$types';
import { getArticleBySlug, getRelatedArticles, incrementArticleViews, getAllCategories } from '$lib/db/queries';
import { error } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params }) => {
  const article = getArticleBySlug(params.slug);

  if (!article) {
    throw error(404, 'Article not found');
  }

  // Increment view count
  incrementArticleViews(params.slug);

  // Get related articles
  const relatedArticles = getRelatedArticles(article.slug, article.category, 3);

  // Get categories for navigation
  const categories = getAllCategories();

  return {
    article: {
      ...article,
      views: article.views + 1 // Include the incremented view
    },
    relatedArticles,
    categories
  };
};
