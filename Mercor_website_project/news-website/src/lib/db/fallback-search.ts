import db from './database';
import type { Article } from '$lib/types';

// Fallback search using SQLite when MongoDB is not available
export function fallbackSearch(query: string, limit = 10): Article[] {
  const searchTerm = `%${query}%`;

  const results = db
    .prepare(`
      SELECT * FROM articles
      WHERE
        title LIKE ? OR
        summary LIKE ? OR
        content LIKE ? OR
        author LIKE ? OR
        category LIKE ?
      ORDER BY
        CASE
          WHEN title LIKE ? THEN 1
          WHEN summary LIKE ? THEN 2
          WHEN category LIKE ? THEN 3
          ELSE 4
        END,
        published_date DESC
      LIMIT ?
    `)
    .all(
      searchTerm, searchTerm, searchTerm, searchTerm, searchTerm,
      searchTerm, searchTerm, searchTerm,
      limit
    ) as Article[];

  return results;
}
