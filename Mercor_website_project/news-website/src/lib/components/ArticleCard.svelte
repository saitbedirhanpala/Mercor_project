<script lang="ts">
  import type { Article } from '$lib/types';

  interface Props {
    article: Article;
    featured?: boolean;
  }

  let { article, featured = false }: Props = $props();

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
</script>

<article class={`group cursor-pointer ${featured ? 'featured-article' : 'article-card'}`}>
  <a href={`/article/${article.slug}`} class="block h-full">
    <div class={`relative overflow-hidden rounded-lg ${featured ? 'h-96' : 'h-48'}`}>
      {#if article.image_url}
        <img
          src={article.image_url}
          alt={article.title}
          class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      {:else}
        <div class="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600"></div>
      {/if}
      <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      {#if article.featured}
        <span class="absolute top-4 right-4 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full">
          Featured
        </span>
      {/if}
    </div>

    <div class={`${featured ? 'mt-6' : 'mt-4'}`}>
      {#if article.category}
        <span class="text-primary-600 dark:text-primary-400 text-sm font-semibold uppercase tracking-wide">
          {article.category}
        </span>
      {/if}

      <h3 class={`font-bold text-gray-900 dark:text-black mt-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors ${featured ? 'text-3xl' : 'text-xl'}`}>
        {article.title}
      </h3>

      {#if article.summary}
        <p class={`text-gray-600 dark:text-gray-300 ${featured ? 'mt-4 text-lg' : 'mt-2'} line-clamp-3`}>
          {article.summary}
        </p>
      {/if}

      <div class="flex items-center gap-4 mt-4 text-sm text-gray-500 dark:text-gray-300">
        {#if article.author}
          <span class="flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {article.author}
          </span>
        {/if}
        <span class="flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {formatDate(article.published_date)}
        </span>
        {#if article.views > 0}
          <span class="flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {article.views.toLocaleString()}
          </span>
        {/if}
      </div>
    </div>
  </a>
</article>

<style>
  .article-card {
    @apply bg-white dark:bg-gray-800/90 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-xl border border-gray-200 dark:border-gray-700;
  }

  .featured-article {
    @apply bg-white dark:bg-gray-800/90 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700;
  }

  .line-clamp-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
