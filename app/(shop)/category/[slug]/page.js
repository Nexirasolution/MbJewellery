import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import ProductCard from '@/components/ProductCard';
import Filters from '@/components/Filters';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { toCardProduct } from '@/lib/cardProduct';

// Luxury theme: Royal Burgundy / Luxury Gold / Ivory / Dark Chocolate / Champagne
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const INK = '#2B1717';
const INK_SOFT = '#7A6763';
const CHAMPAGNE = '#E8D8B5';
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

// Plain CSS animations (no extra packages). They switch off for people who
// have "reduce motion" enabled on their device.
const ANIMATIONS = `
@keyframes mbcat-fade-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes mbcat-line-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes mbcat-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }

.mbcat-fade-up { animation: mbcat-fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
.mbcat-line { transform-origin: left; animation: mbcat-line-grow 0.8s 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.mbcat-float { display: inline-block; animation: mbcat-float 3.2s ease-in-out infinite; }

/* Keeps the sort dropdown above the product cards. Every animated card
   creates its own stacking context, so the filter bar needs a z-index. */
.mbcat-filters { position: relative; z-index: 30; }

.mbcat-sub .mbcat-ring { transition: transform 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease; }
.mbcat-sub:hover .mbcat-ring { transform: translateY(-4px); border-color: ${GOLD}; box-shadow: 0 10px 20px rgba(101, 0, 24, 0.18); }
.mbcat-sub .mbcat-img { transition: transform 0.5s ease; }
.mbcat-sub:hover .mbcat-img { transform: scale(1.1); }
.mbcat-sub .mbcat-label { transition: color 0.25s ease; }
.mbcat-sub:hover .mbcat-label { color: ${BURGUNDY}; }

.mbcat-card { transition: transform 0.3s ease; }
.mbcat-card:hover { transform: translateY(-4px); }

.mbcat-link { transition: color 0.2s ease, transform 0.2s ease; display: inline-block; }
.mbcat-link:hover { color: ${GOLD}; }
.mbcat-prev:hover { transform: translateX(-3px); }
.mbcat-next:hover { transform: translateX(3px); }

@media (prefers-reduced-motion: reduce) {
  .mbcat-fade-up, .mbcat-line, .mbcat-float { animation: none !important; }
  .mbcat-sub .mbcat-ring, .mbcat-sub .mbcat-img, .mbcat-sub .mbcat-label,
  .mbcat-card, .mbcat-link { transition: none !important; transform: none !important; }
}
`;

const PAGE_SIZE = 24;
const MAX_PAGE = 100; // stops bots from creating endless cache entries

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

// ASSUMPTION: adjust these field names to match your Product model
const FLAG_QUERY = {
  bestseller: { isBestSeller: true },
  topseller: { isTopSeller: true },
  newarrival: { isActiveSeller: true },
};

// The sort used when the URL has no ?sort= (depends on the flag)
function defaultSortFor(flag) {
  if (flag === 'bestseller' || flag === 'topseller') return 'popular';
  return 'newest';
}

// Turns any ?sort= value into a real SORT_MAP key, or null if it is unknown
function toSort(v) {
  const raw = String(Array.isArray(v) ? v[0] : v || '');
  const key = SORT_ALIASES[raw] || raw;
  return SORT_MAP[key] ? key : null;
}

// One cached read for category, subcategories and products.
// The arguments are part of the cache key. Cached for 10 minutes; call
// revalidateTag('products') / revalidateTag('categories') after admin edits.
const getCategoryPageData = unstable_cache(
  async (slug, sort, flag, page) => {
    await dbConnect();

    const category = await Category.findOne({ slug, isActive: true })
      .populate('parent', 'name slug')
      .lean();
    if (!category) return null;

    const subs = await Category.find({ parent: category._id, isActive: true })
      .select('name slug image')
      .lean();

    // A main category also shows products from its subcategories
    const categoryIds = [category._id, ...subs.map((s) => s._id)];
    const query = {
      isActive: true,
      category: { $in: categoryIds },
      ...(FLAG_QUERY[flag] || {}),
    };

    const [products, total] = await Promise.all([
      Product.find(query)
        // Only what the card needs, and only the first variant
        .select({ slug: 1, name: 1, basePrice: 1, variants: { $slice: 1 } })
        .sort({ ...SORT_MAP[sort], _id: -1 }) // _id keeps page order stable
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Product.countDocuments(query),
    ]);

    // JSON round-trip strips ObjectIds so the data can go to client components
    const plain = JSON.parse(JSON.stringify({ category, subs, products }));
    return {
      category: {
        name: plain.category.name,
        slug: plain.category.slug,
        description: plain.category.description || '',
        parent: plain.category.parent
          ? { name: plain.category.parent.name, slug: plain.category.parent.slug }
          : null,
      },
      subcategories: plain.subs,
      cards: plain.products.map(toCardProduct),
      total,
    };
  },
  ['category-page-v2'],
  { revalidate: 600, tags: ['products', 'categories'] }
);

function parseParams(sp) {
  const rawFlag = String(Array.isArray(sp?.flag) ? sp.flag[0] : sp?.flag || '');
  const flag = FLAG_QUERY[rawFlag] ? rawFlag : null;
  const defaultSort = defaultSortFor(flag);
  // ?sort= wins if valid, otherwise the flag decides the sort
  const sort = toSort(sp?.sort) || defaultSort;
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);
  return { flag, sort, defaultSort, page };
}

