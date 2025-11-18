<script lang="ts">
  import type { PageData } from './$types';
  import CategoryNav from '$lib/components/CategoryNav.svelte';
  import ArticleCard from '$lib/components/ArticleCard.svelte';

  let { data }: { data: PageData } = $props();

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
</script>

<svelte:head>
  <title>{data.article.title} - News Today</title>
  <meta name="description" content={data.article.summary || data.article.title} />
  <meta property="og:title" content={data.article.title} />
  <meta property="og:description" content={data.article.summary || data.article.title} />
  {#if data.article.image_url}
    <meta property="og:image" content={data.article.image_url} />
  {/if}
</svelte:head>

<CategoryNav categories={data.categories} />

<main class="min-h-screen bg-gray-50 dark:bg-gray-900">
  <article class="bg-white dark:bg-gray-800">
    <!-- Hero Image -->
    {#if data.article.image_url}
      <div class="relative h-96 overflow-hidden">
        <img
          src={data.article.image_url}
          alt={data.article.title}
          class="w-full h-full object-cover"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      </div>
    {/if}

    <!-- Article Header -->
    <div class="container mx-auto px-4 py-8 max-w-4xl">
      <div class="mb-8">
        {#if data.article.category}
          <a
            href={`/category/${data.article.category}`}
            class="inline-block text-primary-600 dark:text-primary-400 text-sm font-semibold uppercase tracking-wide hover:underline"
          >
            {data.article.category}
          </a>
        {/if}

        <h1 class="text-4xl md:text-5xl font-bold text-gray-900 dark:text-black mt-4 mb-6">
          {data.article.title}
        </h1>

        {#if data.article.summary}
          <p class="text-xl text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
            {data.article.summary}
          </p>
        {/if}

        <div class="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-400 border-t border-b border-gray-200 dark:border-gray-700 py-4">
          {#if data.article.author}
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span class="font-medium">{data.article.author}</span>
            </div>
          {/if}

          <div class="flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDate(data.article.published_date)}</span>
          </div>

          {#if data.article.views > 0}
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>{data.article.views.toLocaleString()} views</span>
            </div>
          {/if}
        </div>
      </div>

      <!-- Article Content -->
      <div class="article-content prose prose-lg dark:prose-invert max-w-none">
        {@html data.article.content}
      </div>

      <!-- Share Buttons -->
      <div class="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-black mb-4">Share this article</h3>
        <div class="flex gap-4">
          <button class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Share
          </button>
          <button class="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
            Tweet
          </button>
        </div>
      </div>
    </div>
  </article>

  <!-- Related Articles -->
  {#if data.relatedArticles && data.relatedArticles.length > 0}
    <section class="container mx-auto px-4 py-12 max-w-6xl">
      <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">Related Articles</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        {#each data.relatedArticles as article}
          <ArticleCard {article} />
        {/each}
      </div>
    </section>
  {/if}
</main>

<footer class="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8">
  <div class="container mx-auto px-4">
    <div class="text-center text-gray-600 dark:text-gray-400">
      <p>&copy; 2024 News Today. All rights reserved.</p>
      <p class="mt-2 text-sm">Built with SvelteKit</p>
    </div>
  </div>
</footer>

<style>
  :global(.article-content p) {
    @apply mb-4 text-gray-700 dark:text-gray-300 leading-relaxed;
  }

  :global(.article-content h2) {
    @apply text-2xl font-bold text-gray-900 dark:text-black mt-8 mb-4;
  }

  :global(.article-content h3) {
    @apply text-xl font-bold text-gray-900 dark:text-black mt-6 mb-3;
  }

  :global(.article-content a) {
    @apply text-primary-600 dark:text-primary-400 hover:underline;
  }
</style>
