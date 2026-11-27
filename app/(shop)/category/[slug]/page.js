import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import ProductCard from '@/components/ProductCard';
import CategoryFilters from '@/components/CategoryFilters';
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

// Sort values the <Filters> dropdown can produce -> Mongo sort
const SORT_MAP = {
  newest: { createdAt: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
};

// ASSUMPTION: adjust these field names to match your /api/products route
const FLAG_QUERY = {
  bestseller: { isBestSeller: true },
  topseller: { isTopSeller: true },
  newarrival: { isActiveSeller: true },
};

function flagToSortValue(flag) {
  if (flag === 'bestseller') return 'bestselling';
  if (flag === 'newarrival') return 'newarrival';
  return 'newest';
}

function sortToApiSort(sort) {
  if (sort === 'newarrival') return 'newest';
  if (sort === 'bestselling') return 'popular';
  return SORT_MAP[sort] ? sort : 'newest';
}

// One cached read replaces the two browser -> API calls the old page made.
// The arguments are part of the cache key. Cached for 10 minutes; call
// revalidateTag('products') / revalidateTag('categories') after admin edits.
const getCategoryPageData = unstable_cache(
  async (slug, apiSort, flag, page) => {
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
        .sort({ ...SORT_MAP[apiSort], _id: -1 }) // _id keeps page order stable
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
  ['category-page'],
  { revalidate: 600, tags: ['products', 'categories'] }
);

function parseParams(sp) {
  const flag = FLAG_QUERY[sp?.flag] ? sp.flag : null;
  // ?sort= wins if valid, otherwise the flag decides the sort (as before)
  const sortValue = SORT_MAP[sp?.sort] ? sp.sort : flagToSortValue(flag);
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);
  return { flag, sortValue, apiSort: sortToApiSort(sortValue), page };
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
  const { flag, apiSort, page } = parseParams(sp);
  const data = await getCategoryPageData(slug, apiSort, flag, page); // cache hit, no extra query
  if (!data) return {};
  return {
    title: `${buildHeading(flag, data.category.name)} | MB Jewellery`,
    description: data.category.description || undefined,
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params; // on Next 14 use: const { slug } = params;
  const sp = await searchParams;
  const { flag, sortValue, apiSort, page } = parseParams(sp);

  const data = await getCategoryPageData(slug, apiSort, flag, page);
  if (!data) notFound();

  const { category, subcategories, cards, total } = data;
  const heading = buildHeading(flag, category.name);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  function pageHref(n) {
    const qs = new URLSearchParams();
    if (flag) qs.set('flag', flag);
    if (SORT_MAP[sp?.sort] && sp.sort !== 'newest') qs.set('sort', sp.sort);
    qs.set('page', String(n));
    return `/category/${slug}?${qs.toString()}`;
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

        <CategoryFilters sort={sortValue} />

        {cards.length === 0 ? (
          <div className="mbcat-fade-up text-center py-20">
            <span className="mbcat-float text-4xl">💎</span>
            <p className="mt-3 text-base font-medium" style={{ color: BURGUNDY, fontFamily: FONT_SERIF }}>
              No products found in this category yet.
            </p>
            <p className="text-sm mt-1" style={{ color: INK_SOFT }}>
              Check back soon for new designs.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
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
              <span style={{ color: CHAMPAGNE }}>← Previous</span>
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
              <span style={{ color: CHAMPAGNE }}>Next →</span>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}