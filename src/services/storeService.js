// Store Service — Fetches active stores from the backend (/api/stores)

import { PUBLIC_CONFIG } from '../config.js';

let cachedStores = null;

/**
 * Loads only Active stores (`active === true`).
 * Fetches from the server API (which reads Supabase if configured or data/stores.json).
 */
export async function fetchActiveStores() {
  if (cachedStores) {
    return cachedStores;
  }

  const response = await fetch(PUBLIC_CONFIG.storesApiEndpoint, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Unable to load stores right now.');
  }

  const data = await response.json();
  const stores = Array.isArray(data.stores) ? data.stores : [];
  cachedStores = stores.filter((store) => store && store.active === true);
  return cachedStores;
}

export function clearStoresCache() {
  cachedStores = null;
}

export const DEFAULT_SEARCH_CATEGORIES = [
  "Men's Fashion",
  "Women's Fashion",
  "Kids & Baby",
  "Jewellery & Accessories",
  "Fabric & Textile Sourcing",
  "Home & Living",
];

export function matchesStoreCategory(store, targetCategory) {
  if (!targetCategory || targetCategory === 'All') return true;
  const tc = targetCategory.toLowerCase().trim();
  const cat = (store.category || '').toLowerCase();
  const desc = (store.description || '').toLowerCase();
  const name = (store.name || '').toLowerCase();

  if (cat === tc) return true;

  if (tc === "men's fashion" || tc === 'mens fashion' || tc === 'men') {
    return (
      cat.includes('men') ||
      /men|menswear|shirt|pant|kurta|dhotis/i.test(desc) ||
      /men|thaatha/i.test(name)
    );
  }
  if (tc === "women's fashion" || tc === 'womens fashion' || tc === 'women') {
    return (
      ['sarees', 'tops', 'jeans', 'heels'].includes(cat) ||
      /women|saree|kurti|dress|blouse|heel|lehenga|top|fem/i.test(desc + ' ' + name)
    );
  }
  if (tc === 'kids & baby' || tc === 'kids' || tc === 'baby') {
    return (
      cat.includes('kid') ||
      cat.includes('baby') ||
      /kid|baby|infant|children|child/i.test(desc + ' ' + name)
    );
  }
  if (tc === 'jewellery & accessories' || tc === 'jewellery' || tc === 'accessories') {
    return (
      ['jewellery', 'heels', 'accessories'].includes(cat) ||
      /jewel|silver|gold|ornament|nakshi|temple silver|heel|accessory|bag/i.test(desc + ' ' + name)
    );
  }
  if (tc === 'fabric & textile sourcing' || tc === 'fabric' || tc === 'textiles') {
    return (
      ['sarees', 'handlooms', 'textiles'].includes(cat) ||
      /fabric|textile|handloom|weaver|cotton|silk|zari|loom|balaramapuram|sourcing/i.test(desc + ' ' + name)
    );
  }
  if (tc === 'home & living' || tc === 'home') {
    return (
      cat.includes('home') ||
      /home|living|decor|linen|handicraft|rosewood|brass|craft/i.test(desc + ' ' + name)
    );
  }

  return cat.includes(tc) || desc.includes(tc) || name.includes(tc);
}

export function parseInrPrice(priceValue) {
  if (typeof priceValue === 'number' && !Number.isNaN(priceValue)) return priceValue;
  const digits = String(priceValue || '').replace(/[^0-9]/g, '');
  if (!digits) return null;
  const parsed = parseInt(digits, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

export function matchesStoreGender(store, gender = 'all') {
  const g = String(gender || 'all').toLowerCase().trim();
  if (!g || g === 'all') return true;
  if (store?.gender && String(store.gender).toLowerCase() !== 'all') {
    return String(store.gender).toLowerCase() === g;
  }
  const text = `${store?.name || ''} ${store?.category || ''} ${store?.description || ''}`.toLowerCase();
  if (g === 'men') {
    return /men|menswear|shirt|pant|kurta|dhoti|mundu|veshti|thaatha|tailor|denim|jeans|kasavu|suit|linen/.test(text);
  }
  if (g === 'women') {
    return !(/\bmenswear\b/.test(text) && !/women|saree|kurti|top|heel|jewel|lehenga|blouse|gown/.test(text));
  }
  return true;
}

export function matchesStoreOccasion(store, videos = [], occasion = 'All Occasions') {
  const occ = String(occasion || '').toLowerCase().trim();
  if (!occ || occ === 'all occasions' || occ === 'all') return true;
  const storeVideos = (videos || []).filter((v) => v.storeId === store?.id);
  const combinedText = [
    store?.name,
    store?.category,
    store?.description,
    ...storeVideos.flatMap((v) => [v.title, v.caption, ...(Array.isArray(v.tags) ? v.tags : [])]),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (occ.includes('wedding') || occ.includes('muhurtham') || occ.includes('special')) {
    return /wedding|bridal|silk|kanchipuram|zari|banarasi|nakshi|muhurtham|occasion|heritage|kasavu|gown/.test(combinedText);
  }
  if (occ.includes('festive') || occ.includes('diwali') || occ.includes('party')) {
    return /festive|diwali|ethnic|silk|zari|kurti|saree|embellish|celebration|party|heels|jewel/.test(combinedText);
  }
  if (occ.includes('office') || occ.includes('formal')) {
    return /office|formal|tailor|shirt|denim|cotton|minimal|everyday|blazer/.test(combinedText);
  }
  if (occ.includes('casual') || occ.includes('weekend') || occ.includes('lounge') || occ.includes('athleisure')) {
    return /casual|everyday|cotton|top|jean|denim|shirt|breathable|linen|lounge/.test(combinedText);
  }
  return combinedText.includes(occ);
}

export function matchesStoreBudget(store, videos = [], minPrice = null, maxPrice = null) {
  const hasMin = minPrice !== null && minPrice !== undefined && minPrice !== '';
  const hasMax = maxPrice !== null && maxPrice !== undefined && maxPrice !== '';
  if (!hasMin && !hasMax) return true;

  const minVal = hasMin ? Number(minPrice) : 0;
  const maxVal = hasMax ? Number(maxPrice) : Infinity;

  const storeVideos = (videos || []).filter((v) => v.storeId === store?.id);
  const productPrices = storeVideos
    .flatMap((v) => (Array.isArray(v.products) ? v.products : []))
    .map((p) => parseInrPrice(p.price))
    .filter((p) => p !== null);

  if (productPrices.length > 0) {
    return productPrices.some((price) => price >= minVal && price <= maxVal);
  }

  // Fallback price tier inference from store category/description when no video items attached
  const text = `${store?.name || ''} ${store?.category || ''} ${store?.description || ''}`.toLowerCase();
  const isPremiumStore = /silk|bridal|silver|gold|kanchipuram|zari|heritage|bespoke|tailor|heel/.test(text);
  const estimatedMin = isPremiumStore ? 1600 : 800;
  const estimatedMax = isPremiumStore ? 4500 : 2200;
  return estimatedMax >= minVal && estimatedMin <= maxVal;
}
