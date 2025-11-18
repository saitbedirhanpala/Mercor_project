import { MongoClient } from 'mongodb';
import { dev } from '$app/environment';

// MongoDB connection string - using local MongoDB or MongoDB Atlas
// For local development, use: mongodb://localhost:27017
// For production, use your MongoDB Atlas connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'news_website';

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!global._mongoClientPromise) {
  client = new MongoClient(MONGODB_URI);
  global._mongoClientPromise = client.connect();
}

clientPromise = global._mongoClientPromise;

export async function getMongoClient() {
  return await clientPromise;
}

export async function getSearchCollection() {
  const client = await getMongoClient();
  const db = client.db(DB_NAME);
  return db.collection('articles');
}

// Initialize search indexes
export async function initializeSearchIndexes() {
  try {
    const collection = await getSearchCollection();

    // Create text index for full-text search
    await collection.createIndex(
      {
        title: 'text',
        summary: 'text',
        content: 'text',
        author: 'text',
        category: 'text'
      },
      {
        weights: {
          title: 10,      // Title has highest weight
          summary: 5,     // Summary has medium-high weight
          content: 3,     // Content has medium weight
          author: 2,      // Author has low weight
          category: 2     // Category has low weight
        },
        name: 'article_search_index'
      }
    );

    // Create additional indexes for faster queries
    await collection.createIndex({ slug: 1 }, { unique: true });
    await collection.createIndex({ category: 1 });
    await collection.createIndex({ published_date: -1 });

    if (dev) {
      console.log('MongoDB search indexes initialized');
    }
  } catch (error) {
    console.error('Error initializing search indexes:', error);
  }
}

// Sync article from SQLite to MongoDB
export async function syncArticleToMongo(article: {
  id: number;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  image_url: string | null;
  author: string | null;
  category: string | null;
  published_date: string;
  views: number;
  featured: number;
}) {
  try {
    const collection = await getSearchCollection();

    // Upsert article (update if exists, insert if not)
    await collection.updateOne(
      { id: article.id },
      {
        $set: {
          ...article,
          // Store a plain text version of content for better searching
          contentText: article.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
          synced_at: new Date()
        }
      },
      { upsert: true }
    );

    if (dev) {
      console.log(`Article "${article.title}" synced to MongoDB`);
    }
  } catch (error) {
    console.error('Error syncing article to MongoDB:', error);
  }
}

// Delete article from MongoDB
export async function deleteArticleFromMongo(articleId: number) {
  try {
    const collection = await getSearchCollection();
    await collection.deleteOne({ id: articleId });

    if (dev) {
      console.log(`Article ${articleId} deleted from MongoDB`);
    }
  } catch (error) {
    console.error('Error deleting article from MongoDB:', error);
  }
}

// Search articles in MongoDB
export async function searchArticles(query: string, limit = 10) {
  const collection = await getSearchCollection();

  // Perform text search
  const results = await collection
    .find(
      { $text: { $search: query } },
      {
        score: { $meta: 'textScore' }
      }
    )
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .toArray();

  return results;
}

// Type augmentation for global
declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}
