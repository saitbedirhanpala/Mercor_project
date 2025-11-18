<script lang="ts">
  import { goto } from '$app/navigation';
  import type { PageData } from './$types';

  export let data: PageData;

  async function handleLogout() {
    const response = await fetch('/api/cms/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' })
    });

    if (response.ok) {
      goto('/internal-cms-dashboard-2024/login');
    }
  }

  function getSEOScoreColor(score: number): string {
    if (score >= 90) return 'text-green-500 bg-green-500/10 border-green-500/20';
    if (score >= 70) return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    if (score >= 50) return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
    return 'text-red-500 bg-red-500/10 border-red-500/20';
  }

  function getSEOScoreRating(score: number): string {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Fair';
    return 'Poor';
  }

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function getStatusBadge(status: string): { color: string; label: string } {
    switch (status) {
      case 'published':
        return { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Published' };
      case 'draft':
        return { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Draft' };
      case 'scheduled':
        return { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'Scheduled' };
      default:
        return { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Published' };
    }
  }
</script>

<svelte:head>
  <title>CMS Dashboard - {data.user.username}</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="min-h-screen bg-gray-950">
  <!-- Header -->
  <header class="bg-gray-900 border-b border-gray-800 sticky top-0 z-10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <div class="flex items-center gap-3">
          <svg class="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <div>
            <h1 class="text-xl font-bold text-white">CMS Dashboard</h1>
            <p class="text-xs text-gray-400">Content Management System</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="text-right">
            <p class="text-sm font-medium text-white">{data.user.username}</p>
            <p class="text-xs text-gray-400 capitalize">{data.user.role}</p>
          </div>
          <button
            on:click={handleLogout}
            class="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm font-medium transition-colors border border-gray-700"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>

  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <!-- Total Articles -->
      <div class="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-400 text-sm font-medium">Total Articles</p>
            <p class="text-3xl font-bold text-white mt-2">{data.stats.total}</p>
          </div>
          <div class="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Published -->
      <div class="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-400 text-sm font-medium">Published</p>
            <p class="text-3xl font-bold text-green-400 mt-2">{data.stats.published}</p>
          </div>
          <div class="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Drafts -->
      <div class="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-400 text-sm font-medium">Drafts</p>
            <p class="text-3xl font-bold text-gray-400 mt-2">{data.stats.drafts}</p>
          </div>
          <div class="w-12 h-12 bg-gray-500/10 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Total Views -->
      <div class="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-400 text-sm font-medium">Total Views</p>
            <p class="text-3xl font-bold text-purple-400 mt-2">{data.stats.totalViews.toLocaleString()}</p>
          </div>
          <div class="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <a
        href="/internal-cms-dashboard-2024/articles/new"
        class="bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-xl p-6 flex items-center gap-4 transition-all shadow-lg hover:shadow-xl"
      >
        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        <div>
          <h3 class="font-semibold">New Article</h3>
          <p class="text-sm text-primary-100">Create new content</p>
        </div>
      </a>

      <a
        href="/internal-cms-dashboard-2024/media"
        class="bg-gray-900 border border-gray-800 hover:border-gray-700 text-white rounded-xl p-6 flex items-center gap-4 transition-all"
      >
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <div>
          <h3 class="font-semibold">Media Library</h3>
          <p class="text-sm text-gray-400">Manage images</p>
        </div>
      </a>

      <a
        href="/internal-cms-dashboard-2024/categories"
        class="bg-gray-900 border border-gray-800 hover:border-gray-700 text-white rounded-xl p-6 flex items-center gap-4 transition-all"
      >
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
        <div>
          <h3 class="font-semibold">Categories</h3>
          <p class="text-sm text-gray-400">Organize content</p>
        </div>
      </a>
    </div>

    <!-- Recent Articles Table -->
    <div class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
        <h2 class="text-lg font-semibold text-white">Recent Articles</h2>
        <a
          href="/internal-cms-dashboard-2024/articles"
          class="text-sm text-primary-400 hover:text-primary-300 font-medium"
        >
          View All →
        </a>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-950">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Title</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Category</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">SEO</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Views</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800">
            {#each data.articles as article}
              {@const statusInfo = getStatusBadge(article.status)}
              {@const seoColor = getSEOScoreColor(article.seo_score)}
              <tr class="hover:bg-gray-850 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex flex-col">
                    <a
                      href="/article/{article.slug}"
                      target="_blank"
                      class="text-white font-medium hover:text-primary-400 transition-colors"
                    >
                      {article.title}
                    </a>
                    <span class="text-xs text-gray-500 mt-1">/article/{article.slug}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-300 text-sm capitalize">{article.category || '-'}</span>
                </td>
                <td class="px-6 py-4">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border {statusInfo.color}">
                    {statusInfo.label}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 bg-gray-800 rounded-full h-2 w-16">
                      <div
                        class="h-2 rounded-full transition-all"
                        class:bg-green-500={article.seo_score >= 90}
                        class:bg-yellow-500={article.seo_score >= 70 && article.seo_score < 90}
                        class:bg-orange-500={article.seo_score >= 50 && article.seo_score < 70}
                        class:bg-red-500={article.seo_score < 50}
                        style="width: {article.seo_score}%"
                      ></div>
                    </div>
                    <span class="text-sm font-medium {seoColor.split(' ')[0]} whitespace-nowrap">
                      {article.seo_score}%
                    </span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-300 text-sm">{article.views.toLocaleString()}</span>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-400 text-sm">{formatDate(article.published_date)}</span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <a
                      href="/internal-cms-dashboard-2024/articles/{article.id}"
                      class="text-primary-400 hover:text-primary-300 transition-colors"
                      title="Edit"
                    >
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </a>
                    <a
                      href="/article/{article.slug}"
                      target="_blank"
                      class="text-gray-400 hover:text-gray-300 transition-colors"
                      title="View"
                    >
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </a>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Category Stats -->
    {#if data.categoryStats.length > 0}
      <div class="mt-8 bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 class="text-lg font-semibold text-white mb-4">Content by Category</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {#each data.categoryStats as stat}
            <div class="bg-gray-950 border border-gray-800 rounded-lg p-4">
              <p class="text-gray-400 text-sm capitalize">{stat.category}</p>
              <p class="text-2xl font-bold text-white mt-1">{stat.count}</p>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  </main>
</div>
