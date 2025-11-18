<script lang="ts">
  import type { PageData } from './$types';
  import ArticleCard from '$lib/components/ArticleCard.svelte';
  import CategoryNav from '$lib/components/CategoryNav.svelte';
  import Pagination from '$lib/components/Pagination.svelte';

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>News Today - Your Source for Breaking News and Stories</title>
  <meta name="description" content="Stay informed with the latest news in technology, politics, sports, entertainment, and business." />
</svelte:head>

<CategoryNav categories={data.categories} />

<main class="min-h-screen bg-gray-50 dark:bg-gray-950">
  <div class="container mx-auto px-4 py-8">
    <!-- Featured Articles Section -->
    {#if data.featured && data.featured.length > 0}
      <section class="mb-12">
        <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Featured Stories</h2>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {#each data.featured as article}
            <ArticleCard {article} featured={true} />
          {/each}
        </div>
      </section>
    {/if}

    <!-- Latest Articles Section -->
    <section>
      <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Latest News</h2>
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
          baseUrl="/"
        />
      {:else}
        <div class="text-center py-12">
          <p class="text-gray-500 dark:text-gray-400 text-lg">No articles found</p>
        </div>
      {/if}
    </section>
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
