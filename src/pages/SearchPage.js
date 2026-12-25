// Search Page — Live search & multi-filter across Active Stores, Videos, Gender, Category, Occasion & Budget

import { PUBLIC_CONFIG } from '../config.js';
import { INSTAGRAM_VIDEOS } from '../data/instagramVideos.js';
import { fetchVideos } from '../services/videoService.js';
import {
  fetchActiveStores,
  DEFAULT_SEARCH_CATEGORIES,
  matchesStoreCategory,
  matchesStoreGender,
  matchesStoreOccasion,
  matchesStoreBudget,
} from '../services/storeService.js';
import { escapeHtml } from '../utils/dom.js';

export async function renderSearchPage(container, navigate, urlQuery = new URLSearchParams()) {
  let activeStores = [];
  let activeVideos = INSTAGRAM_VIDEOS;

  try {
    const [fetchedStores, fetchedVideos] = await Promise.all([
      fetchActiveStores().catch(() => []),
      fetchVideos().catch(() => INSTAGRAM_VIDEOS),
    ]);
    activeStores = fetchedStores || [];
    if (Array.isArray(fetchedVideos) && fetchedVideos.length > 0) {
      const metaById = new Map(INSTAGRAM_VIDEOS.map((iv) => [iv.id, iv]));
      activeVideos = fetchedVideos.map((v) => {
        const meta = metaById.get(v.id);
        return meta ? { ...meta, ...v, title: v.title || meta.title } : v;
      });
    }
  } catch {
    activeStores = [];
  }

  let query = urlQuery?.get('q') || '';
  let selectedCategory = urlQuery?.get('category') || 'All';
  let selectedGender = (urlQuery?.get('gender') || 'all').toLowerCase();
  if (!['all', 'men', 'women'].includes(selectedGender)) selectedGender = 'all';
  let selectedOccasion = urlQuery?.get('occasion') || '';
  let minPrice = urlQuery?.get('minPrice') || '';
  let maxPrice = urlQuery?.get('maxPrice') || '';
  let budgetLabel = urlQuery?.get('budget') || '';

  const categoryChoices = [...DEFAULT_SEARCH_CATEGORIES];
  if (selectedCategory !== 'All' && !categoryChoices.includes(selectedCategory)) {
    categoryChoices.unshift(selectedCategory);
  }

  container.innerHTML = `
    <div class="max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-12 animate-fade-up font-sans">
      <div class="sticky top-[65px] z-20 bg-[#FAF9F7]/95 backdrop-blur-md pt-1 pb-4">
        <label for="global-search-input" class="sr-only">Search stores, cities, or categories</label>
        <div class="relative flex items-center">
          <svg class="w-5 h-5 text-[#57534E] absolute left-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7"></circle>
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 20l-3.5-3.5"></path>
          </svg>
          <input
            id="global-search-input"
            type="text"
            inputmode="search"
            value="${escapeHtml(query)}"
            placeholder="Search stores, cities, sarees, kurtas, jewellery..."
            autocomplete="off"
            class="w-full pl-12 pr-10 py-3.5 rounded-2xl border border-[#DCD6C9] bg-white text-sm sm:text-base text-[#141413] placeholder:text-[#A8A29E] focus:border-[#CD0000] outline-none"
          />
          <button
            id="clear-global-search-btn"
            type="button"
            class="${query ? '' : 'hidden'} absolute right-3.5 p-1 text-[#78716C] hover:text-[#141413] transition-colors cursor-pointer"
            aria-label="Clear search"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Gender & Active Structured Filter Bar -->
        <div id="search-active-filters" class="mt-3 flex flex-wrap items-center gap-2">
          <div class="inline-flex items-center p-0.5 rounded-full bg-white border border-[#DCD6C9]">
            ${['all', 'men', 'women']
              .map(
                (g) => `
              <button
                type="button"
                data-search-gender="${g}"
                class="px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedGender === g ? 'bg-[#141413] text-white' : 'text-[#57534E] hover:text-[#141413]'
                }"
              >
                ${g === 'all' ? 'All' : g === 'men' ? 'Men' : 'Women'}
              </button>
            `
              )
              .join('')}
          </div>
          <div id="search-extra-badges" class="flex flex-wrap items-center gap-1.5"></div>
        </div>

        <!-- Categories Shortcut Filter Pills -->
        <div class="mt-3 space-y-1">
          <div class="flex items-center justify-between px-1">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">Categories</span>
            <button type="button" id="clear-cat-filter" class="${selectedCategory === 'All' ? 'hidden' : ''} text-[11px] font-semibold text-[#CD0000] hover:underline cursor-pointer">
              Reset category
            </button>
          </div>
          <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar flex-nowrap w-full">
            <button
              type="button"
              data-search-cat="All"
              class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#CD0000] text-white'
                  : 'bg-white border border-[#DCD6C9] text-[#57534E] hover:text-[#CD0000] hover:border-[#CD0000]'
              }"
            >
              All Categories
            </button>
            ${categoryChoices
              .map(
                (cat) => `
              <button
                type="button"
                data-search-cat="${escapeHtml(cat)}"
                class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#CD0000] text-white'
                    : 'bg-white border border-[#DCD6C9] text-[#57534E] hover:text-[#CD0000] hover:border-[#CD0000]'
                }"
              >
                ${escapeHtml(cat)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <!-- Quick City Chips -->
        <div class="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar flex-nowrap w-full">
          ${PUBLIC_CONFIG.cities
            .map(
              (city) => `
            <button
              type="button"
              data-quick-query="${escapeHtml(city)}"
              class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#DCD6C9] text-[#57534E] hover:text-[#CD0000] hover:border-[#CD0000] whitespace-nowrap transition-colors cursor-pointer"
            >
              ${escapeHtml(city)}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div id="search-results" class="mt-2 space-y-8"></div>
    </div>
  `;

  const inputEl = container.querySelector('#global-search-input');
  const resultsEl = container.querySelector('#search-results');
  const extraBadgesEl = container.querySelector('#search-extra-badges');
  const clearBtn = container.querySelector('#clear-global-search-btn');

  const renderExtraBadges = () => {
    if (!extraBadgesEl) return;
    const chips = [];
    if (selectedOccasion) {
      chips.push(`
        <button type="button" id="badge-clear-occasion" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#CD0000]/10 text-[#CD0000] text-xs font-semibold cursor-pointer hover:bg-[#CD0000]/20">
          <span>Occasion: ${escapeHtml(selectedOccasion)}</span>
          <span aria-hidden="true">&times;</span>
        </button>
      `);
    }
    if (budgetLabel || minPrice !== '' || maxPrice !== '') {
      const displayBudget = budgetLabel || `₹${minPrice || 0}–${maxPrice || '+'}`;
      chips.push(`
        <button type="button" id="badge-clear-budget" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#CD0000]/10 text-[#CD0000] text-xs font-semibold cursor-pointer hover:bg-[#CD0000]/20">
          <span>Budget: ${escapeHtml(displayBudget)}</span>
          <span aria-hidden="true">&times;</span>
        </button>
      `);
    }
    extraBadgesEl.innerHTML = chips.join('');

    extraBadgesEl.querySelector('#badge-clear-occasion')?.addEventListener('click', () => {
      selectedOccasion = '';
      renderExtraBadges();
      renderResults();
    });
    extraBadgesEl.querySelector('#badge-clear-budget')?.addEventListener('click', () => {
      minPrice = '';
      maxPrice = '';
      budgetLabel = '';
      renderExtraBadges();
      renderResults();
    });
  };

  const renderResults = () => {
    const q = query.trim().toLowerCase();

    const matchedStores = activeStores.filter((store) => {
      if (store.active !== true) return false;
      if (!matchesStoreGender(store, selectedGender)) return false;
      if (!matchesStoreCategory(store, selectedCategory)) return false;
      if (!matchesStoreOccasion(store, activeVideos, selectedOccasion)) return false;
      if (!matchesStoreBudget(store, activeVideos, minPrice, maxPrice)) return false;
      if (!q) return true;
      return (
        (store.name || '').toLowerCase().includes(q) ||
        (store.city || '').toLowerCase().includes(q) ||
        (store.category || '').toLowerCase().includes(q) ||
        (store.description || '').toLowerCase().includes(q) ||
        (store.handle && store.handle.toLowerCase().includes(q))
      );
    });

    const matchedStoreIds = new Set(matchedStores.map((s) => s.id));
    const matchedVideos = activeVideos.filter((v) => {
      const storeForVideo = activeStores.find((s) => s.id === v.storeId);
      if (storeForVideo && !matchedStoreIds.has(storeForVideo.id)) {
        return false;
      }
      if (!storeForVideo && selectedGender !== 'all') {
        const vText = `${v.title || ''} ${v.caption || ''} ${v.storeName || ''}`.toLowerCase();
        if (selectedGender === 'men' && !/men|shirt|kurta|denim|thaatha|kasavu/.test(vText)) return false;
      }
      if (!q) return true;
      return (
        (v.storeName || '').toLowerCase().includes(q) ||
        (v.city || '').toLowerCase().includes(q) ||
        (v.title || '').toLowerCase().includes(q) ||
        (v.caption || '').toLowerCase().includes(q) ||
        (v.handle && v.handle.toLowerCase().includes(q))
      );
    });

    if (matchedStores.length === 0 && matchedVideos.length === 0) {
      resultsEl.innerHTML = `
        <div class="bg-white rounded-3xl border border-[#DCD6C9] p-10 text-center">
          <p class="text-sm font-semibold text-[#141413]">No matching stores or videos found.</p>
          <p class="mt-1 text-xs text-[#57534E]">Try clearing a filter or searching for Coimbatore, Sarees, Kurtas, or Kalyani Cotton.</p>
        </div>
      `;
      return;
    }

    resultsEl.innerHTML = `
      ${
        matchedStores.length > 0
          ? `
        <section>
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Stores (${matchedStores.length})
            </h2>
          </div>
          <div class="bg-white rounded-3xl border border-[#DCD6C9] divide-y divide-[#DCD6C9] overflow-hidden">
            ${matchedStores
              .map(
                (store) => `
              <div class="p-4 flex items-center justify-between gap-3 hover:bg-[#FAF9F7] transition-colors">
                <button
                  type="button"
                  data-open-store="${escapeHtml(store.id)}"
                  class="flex items-center gap-3.5 min-w-0 text-left flex-1 cursor-pointer"
                >
                  <div class="w-11 h-11 rounded-full bg-[#F2EFE9] border border-[#DCD6C9] flex items-center justify-center text-sm font-bold text-[#141413] shrink-0 overflow-hidden">
                    ${
                      store.image
                        ? `<img src="${escapeHtml(store.image)}" alt="${escapeHtml(store.name)}" class="w-full h-full object-cover" />`
                        : escapeHtml((store.name || 'S').slice(0, 1).toUpperCase())
                    }
                  </div>
                  <div class="min-w-0">
                    <p class="text-sm font-semibold text-[#141413] truncate">${escapeHtml(store.name)}</p>
                    <p class="text-xs text-[#57534E] truncate">${escapeHtml(store.city)} • ${escapeHtml(store.category)}</p>
                  </div>
                </button>

                <button
                  type="button"
                  data-quick-book="${escapeHtml(store.id)}"
                  data-quick-city="${escapeHtml(store.city)}"
                  class="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors shrink-0 cursor-pointer"
                >
                  Book
                </button>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      `
          : ''
      }

      ${
        matchedVideos.length > 0
          ? `
        <section>
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Store Finds (${matchedVideos.length})
            </h2>
            <a href="#/finds" data-search-videos class="text-xs font-semibold text-[#CD0000] hover:underline">
              Open Finds
            </a>
          </div>
          <div class="bg-white rounded-3xl border border-[#DCD6C9] divide-y divide-[#DCD6C9] overflow-hidden">
            ${matchedVideos
              .map(
                (video) => `
              <button
                type="button"
                data-open-video-store="${escapeHtml(video.storeId)}"
                class="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#FAF9F7] transition-colors cursor-pointer"
              >
                <div class="flex items-center gap-3.5 min-w-0">
                  <div class="w-11 h-11 rounded-2xl bg-[#CD0000]/10 text-[#CD0000] flex items-center justify-center shrink-0">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <rect x="2" y="3" width="20" height="18" rx="4"></rect>
                      <path d="M10 9l5 3-5 3V9z" fill="currentColor" stroke="none"></path>
                    </svg>
                  </div>
                  <div class="min-w-0">
                    <p class="text-sm font-semibold text-[#141413] truncate">${escapeHtml(video.title || video.storeName)}</p>
                    <p class="text-xs text-[#57534E] truncate">${escapeHtml(video.storeName)} • ${escapeHtml(video.city)}</p>
                  </div>
                </div>
                <svg class="w-4 h-4 text-[#A8A29E] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            `
              )
              .join('')}
          </div>
        </section>
      `
          : ''
      }
    `;

    resultsEl.querySelectorAll('[data-open-store]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate(`/store/${encodeURIComponent(btn.getAttribute('data-open-store'))}`);
      });
    });
    resultsEl.querySelectorAll('[data-quick-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const storeId = btn.getAttribute('data-quick-book');
        const city = btn.getAttribute('data-quick-city');
        navigate(`/book?store=${encodeURIComponent(storeId)}&city=${encodeURIComponent(city)}`);
      });
    });
    resultsEl.querySelectorAll('[data-open-video-store]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate(`/store/${encodeURIComponent(btn.getAttribute('data-open-video-store'))}`);
      });
    });
    resultsEl.querySelector('[data-search-videos]')?.addEventListener('click', (e) => {
      e.preventDefault();
      navigate('/finds');
    });
  };

  const updateCategoryChips = () => {
    container.querySelectorAll('[data-search-cat]').forEach((chip) => {
      const val = chip.getAttribute('data-search-cat');
      const isActive = selectedCategory === val;
      chip.className = `shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
        isActive
          ? 'bg-[#CD0000] text-white'
          : 'bg-white border border-[#DCD6C9] text-[#57534E] hover:text-[#CD0000] hover:border-[#CD0000]'
      }`;
    });
    container.querySelector('#clear-cat-filter')?.classList.toggle('hidden', selectedCategory === 'All');
  };

  const updateCityChips = () => {
    container.querySelectorAll('[data-quick-query]').forEach((chip) => {
      const val = chip.getAttribute('data-quick-query');
      const isActive = query.trim().toLowerCase() === val.toLowerCase();
      chip.className = `shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
        isActive
          ? 'bg-[#CD0000] text-white'
          : 'bg-white border border-[#DCD6C9] text-[#57534E] hover:text-[#CD0000] hover:border-[#CD0000]'
      }`;
    });
  };

  container.querySelectorAll('[data-search-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedGender = btn.getAttribute('data-search-gender') || 'all';
      container.querySelectorAll('[data-search-gender]').forEach((b) => {
        const isAct = b.getAttribute('data-search-gender') === selectedGender;
        b.className = `px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
          isAct ? 'bg-[#141413] text-white' : 'text-[#57534E] hover:text-[#141413]'
        }`;
      });
      renderResults();
    });
  });

  container.querySelectorAll('[data-search-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedCategory = chip.getAttribute('data-search-cat') || 'All';
      updateCategoryChips();
      renderResults();
    });
  });

  container.querySelector('#clear-cat-filter')?.addEventListener('click', () => {
    selectedCategory = 'All';
    updateCategoryChips();
    renderResults();
  });

  container.querySelectorAll('[data-quick-query]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-quick-query') || '';
      query = query.toLowerCase() === val.toLowerCase() ? '' : val;
      if (inputEl) inputEl.value = query;
      clearBtn?.classList.toggle('hidden', query.length === 0);
      updateCityChips();
      renderResults();
    });
  });

  inputEl?.addEventListener('input', (e) => {
    query = e.target.value;
    clearBtn?.classList.toggle('hidden', query.length === 0);
    updateCityChips();
    renderResults();
  });

  clearBtn?.addEventListener('click', () => {
    query = '';
    if (inputEl) inputEl.value = '';
    clearBtn.classList.add('hidden');
    updateCityChips();
    renderResults();
  });

  renderExtraBadges();
  updateCategoryChips();
  updateCityChips();
  renderResults();
  window.setTimeout(() => inputEl?.focus({ preventScroll: true }), 80);
}
