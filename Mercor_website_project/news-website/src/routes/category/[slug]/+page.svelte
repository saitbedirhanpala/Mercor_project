<script lang="ts">
  import type { PageData } from './$types';
  import CategoryNav from '$lib/components/CategoryNav.svelte';
  import ArticleCard from '$lib/components/ArticleCard.svelte';
  import Pagination from '$lib/components/Pagination.svelte';

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>{data.category.name} News - News Today</title>
  <meta name="description" content={`Latest ${data.category.name.toLowerCase()} news and stories from News Today`} />
</svelte:head>

<CategoryNav categories={data.categories} />

<main class="min-h-screen bg-gray-50 dark:bg-gray-900">
  <div class="container mx-auto px-4 py-8">
    <!-- Category Header -->
    <div class="mb-12">
      <h1 class="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white capitalize mb-4">
        {data.category.name}
      </h1>
      <p class="text-xl text-gray-600 dark:text-gray-400">
        {data.pagination.total} {data.pagination.total === 1 ? 'article' : 'articles'} in this category
      </p>
    </div>

    <!-- Articles Grid -->
    {#if data.articles && data.articles.length > 0}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {#each data.articles as article}
          <ArticleCard {article} />
        {/each}
      </div>

      <!-- Pagination -->
      <Pagination
        currentPage={data.pagination.currentPage}
        totalPages={data.pagination.totalPages}
        baseUrl={`/category/${data.category.slug}`}
      />
    {:else}
      <div class="text-center py-12">
        <p class="text-gray-500 dark:text-gray-400 text-lg">No articles found in this category</p>
      </div>
    {/if}
  </div>
</main>

<footer class="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 mt-12">
  <div class="container mx-auto px-4">
    <div class="text-center text-gray-600 dark:text-gray-400">
      <p>&copy; 2024 News Today. All rights reserved.</p>
      <p class="mt-2 text-sm">Built with SvelteKit</p>
    </div>
  </div>
</footer>