function buildHeading(flag, name) {
  const suffix = name ? ` in ${name}` : '';
  if (flag === 'bestseller') return `Best Sellers${suffix}`;
  if (flag === 'topseller') return `Top Sellers${suffix}`;
  if (flag === 'newarrival') return `New Arrivals${suffix}`;
  return name || 'Products';
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params; // on Next 14 use: const { slug } = params;
  const sp = await searchParams;
  const { flag, sort, page } = parseParams(sp);
  let data = null;
  try {
    data = await getCategoryPageData(slug, sort, flag, page); // cache hit, no extra query
  } catch {}
  if (!data) return {};
  return {
    title: `${buildHeading(flag, data.category.name)} | MB Jewellery`,
    description: data.category.description || undefined,
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params; // on Next 14 use: const { slug } = params;
  const sp = await searchParams;
  const { flag, sort, defaultSort, page } = parseParams(sp);

  const data = await getCategoryPageData(slug, sort, flag, page);
  if (!data) notFound();

  const { category, subcategories, cards, total } = data;
  const heading = buildHeading(flag, category.name);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Keeps the flag and sort when moving between pages
  function pageHref(n) {
    const qs = new URLSearchParams();
    if (flag) qs.set('flag', flag);
    if (sort !== defaultSort) qs.set('sort', sort);
    if (n > 1) qs.set('page', String(n));
    const str = qs.toString();
    return str ? `/category/${slug}?${str}` : `/category/${slug}`;
  }

  return (
    <div style={{ background: IVORY, color: INK }}>
      <style>{ANIMATIONS}</style>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Back-to-parent breadcrumb, for when we're viewing a subcategory */}
        {category.parent && (
          <Link
            href={`/category/${category.parent.slug}`}
            className="mbcat-fade-up mbcat-link mbcat-prev text-sm inline-flex items-center gap-1 mb-3"
            style={{ color: INK_SOFT }}
          >
            ← {category.parent.name}
          </Link>
        )}

        <div className="mb-8 text-center sm:text-left">
          <h1
            className="mbcat-fade-up text-[28px] sm:text-[36px] leading-tight"
            style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}
          >
            {heading}
          </h1>
          <div
            className="mbcat-line h-[2px] w-14 mt-3 mx-auto sm:mx-0"
            style={{ background: GOLD }}
          />

          {category.description && (
            <p
              className="mbcat-fade-up text-sm mt-3 leading-relaxed"
              style={{ color: INK_SOFT, animationDelay: '0.15s' }}
            >
              {category.description}
            </p>
          )}
        </div>

        {/* Subcategory nav: only shown on a main category that has children */}
        {subcategories.length > 0 && (
          <div className="flex gap-4 overflow-x-auto pb-3 mb-6 -mx-1 px-1">
            {subcategories.map((sub, i) => (
              <Link
                key={sub._id}
                href={`/category/${sub.slug}`}
                prefetch={false}
                className="mbcat-sub mbcat-fade-up flex-shrink-0 w-28 flex flex-col items-center gap-2"
                style={{ animationDelay: `${0.1 + Math.min(i, 8) * 0.06}s` }}
              >
                <div
                  className="mbcat-ring w-24 h-24 rounded-full overflow-hidden"
                  style={{ background: CHAMPAGNE, border: `2px solid ${CHAMPAGNE}` }}
                >
                  {sub.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sub.image}
                      alt={sub.name}
                      loading="lazy"
                      decoding="async"
                      className="mbcat-img w-full h-full object-cover"
                    />
                  )}
                </div>
                <span
                  className="mbcat-label text-xs font-medium text-center leading-tight"
                  style={{ color: INK }}
                >
                  {sub.name}
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* mbcat-filters lifts the bar above the cards so the sort menu is not hidden */}
        <div className="mbcat-filters">
          <Filters sort={sort} defaultSort={defaultSort} />
        </div>

        {cards.length === 0 ? (
          <div className="mbcat-fade-up text-center py-20">
            <span className="mbcat-float text-4xl" aria-hidden="true">💎</span>
            <p className="mt-3 text-base font-medium" style={{ color: BURGUNDY, fontFamily: FONT_SERIF }}>
              No products found in this category yet.
            </p>
            <p className="text-sm mt-1" style={{ color: INK_SOFT }}>
              Check back soon for new designs.
            </p>
          </div>
        ) : (
          <div className="relative z-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
            {cards.map((p, i) => (
              // Each card fades up in turn (capped so long pages don't feel slow)
              <div
                key={p._id}
                className="mbcat-fade-up mbcat-card"
                style={{ animationDelay: `${Math.min(i, 11) * 0.05}s` }}
              >
                {/* First row loads first (it is above the fold) */}
                <ProductCard product={p} priority={page === 1 && i < 2} />
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            className="mt-12 pt-6 flex items-center justify-center gap-6 text-sm"
            style={{ borderTop: `1px solid ${CHAMPAGNE}` }}
            aria-label="Pagination"
          >
            {page > 1 ? (
              <Link
                href={pageHref(page - 1)}
                prefetch={false}
                className="mbcat-link mbcat-prev"
                style={{ color: BURGUNDY }}
              >
                ← Previous
              </Link>
            ) : (
              <span style={{ color: CHAMPAGNE }} aria-disabled="true">← Previous</span>
            )}
            <span className="text-xs tracking-wide" style={{ color: INK_SOFT }}>
              Page {page} of {totalPages}
            </span>
            {page < totalPages ? (
              <Link
                href={pageHref(page + 1)}
                prefetch={false}
                className="mbcat-link mbcat-next"
                style={{ color: BURGUNDY }}
              >
                Next →
              </Link>
            ) : (
              <span style={{ color: CHAMPAGNE }} aria-disabled="true">Next →</span>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}