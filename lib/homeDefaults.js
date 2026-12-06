// Shown on the home page until the admin saves their own content once.
// After the first save, the database content is used as-is (an empty list hides that block).
export const DEFAULT_HOME_CONTENT = {
  collections: [
    { name: 'Bridal Collection', line: 'For the day that matters most', href: '/products?q=bridal', image: '', isActive: true },
    { name: 'Festive Edit', line: 'Statement pieces for celebrations', href: '/products?q=festive', image: '', isActive: true },
    { name: 'Everyday Elegance', line: 'Light, easy, made for daily wear', href: '/products?q=daily', image: '', isActive: true },
    { name: 'Temple Jewellery', line: 'Classic motifs, timeless gold tones', href: '/products?q=temple', image: '', isActive: true },
    { name: 'Gifts for Her', line: 'Boxed and ready to give', href: '/combos', image: '', isActive: true },
  ],
  priceTags: [
    { label: 'Under', mode: 'under', price: 499, isActive: true },
    { label: 'Under', mode: 'under', price: 999, isActive: true },
    { label: 'Under', mode: 'under', price: 1999, isActive: true },
    { label: 'Luxe from', mode: 'from', price: 2999, isActive: true },
  ],
  occasions: ['Wedding', 'Festive', 'Party', 'Office wear', 'Daily wear', 'Gifting'],
};

export const LIMITS = { collections: 10, priceTags: 8, occasions: 12 };

// "under"   -> /products?maxPrice=499
// "from"    -> /products?minPrice=2999
// "between" -> /products?minPrice=500&maxPrice=999  (needs tag.maxPrice)
export function priceTagHref(tag) {
  const price = Math.round(Number(tag?.price)) || 0;
  if (price <= 0) return '/products';

  const qs = new URLSearchParams();
  if (tag?.mode === 'from') {
    qs.set('minPrice', String(price));
  } else if (tag?.mode === 'between' && Number(tag?.maxPrice) > price) {
    qs.set('minPrice', String(price));
    qs.set('maxPrice', String(Math.round(Number(tag.maxPrice))));
  } else {
    qs.set('maxPrice', String(price));
  }
  return `/products?${qs.toString()}`;
}

export function occasionHref(name) {
  const q = String(name || '').trim().toLowerCase();
  return q ? `/products?q=${encodeURIComponent(q)}` : '/products';
}

// Picks what the storefront should show: the saved document, or the defaults
// when nothing has been saved yet. Hidden (isActive: false) items are dropped.
export function resolveHomeContent(doc) {
  const src = doc || DEFAULT_HOME_CONTENT;
  return {
    collections: (src.collections || []).filter((c) => c.isActive !== false && c.name),
    priceTags: (src.priceTags || []).filter((t) => t.isActive !== false && Number(t.price) > 0),
    occasions: (src.occasions || []).filter(Boolean),
  };
}