import Link from 'next/link';
import { unstable_cache } from 'next/cache';
import { Gem, X } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import Filters from '@/components/Filters';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import { toCardProduct } from '@/lib/cardProduct';
import { formatINR } from '@/lib/utils';

/* ───────────── Fonts: self-hosted via Fontsource (no Google fetch at build time) ───────────── */
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';

// Same shape as the old next/font objects, so the rest of the file is unchanged.
const serif = { className: 'jw-serif' };
const sans = { className: 'jw-sans' };

/* ───────────── Theme: Royal Burgundy & Luxury Gold ───────────── */
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const MUTED = '#7A6258';

/* ───────────── Animations (CSS only, respects reduced motion) ───────────── */
const css = `
  .jw-serif { font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; }
  .jw-sans { font-family: 'Jost', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }

  .jw-rise { opacity: 0; transform: translateY(18px); animation: jwRise .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-line { transform: scaleX(0); transform-origin: left; animation: jwLine 1.1s ease-out var(--d, .6s) forwards; }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }
  .jw-page { position: relative; overflow: hidden; transition: transform .25s ease, background-color .3s ease, color .3s ease, box-shadow .3s ease; }
  .jw-page:hover { background-color: ${BURGUNDY}; color: ${CHAMPAGNE}; transform: translateY(-2px); box-shadow: 0 10px 22px -14px rgba(101,0,24,.65); }
  .jw-page:active { transform: translateY(0); }

  .jw-pill { transition: background-color .3s ease, color .3s ease, transform .3s ease; }
  .jw-pill:hover { transform: translateY(-2px); }
  .jw-pill:not(.is-active):hover { background-color: ${BURGUNDY}; color: ${CHAMPAGNE}; }

  /* Keeps the sort dropdown above the price pills and product cards.
     Each .jw-rise element creates its own stacking context, so the
     Filters wrapper needs its own z-index to sit on top of them. */
  .jw-filters { position: relative; z-index: 30; }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-line { animation: none; opacity: 1; transform: none; }
    .jw-twinkle, .jw-shimmer-text { animation: none; }
    .jw-page, .jw-pill { transition: none; }
  }
`;

