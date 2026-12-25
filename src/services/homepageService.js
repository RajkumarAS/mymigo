// Homepage Service — dynamic banner, featured stores, and featured videos configuration

export const DEFAULT_HOMEPAGE_CONFIG = {
  banner: {
    imageDesktop: './assets/hero-desktop.jpg',
    imageMobile: './assets/hero-mobile.jpg',
    slides: [
      {
        imageDesktop: './assets/hero-desktop.jpg',
        imageMobile: './assets/hero-mobile.jpg',
      },
      {
        imageDesktop: './assets/hero-desktop.jpg',
        imageMobile: './assets/hero-mobile.jpg',
      },
    ],
    badgeTitle: 'Personal Shopping Assistance',
    badgeSubtitle: 'Across Indian Cities',
    headingLine1: 'Someone is',
    headingLine2: 'there.',
    subtitle: 'Shop from anywhere.',
    button1: {
      text: 'Book a Session',
      action: 'book_session',
      link: '#/book',
      enabled: true,
    },
    button2: {
      text: 'Explore Stores',
      action: 'explore_stores',
      link: '#/stores',
      enabled: true,
    },
  },
  featuredStores: [
    { id: 'store-silkwalk-studio', badge: 'Top Rated.', rating: 4.8, storeUrl: '' },
    { id: 'store-kalyani-cotton', badge: 'Top Rated.', rating: 4.9, storeUrl: '' },
    { id: 'store-urban-tops', badge: 'Trending', rating: 4.7, storeUrl: '' },
  ],
  featuredVideos: [
    { id: 'video-01', videoUrl: '' },
    { id: 'video-02', videoUrl: '' },
    { id: 'video-03', videoUrl: '' },
    { id: 'video-04', videoUrl: '' },
  ],
  genderConfig: {
    defaultGender: 'women',
    women: {
      badgeTitle: 'Personal Shopping Assistance',
      badgeSubtitle: 'Across Indian Cities',
      headingLine1: 'Someone is',
      headingLine2: 'there.',
      subtitle: 'Shop curated boutiques from anywhere.',
      desktopImage: './assets/hero-desktop.jpg',
      mobileImage: './assets/hero-mobile.jpg',
      featuredStores: ['store-silkwalk-studio', 'store-kalyani-cotton', 'store-urban-tops'],
      featuredVideos: ['video-01', 'video-02', 'video-03', 'video-05'],
    },
    men: {
      badgeTitle: 'Menswear Styling Live',
      badgeSubtitle: 'Across Indian Cities',
      headingLine1: 'Crafted menswear,',
      headingLine2: 'shopped live.',
      subtitle: 'Handloom shirts, kurtas, denim & tailored fits.',
      desktopImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1600&q=85',
      mobileImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=85',
      featuredStores: ['store-thaathas-clothing', 'store-blue-loft-denim', 'store-006'],
      featuredVideos: ['video-06', 'video-04', 'video-09', 'video-01'],
    },
  },
  categories: [
    { id: 'cat-w-sarees', name: 'Sarees', gender: 'women', query: 'Sarees', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-w-kurtis', name: 'Kurti Sets', gender: 'women', query: 'Kurtis', image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-w-gowns', name: 'Gowns', gender: 'women', query: 'Festive', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-w-unstitched', name: 'Unstitched', gender: 'women', query: 'Handloom', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-w-tops', name: 'Tops', gender: 'women', query: 'Tops', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-w-jeans', name: 'Jeans', gender: 'women', query: 'Jeans', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-w-heels', name: 'Heels', gender: 'women', query: 'Heels', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-w-jewellery', name: 'Jewellery', gender: 'women', query: 'Jewellery', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-m-shirts', name: 'Linen Shirts', gender: 'men', query: 'Shirt', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-m-kurtas', name: 'Kurtas', gender: 'men', query: 'Kurta', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-m-veshti', name: 'Veshti & Dhotis', gender: 'men', query: 'Kasavu', image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-m-denim', name: 'Denim & Pants', gender: 'men', query: 'Denim', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-m-tailored', name: 'Tailored Suiting', gender: 'men', query: 'Tailor', image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=500&q=80' },
    { id: 'cat-m-crafts', name: 'Handloom Editions', gender: 'men', query: 'Handloom', image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=500&q=80' },
  ],
  occasions: [
    { id: 'occ-w-all', name: 'All Occasions', gender: 'women', query: 'All Occasions', image: 'https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-w-festive', name: 'Festive', gender: 'women', query: 'Festive', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-w-wedding', name: 'Wedding', gender: 'women', query: 'Wedding', image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-w-casual', name: 'Casual', gender: 'women', query: 'Casual', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-w-office', name: 'Office Wear', gender: 'women', query: 'Office', image: 'https://images.unsplash.com/photo-1572455044339-9d0f77b4742a?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-w-party', name: 'Evening Party', gender: 'women', query: 'Party', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-m-all', name: 'All Occasions', gender: 'men', query: 'All Occasions', image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-m-wedding', name: 'Wedding & Muhurtham', gender: 'men', query: 'Wedding', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-m-festive', name: 'Festive', gender: 'men', query: 'Festive', image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-m-casual', name: 'Casual', gender: 'men', query: 'Casual', image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=500&q=80' },
    { id: 'occ-m-formal', name: 'Formal & Office', gender: 'men', query: 'Office', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=80' },
  ],
  budgets: [
    { id: 'budget-1', label: '₹0–1,500', tag: 'Best Value', minPrice: 0, maxPrice: 1500, gender: 'all' },
    { id: 'budget-2', label: '₹1,500–2,000', tag: 'Most Popular', minPrice: 1500, maxPrice: 2000, gender: 'all' },
    { id: 'budget-3', label: '₹2,000–2,500', tag: 'Premium Feel', minPrice: 2000, maxPrice: 2500, gender: 'all' },
    { id: 'budget-4', label: '₹2,500+', tag: 'Special Occasion', minPrice: 2500, maxPrice: null, gender: 'all' },
  ],
};

const STORAGE_KEY = 'mymigo_homepage_config';

export async function fetchHomepageConfig() {
  try {
    const res = await fetch('/api/homepage', {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.homepage && typeof data.homepage === 'object') {
        const merged = mergeWithDefaults(data.homepage);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore quota issues
        }
        return merged;
      }
    }
  } catch {
    // Network or server error fallback
  }

  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && typeof parsed === 'object') {
        return mergeWithDefaults(parsed);
      }
    }
  } catch {
    // Cache parse error fallback
  }

  return structuredClone(DEFAULT_HOMEPAGE_CONFIG);
}

