<script lang="ts">
  import type { Category } from '$lib/types';
  import { page } from '$app/stores';
  import SearchBar from './SearchBar.svelte';
  import ExchangeWidget from './ExchangeWidget.svelte';

  interface Props {
    categories: Category[];
  }

  let { categories }: Props = $props();

  function isActive(slug: string): boolean {
    return $page.url.pathname === `/category/${slug}`;
  }

  function isHome(): boolean {
    return $page.url.pathname === '/';
  }
</script>

<nav class="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 shadow-sm">
  <div class="container mx-auto px-4">
    <div class="flex items-center justify-between py-4">
      <div class="flex items-center gap-8">
        <a href="/" class="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
          <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
          <span class="hidden sm:inline">News Today</span>
        </a>

        <ul class="hidden md:flex items-center gap-6">
          <li>
            <a
              href="/"
              class={`font-medium transition-colors ${isHome() ? 'text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400'}`}
            >
              Home
            </a>
          </li>
          {#each categories as category}
            <li>
              <a
                href={`/category/${category.slug}`}
                class={`font-medium transition-colors capitalize ${isActive(category.slug) ? 'text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400'}`}
              >
                {category.name}
              </a>
            </li>
          {/each}
        </ul>
      </div>

      <div class="flex items-center gap-4">
        <!-- Search Bar -->
        <div class="hidden lg:block">
          <SearchBar />
        </div>

        <button
          onclick={() => {
            document.documentElement.classList.toggle('dark');
          }}
          class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Toggle dark mode"
        >
          <svg class="w-5 h-5 dark:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
          <svg class="w-5 h-5 hidden dark:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </button>

        <a
          href="/admin"
          class="hidden sm:block px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
        >
          Admin
        </a>
      </div>
    </div>

    <!-- Mobile Search and Menu -->
    <div class="md:hidden pb-4 space-y-3">
      <!-- Mobile Search Bar -->
      <div class="lg:hidden">
        <SearchBar />
      </div>

      <!-- Mobile Navigation -->
      <ul class="flex items-center gap-4 overflow-x-auto">
        <li class="whitespace-nowrap">
          <a
            href="/"
            class={`text-sm font-medium transition-colors ${isHome() ? 'text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-300'}`}
          >
            Home
          </a>
        </li>
        {#each categories as category}
          <li class="whitespace-nowrap">
            <a
              href={`/category/${category.slug}`}
              class={`text-sm font-medium transition-colors capitalize ${isActive(category.slug) ? 'text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-300'}`}
            >
              {category.name}
            </a>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</nav>

<!-- Exchange Widget -->
<ExchangeWidget />