function Sparkle({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.8s' }) {
  return (
    <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
      <span className="jw-line h-px w-16 sm:w-28" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, transparent)`, transformOrigin: 'right' }} />
      <span className="w-2 h-2 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px w-16 sm:w-28" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
    </div>
  );
}

const PAGE_SIZE = 24;
const MAX_PAGE = 100; // stops bots from creating endless cache entries
const MAX_PRICE = 1000000;

// These keys must match the `value`s in components/Filters.jsx
const SORT_MAP = {
  newest: { createdAt: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
};

// Older links may still use these names; they are mapped to the real keys above
const SORT_ALIASES = {
  newarrival: 'newest',
  bestselling: 'popular',
};

// Quick price ranges shown on this page (home-page tags like "Under 999" also work via the URL)
const PRICE_PRESETS = [
  { label: 'Under ₹499', min: 0, max: 499 },
  { label: '₹500 – ₹999', min: 500, max: 999 },
  { label: '₹1,000 – ₹1,999', min: 1000, max: 1999 },
  { label: '₹2,000 – ₹2,999', min: 2000, max: 2999 },
  { label: '₹3,000 & above', min: 3000, max: 0 },
];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Turns a URL value into a safe whole number (0 = not set)
function toPrice(v) {
  const n = Math.round(Number(Array.isArray(v) ? v[0] : v));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, MAX_PRICE);
}

function toKeyword(v) {
  return String(Array.isArray(v) ? v[0] : v || '')
    .trim()
    .toLowerCase()
    .slice(0, 40);
}

// Only accept known sort values (keeps the cache small)
function toSort(v) {
  const raw = String(Array.isArray(v) ? v[0] : v || '');
  const key = SORT_ALIASES[raw] || raw;
  return SORT_MAP[key] ? key : 'newest';
}

// Cached for 10 minutes per (sort, page, minPrice, maxPrice, q). The arguments are part of the cache key.
// Call revalidateTag('products') when admin saves a product to refresh it at once.
const getProducts = unstable_cache(
  async (sort, page, minPrice, maxPrice, q) => {
    await dbConnect();

    const query = { isActive: true };

    if (minPrice || maxPrice) {
      query.basePrice = {};
      if (minPrice) query.basePrice.$gte = minPrice;
      if (maxPrice) query.basePrice.$lte = maxPrice;
    }

    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      query.$or = [{ name: rx }, { tags: rx }, { material: rx }, { description: rx }];
    }

    const sortStage = { ...SORT_MAP[sort], _id: -1 }; // _id keeps page order stable

    const [products, total] = await Promise.all([
      Product.find(query)
        // Only what the card needs, and only the first variant
        .select({ slug: 1, name: 1, basePrice: 1, variants: { $slice: 1 } })
        .sort(sortStage)
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Product.countDocuments(query),
    ]);

    return {
      // JSON round-trip strips ObjectIds so the data can go to client components
      cards: JSON.parse(JSON.stringify(products)).map(toCardProduct),
      total,
    };
  },
  ['products-list-v3'],
  { revalidate: 600, tags: ['products'] }
);

export const metadata = {
  title: 'All Products | MB Jewellery',
};

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams; // Next.js 15: searchParams is a Promise

  const sort = toSort(sp?.sort);
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);
  let minPrice = toPrice(sp?.minPrice);
  let maxPrice = toPrice(sp?.maxPrice);
  if (minPrice && maxPrice && minPrice > maxPrice) [minPrice, maxPrice] = [maxPrice, minPrice];
  const q = toKeyword(sp?.q);

  let cards = [];
  let total = 0;
  try {
    ({ cards, total } = await getProducts(sort, page, minPrice, maxPrice, q));
  } catch (err) {
    console.error('Failed to load products:', err);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Builds a link that keeps the current filters and changes only what is passed in
  const href = (patch = {}) => {
    const s = { sort, minPrice, maxPrice, q, page, ...patch };
    const qs = new URLSearchParams();
    if (s.sort && s.sort !== 'newest') qs.set('sort', s.sort);
    if (s.minPrice) qs.set('minPrice', String(s.minPrice));
    if (s.maxPrice) qs.set('maxPrice', String(s.maxPrice));
    if (s.q) qs.set('q', s.q);
    if (s.page && s.page > 1) qs.set('page', String(s.page));
    const str = qs.toString();
    return str ? `/products?${str}` : '/products';
  };
  const pageHref = (n) => href({ page: n });

  const hasPrice = Boolean(minPrice || maxPrice);
  const hasFilters = hasPrice || Boolean(q);

  const priceLabel =
    minPrice && maxPrice
      ? `${formatINR(minPrice)} – ${formatINR(maxPrice)}`
      : maxPrice
      ? `Under ${formatINR(maxPrice)}`
      : minPrice
      ? `${formatINR(minPrice)} & above`
      : '';

  // Page heading follows the active filter
  const lead = hasFilters ? 'Filtered for you' : 'The collection';
  const headingWord = q ? q.replace(/\b\w/g, (c) => c.toUpperCase()) : hasPrice ? priceLabel : null;

  const pageBtn = {
    border: `1px solid ${GOLD}`,
    color: BURGUNDY,
    background: IVORY,
  };
  const pageBtnOff = {
    border: `1px solid ${CHAMPAGNE}`,
    color: '#B5A598',
    background: 'transparent',
  };

  return (
    <div className={sans.className} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      {/* Header band */}
      <header
        className="relative text-center px-5 pt-12 pb-10 sm:pt-16 sm:pb-12 overflow-hidden"
        style={{ background: BURGUNDY, borderBottom: `2px solid ${GOLD}` }}
      >
        <span className="absolute top-7 left-[14%] hidden sm:block" aria-hidden="true"><Sparkle size={14} /></span>
        <span className="absolute top-14 right-[16%] hidden sm:block" aria-hidden="true"><Sparkle size={20} delay=".9s" /></span>
        <span className="absolute bottom-8 left-[26%] hidden sm:block" aria-hidden="true"><Sparkle size={10} delay="1.8s" /></span>
        <span className="absolute bottom-10 right-[30%] hidden sm:block" aria-hidden="true"><Sparkle size={12} delay="2.4s" /></span>

        <p className={`${serif.className} jw-rise italic text-lg sm:text-xl`} style={{ color: CHAMPAGNE, '--d': '.2s' }}>
          {lead}
        </p>
        <h1
          className={`${serif.className} jw-rise text-[42px] sm:text-[60px] leading-[1.02] font-medium mt-1`}
          style={{ color: '#fff', '--d': '.4s' }}
        >
          {headingWord ? (
            <span className="jw-shimmer-text font-semibold">{headingWord}</span>
          ) : (
            <>All <span className="jw-shimmer-text font-semibold">Jewellery</span></>
          )}
        </h1>
        <Ornament />
        <p className="jw-rise text-sm font-light mt-4" style={{ color: CHAMPAGNE, '--d': '.8s' }}>
          {total} {total === 1 ? 'piece' : 'pieces'}
        </p>
      </header>

      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-10 sm:py-14">
        {/* Filters: jw-filters lifts it above the cards so the sort menu is not hidden */}
        <div
          className="jw-rise jw-filters px-4 py-3"
          style={{ background: '#fff', border: `1px solid ${CHAMPAGNE}`, '--d': '.9s' }}
        >
          <Filters sort={sort} />
        </div>

        {/* Price ranges */}
        <div className="jw-rise mt-5 flex flex-wrap gap-2.5" style={{ '--d': '.95s' }} role="group" aria-label="Filter by price">
          {PRICE_PRESETS.map((p) => {
            const active = p.min === minPrice && p.max === maxPrice;
            return (
              <Link
                key={p.label}
                href={active ? href({ minPrice: 0, maxPrice: 0, page: 1 }) : href({ minPrice: p.min, maxPrice: p.max, page: 1 })}
                prefetch={false}
                aria-pressed={active}
                className={`jw-pill ${active ? 'is-active' : ''} px-4 py-1.5 text-sm font-medium rounded-full`}
                style={
                  active
                    ? { background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${BURGUNDY}` }
                    : { background: '#fff', color: BURGUNDY, border: `1px solid ${GOLD}` }
                }
              >
                {p.label}
              </Link>
            );
          })}
        </div>

        {/* Active filters (also covers links from the home page like "Under ₹1,999" or ?q=bridal) */}
        {hasFilters && (
          <div className="mt-4 flex flex-wrap items-center gap-2.5 text-sm">
            {hasPrice && (
              <Link
                href={href({ minPrice: 0, maxPrice: 0, page: 1 })}
                prefetch={false}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full"
                style={{ background: CHAMPAGNE, color: CHOCOLATE }}
                aria-label={`Remove price filter ${priceLabel}`}
              >
                {priceLabel} <X size={13} />
              </Link>
            )}
            {q && (
              <Link
                href={href({ q: '', page: 1 })}
                prefetch={false}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full"
                style={{ background: CHAMPAGNE, color: CHOCOLATE }}
                aria-label={`Remove keyword ${q}`}
              >
                “{q}” <X size={13} />
              </Link>
            )}
            <Link href={href({ minPrice: 0, maxPrice: 0, q: '', page: 1 })} prefetch={false} className="underline font-light" style={{ color: MUTED }}>
              Clear all
            </Link>
          </div>
        )}

        {cards.length === 0 ? (
          <div className="jw-rise text-center py-20" style={{ '--d': '1s' }}>
            <Gem size={34} className="mx-auto mb-4" style={{ color: GOLD }} strokeWidth={1.25} />
            <p className={`${serif.className} text-2xl`} style={{ color: CHOCOLATE }}>
              {hasFilters ? 'No pieces match this filter' : 'Nothing here yet'}
            </p>
            <p className="text-sm mt-1 font-light" style={{ color: MUTED }}>
              {hasFilters ? 'Try a different price range or keyword.' : 'New pieces arrive often, so check back soon.'}
            </p>
            {hasFilters && (
              <Link
                href="/products"
                prefetch={false}
                className="jw-page inline-block mt-6 px-6 py-2.5 text-sm font-medium"
                style={pageBtn}
              >
                View all jewellery
              </Link>
            )}
          </div>
        ) : (
          <div className="relative z-0 grid grid-cols-2 sm:grid-cols-3 gap-x-4 sm:gap-x-7 gap-y-10 sm:gap-y-12 mt-8">
            {cards.map((p, i) => (
              // First row loads first (it is above the fold)
              <div
                key={p._id}
                className="jw-rise"
                style={{ '--d': `${1 + Math.min(i, 8) * 0.09}s` }}
              >
                <ProductCard product={p} priority={page === 1 && i < 2} />
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-14 flex flex-col items-center gap-5" aria-label="Pagination">
            <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} prefetch={false} className="jw-page px-5 py-2.5" style={pageBtn}>
                  ← Previous
                </Link>
              ) : (
                <span className="px-5 py-2.5" style={pageBtnOff} aria-disabled="true">← Previous</span>
              )}

              <span className={`${serif.className} text-lg italic`} style={{ color: BURGUNDY }}>
                Page {page} of {totalPages}
              </span>

              {page < totalPages ? (
                <Link href={pageHref(page + 1)} prefetch={false} className="jw-page px-5 py-2.5" style={pageBtn}>
                  Next →
                </Link>
              ) : (
                <span className="px-5 py-2.5" style={pageBtnOff} aria-disabled="true">Next →</span>
              )}
            </div>
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="w-1.5 h-1.5 rotate-45" style={{ background: CHAMPAGNE }} />
              <span className="w-2 h-2 rotate-45" style={{ background: GOLD }} />
              <span className="w-1.5 h-1.5 rotate-45" style={{ background: CHAMPAGNE }} />
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}