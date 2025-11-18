import type { PageServerLoad } from './$types';
import { getAllArticles, getFeaturedArticles, getAllCategories } from '$lib/db/queries';
import { initializeDatabase, seedDatabase } from '$lib/db/database';
import { syncAllArticlesToMongo } from '$lib/db/sync';

// Initialize database on first load
initializeDatabase();
seedDatabase();

// Sync articles to MongoDB for search (only once on startup)
// This is optional - search will fallback to SQLite if MongoDB is not available
let mongoSynced = false;
if (!mongoSynced) {
  syncAllArticlesToMongo().then(() => {
    mongoSynced = true;
    console.log('Articles synced to MongoDB for fast search');
  }).catch((error) => {
    console.log('MongoDB not available - search will use SQLite fallback');
    mongoSynced = true; // Don't retry
  });
}

export const load: PageServerLoad = async ({ url }) => {
  const page = parseInt(url.searchParams.get('page') || '1');
  const pageSize = 10;

  const featured = getFeaturedArticles();
  const paginatedArticles = getAllArticles(page, pageSize);
  const categories = getAllCategories();

  return {
    featured,
    articles: paginatedArticles.articles,
    pagination: {
      currentPage: paginatedArticles.page,
      totalPages: paginatedArticles.totalPages,
      total: paginatedArticles.total
    },
    categories
  };
};
