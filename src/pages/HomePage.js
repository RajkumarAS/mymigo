// Home Page — Men/Women Gender Banner, Interactive Category Section (BY PRODUCT | BY OCCASION | BY BUDGET),
// Promo Cards (Shop Live + Explore Stores), Featured Stores & Store Finds

import { PUBLIC_CONFIG } from '../config.js';
import { INSTAGRAM_VIDEOS } from '../data/instagramVideos.js';
import { fetchVideos } from '../services/videoService.js';
import { fetchActiveStores, matchesStoreGender } from '../services/storeService.js';
import { fetchHomepageConfig, DEFAULT_HOMEPAGE_CONFIG } from '../services/homepageService.js';
import { openInstagramUrl } from '../services/instagramHelper.js';
import { createFeaturedStoreCard } from '../components/StoreCard.js';
import { createInstagramCard } from '../components/InstagramCard.js';
import { openBookingModal } from '../components/BookingModal.js';
import { escapeHtml } from '../utils/dom.js';

const GENDER_STORAGE_KEY = 'shopmates_selected_gender_v1';

export async function renderHomePage(container, navigate) {
  let config = DEFAULT_HOMEPAGE_CONFIG;
  try {
    config = await fetchHomepageConfig();
  } catch {
    config = DEFAULT_HOMEPAGE_CONFIG;
  }

  let savedGender = config.genderConfig?.defaultGender || 'women';
  try {
    const stored = sessionStorage.getItem(GENDER_STORAGE_KEY);
    if (stored === 'men' || stored === 'women') savedGender = stored;
  } catch {}

  let activeGender = savedGender; // 'women' | 'men'
  let activeCategoryTab = 'product'; // 'product' | 'occasion' | 'budget'
  let activeCityFilter = 'all';

  let allVideos = INSTAGRAM_VIDEOS;
  let activeStoresList = [];
  try {
    const [fetchedStores, fetchedVideos] = await Promise.all([
      fetchActiveStores().catch(() => []),
      fetchVideos().catch(() => INSTAGRAM_VIDEOS),
    ]);
    activeStoresList = fetchedStores || [];
    if (Array.isArray(fetchedVideos) && fetchedVideos.length > 0) {
      allVideos = fetchedVideos;
    }
  } catch {}

  const banner = config.banner || DEFAULT_HOMEPAGE_CONFIG.banner;
  const categoriesList = Array.isArray(config.categories) && config.categories.length > 0
    ? config.categories
    : DEFAULT_HOMEPAGE_CONFIG.categories;
  const occasionsList = Array.isArray(config.occasions) && config.occasions.length > 0
    ? config.occasions
    : DEFAULT_HOMEPAGE_CONFIG.occasions;
  const budgetsList = Array.isArray(config.budgets) && config.budgets.length > 0
    ? config.budgets
    : DEFAULT_HOMEPAGE_CONFIG.budgets;

  const renderCircularTrack = (items, typeAttr) => `
    <div class="relative group/cat mt-4 sm:mt-5">
      <button
        type="button"
        data-carousel-prev="${typeAttr}"
        aria-label="Scroll left"
        class="hidden md:flex absolute -left-3 top-9 z-10 w-8 h-8 rounded-full bg-white border border-[#DCD6C9] text-[#141413] items-center justify-center hover:border-[#CD0000] hover:text-[#CD0000] transition-colors cursor-pointer"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>

      <div
        id="cat-track-${typeAttr}"
        class="flex items-start gap-3 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth px-1 sm:px-2 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:justify-center"
      >
        ${items
          .map(
            (item) => `
          <button
            type="button"
            data-cat-kind="${typeAttr}"
            data-cat-query="${escapeHtml(item.query || item.name)}"
            data-cat-name="${escapeHtml(item.name)}"
            class="flex flex-col items-center shrink-0 snap-start w-[74px] sm:w-24 group/item cursor-pointer focus:outline-none"
          >
            <div class="w-[70px] h-[70px] sm:w-24 sm:h-24 rounded-full p-[2px] border-2 border-[#CD0000] bg-white overflow-hidden transition-transform duration-200 group-hover/item:scale-105">
              <img
                src="${escapeHtml(item.image || './assets/hero-mobile.jpg')}"
                alt="${escapeHtml(item.name)}"
                loading="lazy"
                class="w-full h-full object-cover rounded-full"
              />
            </div>
            <span class="mt-2 text-[11px] sm:text-xs font-bold text-[#CD0000] text-center leading-tight line-clamp-2 transition-colors">
              ${escapeHtml(item.name)}
            </span>
          </button>
        `
          )
          .join('')}
      </div>

      <button
        type="button"
        data-carousel-next="${typeAttr}"
        aria-label="Scroll right"
        class="hidden md:flex absolute -right-3 top-9 z-10 w-8 h-8 rounded-full bg-white border border-[#DCD6C9] text-[#141413] items-center justify-center hover:border-[#CD0000] hover:text-[#CD0000] transition-colors cursor-pointer"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
    </div>
  `;

  function buildGenderBannerData(gender) {
    const gCfg = config.genderConfig?.[gender] || {};
    const baseSlides =
      Array.isArray(banner.slides) && banner.slides.length >= 2
        ? banner.slides.slice(0, 2)
        : [
            {
              imageDesktop: banner.imageDesktop || './assets/hero-desktop.jpg',
              imageMobile: banner.imageMobile || './assets/hero-mobile.jpg',
            },
            {
              imageDesktop: banner.slide2ImageDesktop || banner.imageDesktop || './assets/hero-desktop.jpg',
              imageMobile: banner.slide2ImageMobile || banner.imageMobile || './assets/hero-mobile.jpg',
            },
          ];

    // If Men is active, show the Men-configured hero slide as Slide 1 and retain Slide 2
    const slide1Desktop =
      gender === 'men'
        ? (gCfg.desktopImage || baseSlides[0].imageDesktop)
        : (baseSlides[0].imageDesktop || gCfg.desktopImage);
    const slide1Mobile =
      gender === 'men'
        ? (gCfg.mobileImage || baseSlides[0].imageMobile)
        : (baseSlides[0].imageMobile || gCfg.mobileImage);

    return {
      slides: [
        { imageDesktop: slide1Desktop, imageMobile: slide1Mobile },
        baseSlides[1] || { imageDesktop: slide1Desktop, imageMobile: slide1Mobile },
      ],
      badgeTitle: gCfg.badgeTitle || banner.badgeTitle || 'Personal Shopping Assistance',
      badgeSubtitle: gCfg.badgeSubtitle || banner.badgeSubtitle || 'Across Indian Cities',
      headingLine1: gCfg.headingLine1 || banner.headingLine1 || 'Someone is',
      headingLine2: gCfg.headingLine2 || banner.headingLine2 || 'there.',
      subtitle: gCfg.subtitle || banner.subtitle || 'Shop from anywhere.',
      gCfg,
    };
  }

  function renderPage() {
    const heroData = buildGenderBannerData(activeGender);
    const slides = heroData.slides;

    const genderCategories = categoriesList.filter(
      (c) => !c.gender || c.gender === 'all' || c.gender.toLowerCase() === activeGender
    );
    const genderOccasions = occasionsList.filter(
      (o) => !o.gender || o.gender === 'all' || o.gender.toLowerCase() === activeGender
    );
    const genderBudgets = budgetsList
      .filter((b) => !b.gender || b.gender === 'all' || b.gender.toLowerCase() === activeGender)
      .slice(0, 4);

    container.innerHTML = `
      <div class="animate-fade-up bg-[#FAF9F7] font-sans">
        <!-- 1. Landing Banner (Full-bleed with Centered Top Men/Women Toggle Below Header, No CTA Buttons on Banner) -->
        <section class="w-full p-0 m-0">
          <div class="relative w-full rounded-none overflow-hidden min-h-[540px] sm:min-h-[640px] flex items-end bg-[#141413] group">
            <!-- Centered Men / Women Toggle at Top of Banner Below Header -->
            <div class="absolute top-4 sm:top-6 left-1/2 -translate-x-1/2 z-30">
              <div
                id="home-gender-toggle"
                role="tablist"
                aria-label="Shop for Men or Women"
                class="inline-flex items-center p-1 rounded-full bg-[#FAF9F7]/95 backdrop-blur-sm border border-[#DCD6C9]"
              >
                <button
                  type="button"
                  role="tab"
                  data-gender-toggle="men"
                  aria-selected="${activeGender === 'men'}"
                  class="px-5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeGender === 'men'
                      ? 'bg-[#141413] text-white'
                      : 'text-[#141413] hover:text-[#CD0000]'
                  }"
                >
                  Men
                </button>
                <button
                  type="button"
                  role="tab"
                  data-gender-toggle="women"
                  aria-selected="${activeGender === 'women'}"
                  class="px-5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeGender === 'women'
                      ? 'bg-[#141413] text-white'
                      : 'text-[#141413] hover:text-[#CD0000]'
                  }"
                >
                  Women
                </button>
              </div>
            </div>

            <!-- Scrollable 2-Slide Hero Track -->
            <div
              id="hero-banner-track"
              class="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label="Hero banner slides"
            >
              ${slides
                .map(
                  (slide, idx) => `
                <picture class="min-w-full w-full h-full shrink-0 snap-center relative block">
                  <source media="(max-width: 639px)" srcset="${escapeHtml(slide.imageMobile || './assets/hero-mobile.jpg')}" />
                  <img
                    src="${escapeHtml(slide.imageDesktop || './assets/hero-desktop.jpg')}"
                    alt="${escapeHtml(activeGender === 'men' ? 'Men clothing boutique' : 'Women clothing boutique')} slide ${idx + 1}"
                    class="w-full h-full object-cover opacity-95 object-center select-none"
                  />
                </picture>
              `
                )
                .join('')}
            </div>

            <!-- Location Pill Badge (Desktop Top-Right, clear of centered toggle) -->
            <div class="hidden sm:block absolute top-6 right-6 z-20 pointer-events-none">
              <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-sm border border-white/25 text-white text-left pointer-events-auto">
                <svg class="w-3.5 h-3.5 text-white shrink-0 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
                </svg>
                <span class="text-[11px] font-normal leading-tight text-white/95">
                  ${escapeHtml(heroData.badgeTitle)}<br />
                  <span class="opacity-85">${escapeHtml(heroData.badgeSubtitle)}</span>
                </span>
              </div>
            </div>

            <!-- Slide Prev / Next Arrows -->
            <button
              type="button"
              id="hero-slide-prev"
              aria-label="Previous banner slide"
              class="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 border border-white/25 text-white items-center justify-center hover:bg-[#CD0000] transition-colors cursor-pointer"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <button
              type="button"
              id="hero-slide-next"
              aria-label="Next banner slide"
              class="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 border border-white/25 text-white items-center justify-center hover:bg-[#CD0000] transition-colors cursor-pointer"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>

            <!-- Slide Dots Indicator -->
            <div class="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-20 flex items-center gap-2 pointer-events-auto">
              ${slides
                .map(
                  (_, idx) => `
                <button
                  type="button"
                  data-hero-dot="${idx}"
                  aria-label="Go to slide ${idx + 1}"
                  class="h-2 rounded-full transition-all cursor-pointer ${idx === 0 ? 'w-6 bg-[#CD0000]' : 'w-2 bg-white/60 hover:bg-white'}"
                ></button>
              `
                )
                .join('')}
            </div>

            <!-- Subtle Clean Contrast Scrim for Text Legibility -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 via-40% to-transparent pointer-events-none"></div>

            <!-- Banner Editorial Heading & Subtitle (CTA Buttons Removed per spec) -->
            <div class="relative z-10 w-full max-w-6xl mx-auto px-5 py-8 sm:px-8 sm:py-12 pointer-events-none">
              <h1 class="text-4xl sm:text-6xl md:text-7xl font-serif text-white tracking-tight leading-[1.02]">
                ${escapeHtml(heroData.headingLine1)}<br />
                <span class="italic font-normal">${escapeHtml(heroData.headingLine2)}</span>
              </h1>

              <div class="mt-3 sm:mt-4 flex items-center gap-3">
                <span class="w-8 sm:w-10 h-[1.5px] bg-white/70 shrink-0"></span>
                <p class="text-sm sm:text-lg font-normal text-white/95 tracking-wide">
                  ${escapeHtml(heroData.subtitle)}
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- 2. Interactive Category Section (BY PRODUCT | BY OCCASION | BY BUDGET) -->
        <section id="home-category-section" class="max-w-6xl mx-auto px-3 sm:px-8 py-5 sm:py-8">
          <!-- Three Horizontal Tabs -->
          <div class="flex items-center justify-center">
            <div
              role="tablist"
              aria-label="Browse categories"
              class="inline-flex flex-nowrap items-center justify-center gap-2 sm:gap-3"
            >
              <button
                type="button"
                role="tab"
                id="tab-by-product"
                data-category-tab="product"
                aria-selected="${activeCategoryTab === 'product'}"
                class="px-3.5 sm:px-5 py-2 rounded-xl text-[11px] sm:text-xs tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer ${
                  activeCategoryTab === 'product'
                    ? 'border border-[#CD0000] ring-2 ring-[#CD0000]/20 ring-offset-2 ring-offset-[#FAF9F7] bg-white text-[#CD0000] font-bold'
                    : 'border border-[#E5E0D8] bg-[#F3EFE6] text-[#3F3F3D] font-semibold hover:border-[#CD0000]'
                }"
              >
                BY PRODUCT
              </button>
              <button
                type="button"
                role="tab"
                id="tab-by-occasion"
                data-category-tab="occasion"
                aria-selected="${activeCategoryTab === 'occasion'}"
                class="px-3.5 sm:px-5 py-2 rounded-xl text-[11px] sm:text-xs tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer ${
                  activeCategoryTab === 'occasion'
                    ? 'border border-[#CD0000] ring-2 ring-[#CD0000]/20 ring-offset-2 ring-offset-[#FAF9F7] bg-white text-[#CD0000] font-bold'
                    : 'border border-[#E5E0D8] bg-[#F3EFE6] text-[#3F3F3D] font-semibold hover:border-[#CD0000]'
                }"
              >
                BY OCCASION
              </button>
              <button
                type="button"
                role="tab"
                id="tab-by-budget"
                data-category-tab="budget"
                aria-selected="${activeCategoryTab === 'budget'}"
                class="px-3.5 sm:px-5 py-2 rounded-xl text-[11px] sm:text-xs tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer ${
                  activeCategoryTab === 'budget'
                    ? 'border border-[#CD0000] ring-2 ring-[#CD0000]/20 ring-offset-2 ring-offset-[#FAF9F7] bg-white text-[#CD0000] font-bold'
                    : 'border border-[#E5E0D8] bg-[#F3EFE6] text-[#3F3F3D] font-semibold hover:border-[#CD0000]'
                }"
              >
                BY BUDGET
              </button>
            </div>
          </div>

          <!-- Single Active Tab Content Panel -->
          <div id="category-tab-panels">
            <!-- Panel 1: BY PRODUCT -->
            <div id="panel-by-product" class="${activeCategoryTab === 'product' ? 'block' : 'hidden'}">
              ${renderCircularTrack(genderCategories, 'product')}
            </div>

            <!-- Panel 2: BY OCCASION -->
            <div id="panel-by-occasion" class="${activeCategoryTab === 'occasion' ? 'block' : 'hidden'}">
              ${renderCircularTrack(genderOccasions, 'occasion')}
            </div>

            <!-- Panel 3: BY BUDGET (2x2 Grid) -->
            <div id="panel-by-budget" class="${activeCategoryTab === 'budget' ? 'block' : 'hidden'} mt-5 sm:mt-6">
              <div class="grid grid-cols-2 gap-3.5 sm:gap-5 max-w-2xl mx-auto">
                ${genderBudgets
                  .map(
                    (b) => `
                  <button
                    type="button"
                    data-budget-min="${b.minPrice ?? 0}"
                    data-budget-max="${b.maxPrice ?? ''}"
                    data-budget-label="${escapeHtml(b.label)}"
                    class="rounded-xl border border-[#CFCAC0] bg-[#FAF9F7] hover:border-[#CD0000] py-6 sm:py-8 px-4 text-center transition-colors cursor-pointer group/budget"
                  >
                    <p class="text-lg sm:text-2xl font-bold tracking-tight text-[#141413] group-hover/budget:text-[#CD0000] transition-colors">
                      ${escapeHtml(b.label)}
                    </p>
                    <p class="mt-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[#57534E]">
                      ${escapeHtml(b.tag)}
                    </p>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- 3. Promotional Cards Section: Book a Live Session + Explore Stores -->
        <section id="home-promo-cards" class="max-w-6xl mx-auto px-4 sm:px-8 pb-12 sm:pb-16">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <!-- Card 1: Book a Live Session (Cherry Red #CD0000) -->
            <article
              id="promo-card-book"
              class="rounded-2xl bg-[#CD0000] text-white overflow-hidden flex flex-col justify-between border border-[#B30000]"
            >
              <div class="aspect-[16/9] w-full overflow-hidden bg-[#A30000]">
                <img
                  src="./assets/hero-desktop.jpg"
                  alt="Live personal shopping video call session"
                  class="w-full h-full object-cover object-center"
                />
              </div>
              <div class="p-6 sm:p-8 flex flex-col flex-1 justify-between">
                <div>
                  <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Shop Live. Shop Smarter.
                  </h2>
                  <p class="mt-2.5 text-sm sm:text-base text-white/90 leading-relaxed">
                    Connect with a shopping assistant and explore products in real time.
                  </p>
                </div>
                <div class="mt-6">
                  <button
                    type="button"
                    id="promo-book-session-btn"
                    class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-white text-[#CD0000] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
                  >
                    <span>Book Session</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>
            </article>

            <!-- Card 2: Explore Stores (Premium Off-White) -->
            <article
              id="promo-card-stores"
              class="rounded-2xl bg-[#FAF9F7] border border-[#DCD6C9] text-[#141413] overflow-hidden flex flex-col justify-between"
            >
              <div class="aspect-[16/9] w-full overflow-hidden bg-[#EFEDE6]">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85"
                  alt="Curated boutique interior collection"
                  loading="lazy"
                  class="w-full h-full object-cover object-center"
                />
              </div>
              <div class="p-6 sm:p-8 flex flex-col flex-1 justify-between">
                <div>
                  <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
                    Discover Your Favourite Stores.
                  </h2>
                  <p class="mt-2.5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                    Explore curated stores and discover unique collections.
                  </p>
                </div>
                <div class="mt-6">
                  <a
                    href="#/stores"
                    id="promo-explore-stores-btn"
                    data-home-nav="/stores"
                    class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors cursor-pointer"
                  >
                    <span>Explore Stores</span>
                    <span aria-hidden="true">&rarr;</span>
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- 4. Featured Stores Section (Dynamically Filtered by Active Gender + City Pills) -->
        <section class="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 border-t border-[#E6E1D8]">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
                Featured Stores${activeGender === 'men' ? ' for Men.' : ' for Women.'}
              </h2>
              <p class="mt-1.5 text-sm sm:text-base text-[#57534E]">
                Handpicked, and a call away.
              </p>
            </div>
            <a
              href="#/stores"
              data-home-nav="/stores"
              class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141413] hover:text-[#CD0000] transition-colors self-start sm:self-auto"
            >
              <span>Explore all stores</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>

          <!-- City Filter Pills -->
          <div class="mt-6 flex items-center justify-center">
            <div id="home-city-pills" class="inline-flex items-center gap-1 p-1 rounded-full bg-[#F2EFE9] border border-[#DCD6C9] max-w-full overflow-x-auto">
              ${['all', 'Coimbatore', 'Chennai', 'Bengaluru']
                .map(
                  (cityVal) => `
                <button
                  type="button"
                  data-city-filter="${cityVal}"
                  class="px-4 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer ${
                    activeCityFilter === cityVal
                      ? 'bg-white text-[#141413] font-semibold border border-[#E5E0D8]'
                      : 'text-[#57534E] font-medium hover:text-[#141413]'
                  }"
                >
                  ${cityVal === 'all' ? 'All' : cityVal}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <!-- Featured Stores Cards -->
          <div
            id="home-featured-stores"
            class="mt-8 flex md:grid md:grid-cols-3 gap-5 sm:gap-8 overflow-x-auto md:overflow-visible pb-4 md:pb-0 snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
          ></div>
        </section>

        <!-- 5. Store Finds Section (Ordered Videos) -->
        <section class="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 border-t border-[#E6E1D8]">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div class="max-w-2xl">
              <p class="text-xs font-semibold uppercase tracking-widest text-[#CD0000]">Store Finds</p>
              <h2 class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
                See What’s Happening in the Market
              </h2>
              <p class="mt-2 text-sm sm:text-base text-[#57534E] leading-relaxed">
                Explore authentic boutique finds and reels curated directly from local Indian stores.
              </p>
            </div>
            <a
              href="#/finds"
              data-home-nav="/finds"
              class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141413] hover:text-[#CD0000] transition-colors shrink-0"
            >
              <span>View all Store Finds</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>

          <div
            id="home-instagram-grid"
            class="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center"
          ></div>
        </section>

        <!-- 6. Contact Us Section -->
        <section id="contact-section" class="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 border-t border-[#E6E1D8]">
          <div class="bg-white rounded-2xl border border-[#DCD6C9] p-7 sm:p-10">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <p class="text-xs font-semibold uppercase tracking-widest text-[#CD0000]">Get In Touch</p>
                <h2 class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
                  Contact Us
                </h2>
                <p class="mt-2.5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                  Have questions about stores or upcoming shopping assistance sessions? Reach out directly.
                </p>
              </div>
              <div class="flex flex-col sm:flex-row gap-3">
                <a
                  href="mailto:hello@shopmates.com"
                  class="inline-flex items-center justify-center px-5 py-3 rounded-full text-xs sm:text-sm font-semibold border border-[#DCD6C9] bg-[#FAF9F7] text-[#141413] hover:border-[#CD0000] hover:text-[#CD0000] transition-colors"
                >
                  hello@shopmates.com
                </a>
                <button
                  type="button"
                  id="contact-book-btn"
                  class="inline-flex items-center justify-center px-6 py-3 rounded-full text-xs sm:text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors cursor-pointer"
                >
                  Book a Live Session
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    // Wire Gender Toggle
    container.querySelectorAll('[data-gender-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextGender = btn.getAttribute('data-gender-toggle');
        if (nextGender === 'men' || nextGender === 'women') {
          activeGender = nextGender;
          try {
            sessionStorage.setItem(GENDER_STORAGE_KEY, activeGender);
          } catch {}
          renderPage();
        }
      });
    });

    // Wire Category Section Tabs (BY PRODUCT | BY OCCASION | BY BUDGET)
    container.querySelectorAll('[data-category-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const nextTab = tabBtn.getAttribute('data-category-tab');
        if (!nextTab) return;
        activeCategoryTab = nextTab;

        container.querySelectorAll('[data-category-tab]').forEach((btn) => {
          const isSelected = btn.getAttribute('data-category-tab') === activeCategoryTab;
          btn.setAttribute('aria-selected', String(isSelected));
          btn.className = isSelected
            ? 'px-3.5 sm:px-5 py-2 rounded-xl text-[11px] sm:text-xs tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer border border-[#CD0000] ring-2 ring-[#CD0000]/20 ring-offset-2 ring-offset-[#FAF9F7] bg-white text-[#CD0000] font-bold'
            : 'px-3.5 sm:px-5 py-2 rounded-xl text-[11px] sm:text-xs tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer border border-[#E5E0D8] bg-[#F3EFE6] text-[#3F3F3D] font-semibold hover:border-[#CD0000]';
        });

        container.querySelector('#panel-by-product')?.classList.toggle('hidden', activeCategoryTab !== 'product');
        container.querySelector('#panel-by-occasion')?.classList.toggle('hidden', activeCategoryTab !== 'occasion');
        container.querySelector('#panel-by-budget')?.classList.toggle('hidden', activeCategoryTab !== 'budget');
      });
    });

    // Desktop Carousel Prev / Next Arrows for By Product & By Occasion
    ['product', 'occasion'].forEach((trackKey) => {
      const trackEl = container.querySelector(`#cat-track-${trackKey}`);
      const prevBtn = container.querySelector(`[data-carousel-prev="${trackKey}"]`);
      const nextBtn = container.querySelector(`[data-carousel-next="${trackKey}"]`);
      prevBtn?.addEventListener('click', () => {
        trackEl?.scrollBy({ left: -280, behavior: 'smooth' });
      });
      nextBtn?.addEventListener('click', () => {
        trackEl?.scrollBy({ left: 280, behavior: 'smooth' });
      });
    });

    // Click Handlers for Product & Occasion Circular Items
    container.querySelectorAll('[data-cat-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.getAttribute('data-cat-kind');
        const qVal = btn.getAttribute('data-cat-query') || btn.getAttribute('data-cat-name') || '';
        const params = new URLSearchParams();
        params.set('gender', activeGender);
        if (kind === 'occasion') {
          params.set('occasion', qVal);
        } else {
          params.set('category', qVal);
        }
        navigate(`/search?${params.toString()}`);
      });
    });

    // Click Handlers for Budget 2x2 Cards
    container.querySelectorAll('[data-budget-label]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const minPrice = btn.getAttribute('data-budget-min') || '0';
        const maxPrice = btn.getAttribute('data-budget-max') || '';
        const label = btn.getAttribute('data-budget-label') || '';
        const params = new URLSearchParams();
        params.set('gender', activeGender);
        params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (label) params.set('budget', label);
        navigate(`/search?${params.toString()}`);
      });
    });

    // Promo CTA Handlers
    container.querySelector('#promo-book-session-btn')?.addEventListener('click', () => {
      openBookingModal();
    });
    container.querySelector('#contact-book-btn')?.addEventListener('click', () => {
      openBookingModal();
    });

    // Hash Navigation Links
    container.querySelectorAll('[data-home-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(el.getAttribute('data-home-nav'));
      });
    });

    // Hero 2-Slide Carousel Controls
    const heroTrack = container.querySelector('#hero-banner-track');
    const heroDots = Array.from(container.querySelectorAll('[data-hero-dot]'));
    const heroPrevBtn = container.querySelector('#hero-slide-prev');
    const heroNextBtn = container.querySelector('#hero-slide-next');
    let activeSlideIdx = 0;

    const updateHeroDots = (idx) => {
      activeSlideIdx = idx;
      heroDots.forEach((dot, dIdx) => {
        dot.className = `h-2 rounded-full transition-all cursor-pointer ${
          dIdx === idx ? 'w-6 bg-[#CD0000]' : 'w-2 bg-white/60 hover:bg-white'
        }`;
      });
    };

    const goToHeroSlide = (idx) => {
      if (!heroTrack) return;
      const bounded = Math.max(0, Math.min(slides.length - 1, idx));
      heroTrack.scrollTo({ left: bounded * heroTrack.clientWidth, behavior: 'smooth' });
      updateHeroDots(bounded);
    };

    heroDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goToHeroSlide(parseInt(dot.getAttribute('data-hero-dot'), 10) || 0);
      });
    });
    heroPrevBtn?.addEventListener('click', () => {
      goToHeroSlide((activeSlideIdx - 1 + slides.length) % slides.length);
    });
    heroNextBtn?.addEventListener('click', () => {
      goToHeroSlide((activeSlideIdx + 1) % slides.length);
    });
    heroTrack?.addEventListener('scroll', () => {
      if (!heroTrack.clientWidth) return;
      const idx = Math.round(heroTrack.scrollLeft / heroTrack.clientWidth);
      if (idx !== activeSlideIdx && idx >= 0 && idx < slides.length) {
        updateHeroDots(idx);
      }
    });

    // Render Featured Stores (filtered dynamically by activeGender & city pill)
    const storesGrid = container.querySelector('#home-featured-stores');
    const renderFeaturedStores = () => {
      if (!storesGrid) return;
      storesGrid.innerHTML = '';
      let displayedStores = [];

      if (activeCityFilter === 'all') {
        const gStores = heroData.gCfg?.featuredStores;
        const baseConfigured = Array.isArray(config.featuredStores) && config.featuredStores.length === 3
          ? config.featuredStores
          : DEFAULT_HOMEPAGE_CONFIG.featuredStores;

        const targetEntries =
          activeGender === 'men' && Array.isArray(gStores) && gStores.length > 0
            ? gStores
            : baseConfigured;

        displayedStores = targetEntries
          .map((entry) => {
            const storeId = typeof entry === 'string' ? entry : entry.id;
            const store = activeStoresList.find((s) => s.id === storeId);
            if (!store) return null;
            const customImage = typeof entry === 'object' && entry.image ? String(entry.image).trim() : '';
            return {
              store: customImage ? { ...store, image: customImage } : store,
              badge: typeof entry === 'object' && entry.badge !== undefined ? entry.badge : (store.badge || ''),
              rating: typeof entry === 'object' && entry.rating !== undefined ? entry.rating : store.rating,
              storeUrl: typeof entry === 'object' && entry.storeUrl ? String(entry.storeUrl).trim() : '',
            };
          })
          .filter(Boolean);

        if (displayedStores.length < 3) {
          activeStoresList
            .filter((st) => matchesStoreGender(st, activeGender))
            .forEach((st) => {
              if (!displayedStores.some((d) => d.store.id === st.id) && displayedStores.length < 3) {
                displayedStores.push({ store: st, badge: st.badge || '', rating: st.rating, storeUrl: '' });
              }
            });
        }
      } else {
        const matched = activeStoresList.filter(
          (st) => st.city.toLowerCase() === activeCityFilter.toLowerCase() && matchesStoreGender(st, activeGender)
        );
        const cityPool = matched.length > 0
          ? matched
          : activeStoresList.filter((st) => st.city.toLowerCase() === activeCityFilter.toLowerCase());
        displayedStores = cityPool.map((st) => ({
          store: st,
          badge: st.badge || '',
          rating: st.rating,
          storeUrl: '',
        }));
      }

      if (displayedStores.length === 0) {
        storesGrid.innerHTML =
          '<p class="col-span-full py-10 text-center text-sm text-[#57534E]">No active stores available for this filter.</p>';
        return;
      }

      displayedStores.forEach(({ store, badge, rating, storeUrl }) => {
        storesGrid.appendChild(
          createFeaturedStoreCard(
            store,
            (selected) => openBookingModal(selected),
            (selected) => {
              if (storeUrl) {
                if (/^https?:\/\//i.test(storeUrl)) {
                  window.open(storeUrl, '_blank', 'noopener,noreferrer');
                  return;
                }
                navigate(storeUrl.replace(/^#/, ''));
                return;
              }
              navigate(`/store/${encodeURIComponent(selected.id)}`);
            },
            { isCarousel: true, badge, rating }
          )
        );
      });
    };

    renderFeaturedStores();

    container.querySelectorAll('[data-city-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCityFilter = btn.getAttribute('data-city-filter') || 'all';
        container.querySelectorAll('[data-city-filter]').forEach((b) => {
          const isSel = b.getAttribute('data-city-filter') === activeCityFilter;
          b.className = isSel
            ? 'px-4 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer bg-white text-[#141413] font-semibold border border-[#E5E0D8]'
            : 'px-4 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer text-[#57534E] font-medium hover:text-[#141413]';
        });
        renderFeaturedStores();
      });
    });

    // Render 4 Store Finds Videos (dynamically preferring activeGender when configured)
    const igGrid = container.querySelector('#home-instagram-grid');
    if (igGrid) {
      igGrid.innerHTML = '';
      const genderVideos = heroData.gCfg?.featuredVideos;
      const baseVideos = Array.isArray(config.featuredVideos) && config.featuredVideos.length === 4
        ? config.featuredVideos
        : DEFAULT_HOMEPAGE_CONFIG.featuredVideos;

      const targetVideos =
        activeGender === 'men' && Array.isArray(genderVideos) && genderVideos.length === 4
          ? genderVideos
          : baseVideos;

      let orderedVideos = targetVideos
        .map((entry, idx) => {
          const vidId = typeof entry === 'string' ? entry : (entry?.id || '');
          const customVideoUrl = typeof entry === 'object' && entry?.videoUrl ? String(entry.videoUrl).trim() : '';
          const found = allVideos.find((v) => v.id === vidId) || allVideos[idx] || allVideos[0];
          if (!found) return null;
          return customVideoUrl ? { ...found, videoUrl: customVideoUrl } : found;
        })
        .filter(Boolean);

      if (orderedVideos.length < 4) {
        allVideos.forEach((v) => {
          if (!orderedVideos.some((ov) => ov.id === v.id) && orderedVideos.length < 4) {
            orderedVideos.push(v);
          }
        });
      }

      orderedVideos.forEach((video) => {
        igGrid.appendChild(
          createInstagramCard(
            video,
            (selectedVideo) => {
              navigate(`/store/${encodeURIComponent(selectedVideo.storeId)}`);
            },
            { radiusClass: 'rounded-xl' }
          )
        );
      });
    }
  }

  renderPage();
}
