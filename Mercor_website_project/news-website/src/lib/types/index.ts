// Database types
export interface Article {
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
  featured: number; // SQLite uses 0/1 for boolean
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

// API types
export interface ArticleWithCategory extends Article {
  category_name?: string;
}

export interface PaginatedArticles {
  articles: Article[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ArticleFormData {
  title: string;
  slug: string;
  summary: string;
  content: string;
  image_url: string;
  author: string;
  category: string;
  featured?: boolean;
}

// Admin types
export interface AdminSession {
  authenticated: boolean;
  username?: string;
}

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
