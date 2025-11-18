<script lang="ts">
  import { onMount } from 'svelte';

  interface ExchangeRate {
    currency: string;
    rate: number;
    change: number;
    flag: string;
  }

  let rates: ExchangeRate[] = $state([]);
  let loading = $state(true);
  let error = $state('');
  let lastUpdate = $state('');

  // Popular currencies to display
  const currencies = ['EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY', 'INR'];

  // Currency flags (emoji)
  const currencyFlags: Record<string, string> = {
    EUR: '🇪🇺',
    GBP: '🇬🇧',
    JPY: '🇯🇵',
    CHF: '🇨🇭',
    CAD: '🇨🇦',
    AUD: '🇦🇺',
    CNY: '🇨🇳',
    INR: '🇮🇳',
    USD: '🇺🇸'
  };

  async function fetchExchangeRates() {
    try {
      loading = true;
      error = '';

      // Using exchangerate-api.com (free, reliable, no auth required)
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');

      if (!response.ok) {
        throw new Error('Failed to fetch exchange rates');
      }

      const data = await response.json();

      // Calculate rates and mock changes (in real app, compare with previous data)
      rates = currencies.map(currency => ({
        currency,
        rate: data.rates[currency],
        change: (Math.random() - 0.5) * 2, // Mock change percentage
        flag: currencyFlags[currency]
      }));

      lastUpdate = new Date(data.time_last_updated * 1000).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });

      loading = false;
    } catch (err) {
      error = 'Unable to load exchange rates';
      loading = false;
      console.error('Exchange rates error:', err);
    }
  }

  onMount(() => {
    fetchExchangeRates();
    // Update every 5 minutes
    const interval = setInterval(fetchExchangeRates, 5 * 60 * 1000);
    return () => clearInterval(interval);
  });
</script>

<div class="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 py-2">
  <div class="container mx-auto px-4">
    <div class="flex items-center justify-between">
      <!-- Title -->
      <div class="flex items-center gap-2 min-w-fit">
        <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="text-sm font-semibold text-gray-700 dark:text-gray-300">USD Exchange</span>
      </div>

      <!-- Exchange Rates Ticker -->
      <div class="flex-1 overflow-hidden mx-4">
        {#if loading}
          <div class="flex items-center justify-center">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
          </div>
        {:else if error}
          <div class="text-center text-xs text-red-600 dark:text-red-400">{error}</div>
        {:else}
          <div class="ticker-wrapper">
            <div class="ticker-content">
              {#each [...rates, ...rates] as rate}
                <div class="ticker-item">
                  <span class="text-lg">{rate.flag}</span>
                  <span class="font-semibold text-gray-900 dark:text-white">{rate.currency}</span>
                  <span class="text-gray-600 dark:text-gray-400">{rate.rate.toFixed(4)}</span>
                  <span class={`text-xs font-medium ${rate.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {rate.change >= 0 ? '↑' : '↓'} {Math.abs(rate.change).toFixed(2)}%
                  </span>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>

      <!-- Last Update -->
      {#if lastUpdate && !loading && !error}
        <div class="text-xs text-gray-500 dark:text-gray-400 min-w-fit">
          Updated {lastUpdate}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .ticker-wrapper {
    overflow: hidden;
    position: relative;
    width: 100%;
    height: 28px;
  }

  .ticker-content {
    display: flex;
    gap: 2rem;
    animation: scroll 40s linear infinite;
    white-space: nowrap;
  }

  .ticker-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
  }

  @keyframes scroll {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-50%);
    }
  }

  .ticker-content:hover {
    animation-play-state: paused;
  }

  @media (max-width: 768px) {
    .ticker-item {
      font-size: 0.75rem;
      gap: 0.375rem;
    }

    .ticker-content {
      gap: 1rem;
      animation: scroll 30s linear infinite;
    }
  }
</style>
