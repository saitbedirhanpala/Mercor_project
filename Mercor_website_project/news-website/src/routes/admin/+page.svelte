<script lang="ts">
  import type { PageData } from './$types';
  import { enhance } from '$app/forms';

  let { data }: { data: PageData } = $props();

  function generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  let showCreateForm = $state(false);
  let editingArticle = $state<number | null>(null);
  let formData = $state({
    title: '',
    slug: '',
    summary: '',
    content: '',
    image_url: '',
    author: '',
    category: '',
    featured: false
  });

  function handleTitleInput(event: Event) {
    const target = event.target as HTMLInputElement;
    formData.title = target.value;
    if (!formData.slug || formData.slug === generateSlug(formData.title)) {
      formData.slug = generateSlug(target.value);
    }
  }

  function resetForm() {
    formData = {
      title: '',
      slug: '',
      summary: '',
      content: '',
      image_url: '',
      author: '',
      category: '',
      featured: false
    };
    editingArticle = null;
    showCreateForm = false;
  }

  function editArticle(id: number) {
    const article = data.articles.find(a => a.id === id);
    if (article) {
      formData = {
        title: article.title,
        slug: article.slug,
        summary: article.summary || '',
        content: article.content,
        image_url: article.image_url || '',
        author: article.author || '',
        category: article.category || '',
        featured: article.featured === 1
      };
      editingArticle = id;
      showCreateForm = true;
    }
  }

  async function handleSave() {
    const url = editingArticle ? `/api/articles/${editingArticle}` : '/api/articles';
    const method = editingArticle ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert(editingArticle ? 'Article updated successfully' : 'Article created successfully');
        resetForm();
        window.location.reload();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || 'Something went wrong'}`);
      }
    } catch (error) {
      alert('Failed to save article');
      console.error(error);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Are you sure you want to delete this article?')) return;

    try {
      const response = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
      if (response.ok) {
        alert('Article deleted successfully');
        window.location.reload();
      } else {
        alert('Failed to delete article');
      }
    } catch (error) {
      alert('Failed to delete article');
      console.error(error);
    }
  }
</script>

<svelte:head>
  <title>Admin Panel - News Today</title>
</svelte:head>

{#if !data.authenticated}
  <!-- Login Form -->
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
    <div class="max-w-md w-full">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6 text-center">Admin Login</h1>

        <form method="POST" action="?/login" use:enhance class="space-y-4">
          <div>
            <label for="username" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              required
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="admin"
            />
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="admin123"
            />
          </div>

          <button
            type="submit"
            class="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
          >
            Login
          </button>

          <p class="text-sm text-gray-600 dark:text-gray-400 text-center mt-4">
            Demo credentials: admin / admin123
          </p>
        </form>
      </div>
    </div>
  </div>
{:else}
  <!-- Admin Dashboard -->
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <header class="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
      <div class="container mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <a href="/" class="text-2xl font-bold text-gray-900 dark:text-white">News Today Admin</a>
        </div>
        <form method="POST" action="?/logout" use:enhance>
          <button
            type="submit"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
          >
            Logout
          </button>
        </form>
      </div>
    </header>

    <main class="container mx-auto px-4 py-8">
      <!-- Action Buttons -->
      <div class="mb-8 flex gap-4">
        <button
          onclick={() => { showCreateForm = !showCreateForm; if (!showCreateForm) resetForm(); }}
          class="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
        >
          {showCreateForm ? 'Cancel' : 'Create New Article'}
        </button>
        <a
          href="/"
          class="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors inline-block"
        >
          View Site
        </a>
      </div>

      <!-- Create/Edit Form -->
      {#if showCreateForm}
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            {editingArticle ? 'Edit Article' : 'Create New Article'}
          </h2>

          <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  bind:value={formData.title}
                  oninput={handleTitleInput}
                  required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Slug *
                </label>
                <input
                  type="text"
                  bind:value={formData.slug}
                  required
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Summary
              </label>
              <textarea
                bind:value={formData.summary}
                rows="3"
                class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Content *
              </label>
              <textarea
                bind:value={formData.content}
                rows="10"
                required
                class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                placeholder="Enter HTML content"
              ></textarea>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  bind:value={formData.image_url}
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Author
                </label>
                <input
                  type="text"
                  bind:value={formData.author}
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  bind:value={formData.category}
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select a category</option>
                  {#each data.categories as category}
                    <option value={category.slug}>{category.name}</option>
                  {/each}
                </select>
              </div>

              <div class="flex items-end">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    bind:checked={formData.featured}
                    class="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Featured Article</span>
                </label>
              </div>
            </div>

            <div class="flex gap-4 pt-4">
              <button
                onclick={handleSave}
                class="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
              >
                {editingArticle ? 'Update' : 'Create'} Article
              </button>
              <button
                onclick={resetForm}
                class="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      {/if}

      <!-- Articles List -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white">All Articles ({data.articles.length})</h2>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Title</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Category</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Author</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Views</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Featured</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
              {#each data.articles as article}
                <tr class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{article.title}</div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">{article.slug}</div>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900 dark:text-white capitalize">{article.category || '-'}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{article.author || '-'}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{article.views}</td>
                  <td class="px-6 py-4">
                    {#if article.featured}
                      <span class="px-2 py-1 text-xs font-semibold bg-yellow-100 text-yellow-800 rounded-full">Featured</span>
                    {:else}
                      <span class="px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-800 rounded-full">Regular</span>
                    {/if}
                  </td>
                  <td class="px-6 py-4 text-sm font-medium space-x-2">
                    <a
                      href={`/article/${article.slug}`}
                      target="_blank"
                      class="text-primary-600 hover:text-primary-900 dark:text-primary-400"
                    >
                      View
                    </a>
                    <button
                      onclick={() => editArticle(article.id)}
                      class="text-blue-600 hover:text-blue-900 dark:text-blue-400"
                    >
                      Edit
                    </button>
                    <button
                      onclick={() => handleDelete(article.id)}
                      class="text-red-600 hover:text-red-900 dark:text-red-400"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
{/if}