export async function saveHomepageConfig(config) {
  const merged = mergeWithDefaults(config);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore
  }

  try {
    const res = await fetch('/api/homepage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(merged),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.homepage) {
        return mergeWithDefaults(data.homepage);
      }
    }
  } catch {
    // offline or error, still persisted in localStorage
  }

  return merged;
}

export async function resetHomepageConfig() {
  const fresh = structuredClone(DEFAULT_HOMEPAGE_CONFIG);
  return saveHomepageConfig(fresh);
}

function mergeWithDefaults(incoming) {
  const base = structuredClone(DEFAULT_HOMEPAGE_CONFIG);
  if (!incoming || typeof incoming !== 'object') return base;

  const slide1Desktop =
    incoming.banner?.slides?.[0]?.imageDesktop ||
    incoming.banner?.imageDesktop ||
    base.banner.slides[0].imageDesktop;
  const slide1Mobile =
    incoming.banner?.slides?.[0]?.imageMobile ||
    incoming.banner?.imageMobile ||
    base.banner.slides[0].imageMobile;
  const slide2Desktop =
    incoming.banner?.slides?.[1]?.imageDesktop ||
    incoming.banner?.slide2ImageDesktop ||
    slide1Desktop;
  const slide2Mobile =
    incoming.banner?.slides?.[1]?.imageMobile ||
    incoming.banner?.slide2ImageMobile ||
    slide1Mobile;

  return {
    banner: {
      ...base.banner,
      ...(incoming.banner || {}),
      imageDesktop: slide1Desktop,
      imageMobile: slide1Mobile,
      slides: [
        { imageDesktop: slide1Desktop, imageMobile: slide1Mobile },
        { imageDesktop: slide2Desktop, imageMobile: slide2Mobile },
      ],
      button1: {
        ...base.banner.button1,
        ...(incoming.banner?.button1 || {}),
      },
      button2: {
        ...base.banner.button2,
        ...(incoming.banner?.button2 || {}),
      },
    },
    featuredStores: Array.isArray(incoming.featuredStores) && incoming.featuredStores.length === 3
      ? incoming.featuredStores.map((item, idx) => {
          if (typeof item === 'string') {
            return {
              id: item,
              badge: base.featuredStores[idx]?.badge || 'Top Rated.',
              rating: base.featuredStores[idx]?.rating ?? 4.8,
              storeUrl: '',
              image: '',
            };
          }
          return {
            id: item.id || base.featuredStores[idx]?.id || 'store-kalyani-cotton',
            badge: typeof item.badge === 'string' ? item.badge : (base.featuredStores[idx]?.badge || ''),
            rating: item.rating !== undefined && item.rating !== null && item.rating !== '' ? Number(item.rating) : null,
            storeUrl: typeof item.storeUrl === 'string' ? item.storeUrl.trim() : '',
            image: typeof item.image === 'string' ? item.image.trim() : '',
          };
        })
      : base.featuredStores,
    featuredVideos: Array.isArray(incoming.featuredVideos) && incoming.featuredVideos.length === 4
      ? incoming.featuredVideos.map((item, idx) => {
          const fallbackId = base.featuredVideos[idx]?.id || `video-0${idx + 1}`;
          if (typeof item === 'string') {
            return { id: item, videoUrl: '' };
          }
          if (item && typeof item === 'object') {
            return {
              id: item.id || fallbackId,
              videoUrl: typeof item.videoUrl === 'string' ? item.videoUrl.trim() : '',
            };
          }
          return { id: fallbackId, videoUrl: '' };
        })
      : base.featuredVideos,
    genderConfig: {
      defaultGender: incoming.genderConfig?.defaultGender === 'men' ? 'men' : 'women',
      women: {
        ...base.genderConfig.women,
        ...(incoming.genderConfig?.women || {}),
      },
      men: {
        ...base.genderConfig.men,
        ...(incoming.genderConfig?.men || {}),
      },
    },
    categories: Array.isArray(incoming.categories) && incoming.categories.length > 0
      ? incoming.categories
      : base.categories,
    occasions: Array.isArray(incoming.occasions) && incoming.occasions.length > 0
      ? incoming.occasions
      : base.occasions,
    budgets: Array.isArray(incoming.budgets) && incoming.budgets.length > 0
      ? incoming.budgets
      : base.budgets,
  };
}
