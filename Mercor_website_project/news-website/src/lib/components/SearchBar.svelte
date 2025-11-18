<script lang="ts">
  import { goto } from '$app/navigation';
  import type { Article } from '$lib/types';

  let searchQuery = $state('');
  let searchResults = $state<Article[]>([]);
  let isSearching = $state(false);
  let showResults = $state(false);
  let searchTimeout: NodeJS.Timeout;

  async function handleSearch() {
    if (searchQuery.trim().length < 2) {
      searchResults = [];
      showResults = false;
      return;
    }

    isSearching = true;

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();

      if (data.success) {
        searchResults = data.data.results;
        showResults = true;
      } else {
        searchResults = [];
      }
    } catch (error) {
      console.error('Search error:', error);
      searchResults = [];
    } finally {
      isSearching = false;
    }
  }

  function handleInput() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      handleSearch();
    }, 300); // Debounce search by 300ms
  }

  function handleResultClick(slug: string) {
    showResults = false;
    searchQuery = '';
    searchResults = [];
    goto(`/article/${slug}`);
  }

  function handleClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.search-container')) {
      showResults = false;
    }
  }

  $effect(() => {
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  });
</script>

<div class="search-container relative">
  <div class="relative">
    <input
      type="text"
      bind:value={searchQuery}
      oninput={handleInput}
      onfocus={() => searchQuery.length >= 2 && searchResults.length > 0 && (showResults = true)}
      placeholder="Search news..."
      class="w-full md:w-64 px-4 py-2 pl-10 pr-4 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
    />

    <div class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
      {#if isSearching}
        <svg class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      {:else}
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      {/if}
    </div>
  </div>

  <!-- Search Results Dropdown -->
  {#if showResults && searchResults.length > 0}
    <div class="absolute z-50 w-full md:w-96 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 max-h-96 overflow-y-auto">
      <div class="p-2">
        <div class="text-xs text-gray-500 dark:text-gray-400 px-3 py-2 font-medium">
          Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
        </div>
        {#each searchResults as article}
          <button
            onclick={() => handleResultClick(article.slug)}
            class="w-full text-left px-3 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors group"
          >
            <div class="flex gap-3">
              {#if article.image_url}
                <img
                  src={article.image_url}
                  alt={article.title}
                  class="w-16 h-16 object-cover rounded"
                />
              {:else}
                <div class="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded"></div>
              {/if}

              <div class="flex-1 min-w-0">
                <h4 class="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 line-clamp-2">
                  {article.title}
                </h4>
                {#if article.summary}
                  <p class="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                    {article.summary}
                  </p>
                {/if}
                <div class="flex items-center gap-2 mt-1">
                  {#if article.category}
                    <span class="text-xs text-primary-600 dark:text-primary-400 capitalize">
                      {article.category}
                    </span>
                  {/if}
                  {#if article.author}
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                      • {article.author}
                    </span>
                  {/if}
                </div>
              </div>
            </div>
          </button>
        {/each}
      </div>
    </div>
  {/if}

  {#if showResults && searchQuery.length >= 2 && searchResults.length === 0 && !isSearching}
    <div class="absolute z-50 w-full md:w-96 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-4">
      <p class="text-sm text-gray-600 dark:text-gray-400 text-center">
        No results found for "{searchQuery}"
      </p>
    </div>
  {/if}
</div>

<style>
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
