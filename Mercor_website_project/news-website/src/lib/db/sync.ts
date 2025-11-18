import { getAllArticles } from './queries';
import { syncArticleToMongo, initializeSearchIndexes } from './mongodb';

// Sync all articles from SQLite to MongoDB
export async function syncAllArticlesToMongo() {
  try {
    console.log('Starting sync of articles to MongoDB...');

    // Initialize search indexes first
    await initializeSearchIndexes();

    // Get all articles from SQLite (no pagination)
    const { articles } = getAllArticles(1, 1000);

    // Sync each article to MongoDB
    for (const article of articles) {
      await syncArticleToMongo(article);
    }

    console.log(`Successfully synced ${articles.length} articles to MongoDB`);
  } catch (error) {
    console.error('Error syncing articles to MongoDB:', error);
  }
}
