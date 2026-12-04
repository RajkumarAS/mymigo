// Home Page — Hero Banner, Featured Stores (Full-bleed Cards matching user reference), Market Finds, Contact

import { PUBLIC_CONFIG } from '../config.js';
import { INSTAGRAM_VIDEOS } from '../data/instagramVideos.js';
import { fetchVideos } from '../services/videoService.js';
import { fetchActiveStores } from '../services/storeService.js';
import { fetchHomepageConfig, DEFAULT_HOMEPAGE_CONFIG } from '../services/homepageService.js';
import { openInstagramUrl } from '../services/instagramHelper.js';
import { createFeaturedStoreCard } from '../components/StoreCard.js';
import { createInstagramCard } from '../components/InstagramCard.js';
import { openBookingModal } from '../components/BookingModal.js';
import { escapeHtml } from '../utils/dom.js';

export async function renderHomePage(container, navigate) {
  // Load dynamic homepage config
  let config = DEFAULT_HOMEPAGE_CONFIG;
  try {
    config = await fetchHomepageConfig();
  } catch {
    config = DEFAULT_HOMEPAGE_CONFIG;
  }

  const banner = config.banner || DEFAULT_HOMEPAGE_CONFIG.banner;
  const btn1 = banner.button1 || DEFAULT_HOMEPAGE_CONFIG.banner.button1;
  const btn2 = banner.button2 || DEFAULT_HOMEPAGE_CONFIG.banner.button2;
  const slides =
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

  container.innerHTML = `
    <div class="animate-fade-up">
      <!-- 1. Hero Section (Full-bleed 2-Slide Scrollable Carousel without radius or outer padding) -->
      <section class="w-full p-0 m-0">
        <div class="relative w-full rounded-none overflow-hidden min-h-[640px] sm:min-h-[700px] flex items-end bg-[#141413] group">
          <!-- Scrollable 2-Slide Hero Track (Mobile & Desktop Images per slide) -->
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
                  alt="Personal live shopping assistance slide ${idx + 1}"
                  class="w-full h-full object-cover hero-bg-motion opacity-95 object-center select-none"
                />
              </picture>
            `
              )
              .join('')}
          </div>

          <!-- Top-Right Pill Badge -->
          <div class="absolute top-4 right-4 sm:top-7 sm:right-7 z-20 pointer-events-none">
            <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white shadow-lg text-left pointer-events-auto">
              <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0 fill-current" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
              </svg>
              <span class="text-[10px] sm:text-xs font-normal leading-tight text-white/95">
                ${escapeHtml(banner.badgeTitle || 'Personal Shopping Assistance')}<br />
                <span class="opacity-90">${escapeHtml(banner.badgeSubtitle || 'Across Indian Cities')}</span>
              </span>
            </div>
          </div>

          <!-- Slide Prev / Next Arrows (Desktop & Tablet) -->
          <button
            type="button"
            id="hero-slide-prev"
            aria-label="Previous banner slide"
            class="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white items-center justify-center hover:bg-[#CD0000] transition-colors cursor-pointer"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <button
            type="button"
            id="hero-slide-next"
            aria-label="Next banner slide"
            class="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white items-center justify-center hover:bg-[#CD0000] transition-colors cursor-pointer"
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

          <!-- Bottom Gradient Overlay -->
          <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 via-40% to-transparent pointer-events-none"></div>

          <!-- Bottom Text & CTA Buttons -->
          <div class="relative z-10 w-full max-w-6xl mx-auto px-5 py-8 sm:px-8 sm:py-12 md:py-14 pointer-events-none">
            
            <h1 class="text-5xl sm:text-6xl md:text-7xl font-serif text-white tracking-tight leading-[0.98]">
              ${escapeHtml(banner.headingLine1 || 'Someone is')}<br />
              <span class="italic font-normal">${escapeHtml(banner.headingLine2 || 'there.')}</span>
            </h1>

            <div class="mt-4 sm:mt-5 flex items-center gap-3">
              <span class="w-8 sm:w-10 h-[1.5px] bg-white/60 shrink-0"></span>
              <p class="text-base sm:text-lg font-normal text-white/95 tracking-wide">
                ${escapeHtml(banner.subtitle || 'Shop from anywhere.')}
              </p>
            </div>

            <div class="mt-6 sm:mt-8 flex flex-row items-center gap-2.5 sm:gap-3.5 max-w-md pointer-events-auto">
              ${
                btn1.enabled !== false
                  ? `
                <!-- Button 1 in Store Theme Color #CD0000 -->
                <button
                  type="button"
                  id="hero-btn-1"
                  data-action="${escapeHtml(btn1.action || 'book_session')}"
                  data-link="${escapeHtml(btn1.link || '#/book')}"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-6 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] active:scale-[0.98] transition-all shadow-lg whitespace-nowrap cursor-pointer"
                >
                  <svg class="w-4 h-4 shrink-0 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <span>${escapeHtml(btn1.text || 'Book a Session')}</span>
                  <svg class="w-3.5 h-3.5 shrink-0 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              `
                  : ''
              }

              ${
                btn2.enabled !== false
                  ? `
                <!-- Button 2 (Translucent Outline Pill) -->
                <button
                  type="button"
                  id="hero-btn-2"
                  data-action="${escapeHtml(btn2.action || 'explore_stores')}"
                  data-link="${escapeHtml(btn2.link || '#/stores')}"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-6 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold border border-white/40 bg-black/30 backdrop-blur-md text-white hover:bg-white/10 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  <svg class="w-4 h-4 shrink-0 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                  <span>${escapeHtml(btn2.text || 'Explore Stores')}</span>
                  <svg class="w-3.5 h-3.5 shrink-0 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              `
                  : ''
              }
            </div>

          </div>
        </div>
      </section>

      <!-- 2. Featured Stores Section (Clean full-bleed cards with overlay, no divider line above) -->
      <section class="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
              Featured Stores.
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

        <!-- City Filter Pill Container matching user mockup -->
        <div class="mt-6 sm:mt-8 flex items-center justify-center">
          <div id="home-city-pills" class="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFEDE6] border border-[#DCD6C9] max-w-full overflow-x-auto shadow-inner">
            <button
              type="button"
              data-city-filter="all"
              class="px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-[#141413] shadow-xs transition-all whitespace-nowrap cursor-pointer"
            >
              All
            </button>
            <button
              type="button"
              data-city-filter="Coimbatore"
              class="px-4 py-1.5 rounded-full text-xs font-medium text-[#57534E] hover:text-[#141413] transition-all whitespace-nowrap cursor-pointer"
            >
              Coimbatore
            </button>
            <button
              type="button"
              data-city-filter="Chennai"
              class="px-4 py-1.5 rounded-full text-xs font-medium text-[#57534E] hover:text-[#141413] transition-all whitespace-nowrap cursor-pointer"
            >
              Chennai
            </button>
            <button
              type="button"
              data-city-filter="Bengaluru"
              class="px-4 py-1.5 rounded-full text-xs font-medium text-[#57534E] hover:text-[#141413] transition-all whitespace-nowrap cursor-pointer"
            >
              Bengaluru
            </button>
          </div>
        </div>

        <!-- Featured Stores Cards (Swipeable Carousel on Mobile, 3-Col Grid on Desktop) -->
        <div
          id="home-featured-stores"
          class="mt-8 flex md:grid md:grid-cols-3 gap-5 sm:gap-8 overflow-x-auto md:overflow-visible pb-4 md:pb-0 snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          <div class="col-span-full py-12 text-center text-sm text-[#57534E]">Loading stores...</div>
        </div>
      </section>

      <!-- 3. Finds Section (Ordered 1, 2, 3, 4 Videos) -->
      <section class="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#DCD6C9]">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div class="max-w-2xl">
            <p class="text-xs font-semibold uppercase tracking-widest text-[#CD0000]">Store Finds</p>
            <h2 class="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
              See What’s Happening in the Market
            </h2>
            <p class="mt-3 text-base text-[#57534E] leading-relaxed">
              Discover stores, products and shopping moments through Shopmates Finds.
            </p>
          </div>

          <a
            href="#/finds"
            data-home-nav="/finds"
            class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors duration-200 shrink-0 shadow-sm"
          >
            Explore All Finds
          </a>
        </div>

        <div id="home-instagram-grid" class="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto"></div>
      </section>

      <!-- 4. Contact / Booking CTA -->
      <section class="max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-8">
        <div class="rounded-[2rem] bg-[#EFEDE6] border border-[#DCD6C9] p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div class="max-w-xl">
            <p class="text-xs font-semibold uppercase tracking-widest text-[#CD0000]">Need Help Deciding?</p>
            <h2 class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
              Talk to the Shopmates team or book your session directly.
            </h2>
            <p class="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
              Reach us at
              <a href="mailto:${escapeHtml(PUBLIC_CONFIG.contactEmail)}" class="text-[#CD0000] font-semibold underline decoration-[#DCD6C9] underline-offset-4 hover:text-[#A30000]">
                ${escapeHtml(PUBLIC_CONFIG.contactEmail)}
              </a>
              or on WhatsApp at
              <a href="${escapeHtml(PUBLIC_CONFIG.contactWhatsAppUrl)}" target="_blank" rel="noopener noreferrer" class="text-[#CD0000] font-semibold underline decoration-[#DCD6C9] underline-offset-4 hover:text-[#A30000]">
                ${escapeHtml(PUBLIC_CONFIG.contactPhone)}
              </a>.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href="#/book"
              data-home-nav="/book"
              class="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold bg-[#CD0000] text-white hover:bg-[#A30000] transition-colors shadow-sm"
            >
              Book a Session
            </a>
            <a
              href="${escapeHtml(PUBLIC_CONFIG.contactWhatsAppUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold bg-white border border-[#DCD6C9] text-[#CD0000] hover:bg-[#EFEDE6] transition-colors"
            >
              Contact on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  `;

  // Attach internal hash navigation links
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

  // Hero Button 1 Action
  const heroBtn1 = container.querySelector('#hero-btn-1');
  if (heroBtn1) {
    heroBtn1.addEventListener('click', () => {
      const action = heroBtn1.getAttribute('data-action');
      const link = heroBtn1.getAttribute('data-link');
      if (action === 'book_session') {
        openBookingModal();
      } else if (link) {
        navigate(link.replace(/^#/, ''));
      }
    });
  }

  // Hero Button 2 Action
  const heroBtn2 = container.querySelector('#hero-btn-2');
  if (heroBtn2) {
    heroBtn2.addEventListener('click', () => {
      const action = heroBtn2.getAttribute('data-action');
      const link = heroBtn2.getAttribute('data-link');
      if (action === 'book_session') {
        openBookingModal();
      } else if (link) {
        navigate(link.replace(/^#/, ''));
      }
    });
  }

  // Render 4 Featured Videos in configured order 1, 2, 3, 4
  const igGrid = container.querySelector('#home-instagram-grid');
  if (igGrid) {
    igGrid.innerHTML = '';
    let allVideos = INSTAGRAM_VIDEOS;
    try {
      const fetched = await fetchVideos();
      if (fetched && fetched.length > 0) allVideos = fetched;
    } catch {}

    const configuredVideos = Array.isArray(config.featuredVideos) && config.featuredVideos.length === 4
      ? config.featuredVideos
      : DEFAULT_HOMEPAGE_CONFIG.featuredVideos;

    let orderedVideos = configuredVideos
      .map((entry, idx) => {
        const vidId = typeof entry === 'string' ? entry : (entry?.id || '');
        const customVideoUrl = typeof entry === 'object' && entry?.videoUrl ? String(entry.videoUrl).trim() : '';
        const found = allVideos.find((v) => v.id === vidId) || allVideos[idx] || allVideos[0];
        if (!found) return null;
        return customVideoUrl ? { ...found, videoUrl: customVideoUrl } : found;
      })
      .filter(Boolean);

    // Fallback if any missing
    if (orderedVideos.length < 4) {
      allVideos.forEach((v) => {
        if (!orderedVideos.some((ov) => ov.id === v.id) && orderedVideos.length < 4) {
          orderedVideos.push(v);
        }
      });
    }

    orderedVideos.forEach((video) => {
      igGrid.appendChild(
        createInstagramCard(video, (selectedVideo) => {
          navigate(`/store/${encodeURIComponent(selectedVideo.storeId)}`);
        })
      );
    });
  }

  // Load and Render Featured Stores
  const storesGrid = container.querySelector('#home-featured-stores');
  let activeStoresList = [];

  try {
    activeStoresList = await fetchActiveStores();
  } catch {
    activeStoresList = [];
  }

  function renderStoresForCity(filterCity = 'all') {
    if (!storesGrid) return;
    storesGrid.innerHTML = '';

    let displayedStores = [];

    if (filterCity === 'all') {
      // Use exact configured order and custom badges/ratings from admin
      const configuredStores = Array.isArray(config.featuredStores) && config.featuredStores.length === 3
        ? config.featuredStores
        : DEFAULT_HOMEPAGE_CONFIG.featuredStores;

      displayedStores = configuredStores
        .map((entry) => {
          const storeId = typeof entry === 'string' ? entry : entry.id;
          const store = activeStoresList.find((s) => s.id === storeId);
          if (!store) return null;
          const customImage = typeof entry === 'object' && entry.image ? String(entry.image).trim() : '';
          const effectiveStore = customImage ? { ...store, image: customImage } : store;
          return {
            store: effectiveStore,
            badge: typeof entry === 'object' && entry.badge !== undefined ? entry.badge : (store.badge || ''),
            rating: typeof entry === 'object' && entry.rating !== undefined ? entry.rating : store.rating,
            storeUrl: typeof entry === 'object' && entry.storeUrl ? String(entry.storeUrl).trim() : '',
          };
        })
        .filter(Boolean);

      // Fallback if needed
      if (displayedStores.length < 3) {
        activeStoresList.forEach((st) => {
          if (!displayedStores.some((d) => d.store.id === st.id) && displayedStores.length < 3) {
            displayedStores.push({ store: st, badge: st.badge || '', rating: st.rating, storeUrl: '' });
          }
        });
      }
    } else {
      // Filter by city
      const matched = activeStoresList.filter(
        (st) => st.city.toLowerCase() === filterCity.toLowerCase()
      );
      if (matched.length === 0) {
        storesGrid.innerHTML = `
          <div class="col-span-full py-12 text-center text-sm text-[#57534E]">
            No verified stores found in ${escapeHtml(filterCity)} right now.
          </div>
        `;
        return;
      }
      displayedStores = matched.map((st) => ({
        store: st,
        badge: st.badge || '',
        rating: st.rating,
        storeUrl: '',
      }));
    }

    if (displayedStores.length === 0) {
      storesGrid.innerHTML =
        '<p class="col-span-full py-12 text-center text-sm text-[#57534E]">No active stores available right now.</p>';
      return;
    }

    displayedStores.forEach(({ store, badge, rating, storeUrl }) => {
      storesGrid.appendChild(
        createFeaturedStoreCard(
          store,
          (selected) => {
            // When clicking white '+' button -> open booking session modal popup
            openBookingModal(selected);
          },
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
  }

  // Initial render with 'all'
  renderStoresForCity('all');

  // Wire up city filter pills
  const pillBtns = container.querySelectorAll('[data-city-filter]');
  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const city = btn.getAttribute('data-city-filter');

      // Update active pill styling
      pillBtns.forEach((b) => {
        b.classList.remove('bg-white', 'text-[#141413]', 'shadow-xs', 'font-semibold');
        b.classList.add('text-[#57534E]', 'font-medium');
      });
      btn.classList.add('bg-white', 'text-[#141413]', 'shadow-xs', 'font-semibold');
      btn.classList.remove('text-[#57534E]', 'font-medium');

      renderStoresForCity(city);
    });
  });
}
