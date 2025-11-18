import db from './database';
import type { Article, Category, PaginatedArticles } from '$lib/types';

// Article queries
export function getAllArticles(page = 1, pageSize = 10): PaginatedArticles {
  const offset = (page - 1) * pageSize;

  const articles = db
    .prepare('SELECT * FROM articles ORDER BY published_date DESC LIMIT ? OFFSET ?')
    .all(pageSize, offset) as Article[];

  const totalResult = db.prepare('SELECT COUNT(*) as count FROM articles').get() as { count: number };
  const total = totalResult.count;

  return {
    articles,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize)
  };
}

export function getFeaturedArticles(): Article[] {
  return db
    .prepare('SELECT * FROM articles WHERE featured = 1 ORDER BY published_date DESC LIMIT 3')
    .all() as Article[];
}

export function getArticleBySlug(slug: string): Article | undefined {
  return db
    .prepare('SELECT * FROM articles WHERE slug = ?')
    .get(slug) as Article | undefined;
}

export function getArticlesByCategory(category: string, page = 1, pageSize = 10): PaginatedArticles {
  const offset = (page - 1) * pageSize;

  const articles = db
    .prepare('SELECT * FROM articles WHERE category = ? ORDER BY published_date DESC LIMIT ? OFFSET ?')
    .all(category, pageSize, offset) as Article[];

  const totalResult = db
    .prepare('SELECT COUNT(*) as count FROM articles WHERE category = ?')
    .get(category) as { count: number };
  const total = totalResult.count;

  return {
    articles,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize)
  };
}

export function getRelatedArticles(currentSlug: string, category: string | null, limit = 3): Article[] {
  if (!category) {
    return db
      .prepare('SELECT * FROM articles WHERE slug != ? ORDER BY published_date DESC LIMIT ?')
      .all(currentSlug, limit) as Article[];
  }

  return db
    .prepare('SELECT * FROM articles WHERE category = ? AND slug != ? ORDER BY published_date DESC LIMIT ?')
    .all(category, currentSlug, limit) as Article[];
}

export function incrementArticleViews(slug: string): void {
  db.prepare('UPDATE articles SET views = views + 1 WHERE slug = ?').run(slug);
}

export function createArticle(article: Omit<Article, 'id' | 'views' | 'published_date'>): number {
  const result = db.prepare(`
    INSERT INTO articles (title, slug, summary, content, image_url, author, category, featured)
    VALUES (@title, @slug, @summary, @content, @image_url, @author, @category, @featured)
  `).run(article);

  return result.lastInsertRowid as number;
}

export function updateArticle(id: number, article: Partial<Article>): void {
  const fields = Object.keys(article).filter(key => key !== 'id');
  const setClause = fields.map(field => `${field} = @${field}`).join(', ');

  db.prepare(`UPDATE articles SET ${setClause} WHERE id = @id`).run({ ...article, id });
}

export function deleteArticle(id: number): void {
  db.prepare('DELETE FROM articles WHERE id = ?').run(id);
}

export function getArticleById(id: number): Article | undefined {
  return db.prepare('SELECT * FROM articles WHERE id = ?').get(id) as Article | undefined;
}

// Category queries
export function getAllCategories(): Category[] {
  return db.prepare('SELECT * FROM categories ORDER BY name').all() as Category[];
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug) as Category | undefined;
}

export function getCategoryArticleCount(slug: string): number {
  const result = db.prepare('SELECT COUNT(*) as count FROM articles WHERE category = ?').get(slug) as { count: number };
  return result.count;
}
