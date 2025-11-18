import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { validateSession } from '$lib/cms/auth';
import { db } from '$lib/db/database';
import { calculateSEOScore } from '$lib/cms/seo-scorer';

export const load: PageServerLoad = async ({ cookies }) => {
  // Validate session
  const sessionId = cookies.get('cms_session');

  if (!sessionId) {
    throw redirect(302, '/internal-cms-dashboard-2024/login');
  }

  const user = validateSession(sessionId);

  if (!user) {
    // Session expired or invalid
    cookies.delete('cms_session', { path: '/' });
    throw redirect(302, '/internal-cms-dashboard-2024/login');
  }

  // Get article statistics
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'published' OR status IS NULL THEN 1 ELSE 0 END) as published,
      SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as drafts,
      SUM(views) as total_views
    FROM articles
  `).get() as { total: number; published: number; drafts: number; total_views: number };

  // Get recent articles with SEO scores
  const recentArticles = db.prepare(`
    SELECT
      id, title, slug, category, published_date, views, status,
      content, content_html, meta_title, meta_description,
      meta_keywords, image_url, seo_score
    FROM articles
    ORDER BY published_date DESC
    LIMIT 10
  `).all() as any[];

  // Calculate SEO scores for articles that don't have them
  const articlesWithSEO = recentArticles.map(article => {
    let seoScore = article.seo_score;

    // Calculate if not cached
    if (!seoScore) {
      const analysis = calculateSEOScore({
        title: article.title,
        meta_title: article.meta_title,
        meta_description: article.meta_description,
        content: article.content,
        content_html: article.content_html,
        slug: article.slug,
        category: article.category,
        image_url: article.image_url,
        meta_keywords: article.meta_keywords
      });
      seoScore = analysis.percentage;

      // Update cache in database
      db.prepare('UPDATE articles SET seo_score = ? WHERE id = ?')
        .run(seoScore, article.id);
    }

    return {
      id: article.id,
      title: article.title,
      slug: article.slug,
      category: article.category,
      published_date: article.published_date,
      views: article.views,
      status: article.status || 'published',
      seo_score: seoScore
    };
  });

  // Get category statistics
  const categoryStats = db.prepare(`
    SELECT category, COUNT(*) as count
    FROM articles
    WHERE category IS NOT NULL
    GROUP BY category
    ORDER BY count DESC
  `).all() as { category: string; count: number }[];

  return {
    user: {
      username: user.username,
      role: user.role
    },
    stats: {
      total: stats.total,
      published: stats.published,
      drafts: stats.drafts || 0,
      totalViews: stats.total_views || 0
    },
    articles: articlesWithSEO,
    categoryStats
  };
};
