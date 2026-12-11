import { dbConnect } from '@/lib/mongodb';
import Banner from '@/models/Banner';
import Product from '@/models/Product';
import Review from '@/models/Review';
import Combo from '@/models/Combo';
import Category from '@/models/Category';
import Settings from '@/models/Settings';
import Reel from '@/models/Reel';
import HomeContent from '@/models/HomeContent';
import BannerCarousel from '@/components/BannerCarousel';
import ProductCard from '@/components/ProductCard';
import ReviewSection from '@/components/ReviewSection';
import LiveSection from '@/components/LiveSection';
import ReelsSection from '@/components/ReelsSection';
import Link from 'next/link';
import { formatINR } from '@/lib/utils';
import { toCardProduct } from '@/lib/cardProduct';
import { resolveHomeContent, priceTagHref, occasionHref } from '@/lib/homeDefaults';
import { ArrowRight } from 'lucide-react';

/* Fonts: self-hosted via Fontsource (no Google fetch at build time) */
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';

export const revalidate = 600; // the admin "Save" on /admin/home-content also revalidates this page instantly

// Same shape as the old next/font objects, so the rest of the file is unchanged.
const serif = { className: 'jw-serif' };
const sans = { className: 'jw-sans' };

const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const WASH = '#F1E7CE';
const MUTED = '#7A6258';

const FEATURED_LIMIT = 6;
const REELS_LIMIT = 10;

// Edit these to match what your store really offers
const PROMISES = [
  { t: 'Anti-tarnish finish', d: 'Plated and polished to keep its shine through daily wear.', icon: 'gem' },
  { t: 'Gift-ready boxes', d: 'Every order arrives in a velvet-feel box, ready to give.', icon: 'box' },
  { t: 'Easy returns', d: 'Not the right fit? Send it back within the return window.', icon: 'ring' },
];
const MARQUEE = ['Necklaces', 'Earrings', 'Bangles', 'Rings', 'Bridal sets', 'Anklets', 'Pendants', 'Gift combos'];

/* ───────────── Motion & shape styles ───────────── */
const css = `
  .jw-serif { font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; }
  .jw-sans { font-family: 'Jost', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }

  /* One orchestrated entrance: the title in the strip draws in, then the gem glints */
  .jw-rise { opacity:0; transform:translateY(14px); animation: jwRise .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d,0s); }
  .jw-draw { stroke-dasharray: 200; stroke-dashoffset: 200; animation: jwDraw 2.2s ease-out var(--d,.3s) forwards; }
  .jw-glint { animation: jwGlint 3.4s ease-in-out infinite; animation-delay: var(--d,0s); transform-box: fill-box; transform-origin: center; }
  .jw-shimmer { background: linear-gradient(100deg,#B8912A 0%,#F4E3A1 35%,#D4AF37 50%,#B8912A 100%); background-size:220% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; animation: jwShimmer 4.5s linear infinite; }
  .jw-spin { animation: jwSpin 18s linear infinite; transform-origin:center; }
  .jw-float { animation: jwFloat 5s ease-in-out infinite; animation-delay: var(--d,0s); }

  @supports (animation-timeline: view()) {
    .jw-scroll { animation: jwScrollIn linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; }
    .jw-parallax { animation: jwPar linear both; animation-timeline: view(); animation-range: cover 0% cover 100%; }
  }

  /* Marquee strip */
  .jw-marquee { display:flex; width:max-content; animation: jwMarquee 38s linear infinite; }
  .jw-marquee-wrap:hover .jw-marquee { animation-play-state: paused; }

  /* Arched jewellery-case windows for categories */
  .jw-arch { border-radius: 999px 999px 0 0; box-shadow: 0 0 0 1px ${GOLD}, 0 0 0 6px ${IVORY}, 0 0 0 7px ${CHAMPAGNE}; transition: box-shadow .5s ease, transform .5s cubic-bezier(.2,.7,.2,1); overflow:hidden; position:relative; }
  .jw-cat:hover .jw-arch { transform: translateY(-6px); box-shadow: 0 0 0 1px ${GOLD}, 0 0 0 6px ${IVORY}, 0 0 0 8px ${BURGUNDY}; }
  .jw-cat-img { transition: transform .9s cubic-bezier(.2,.7,.2,1); }
  .jw-cat:hover .jw-cat-img { transform: scale(1.1); }
  .jw-arch::after { content:''; position:absolute; top:0; bottom:0; left:-70%; width:40%; background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent); transform:skewX(-20deg); pointer-events:none; }
  .jw-cat:hover .jw-arch::after { animation: jwSheen .9s ease-out; }
  @media (min-width:768px){ .jw-cat:nth-child(even){ margin-top:36px; } }

  /* Gift-box combo cards */
  .jw-box { position:relative; transition: transform .45s cubic-bezier(.2,.7,.2,1), box-shadow .45s ease; }
  .jw-box:hover { transform: translateY(-6px); box-shadow: 0 22px 34px -20px rgba(0,0,0,.65); }
  .jw-box-lid { position:absolute; left:-1px; right:-1px; top:-1px; height:14px; background:${GOLD}; transform-origin:left top; transition: transform .5s cubic-bezier(.2,.7,.2,1); }
  .jw-box:hover .jw-box-lid { transform: rotate(-2.5deg) translateY(-3px); }
  .jw-box-img { transition: transform .9s cubic-bezier(.2,.7,.2,1); }
  .jw-box:hover .jw-box-img { transform: scale(1.07); }

  /* Buttons */
  .jw-btn { position:relative; overflow:hidden; transition: transform .25s ease, box-shadow .3s ease; }
  .jw-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 24px -14px rgba(101,0,24,.7); }
  .jw-btn::after { content:''; position:absolute; top:0; bottom:0; left:-60%; width:40%; pointer-events:none; background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent); transform:skewX(-20deg); animation: jwSheen 5s ease-in-out 2.5s infinite; }
  .jw-btn:focus-visible, .jw-cat:focus-visible, .jw-box:focus-visible { outline:2px solid ${GOLD}; outline-offset:4px; }

  /* Promise tiles */
  .jw-promise:hover .jw-gemicon { transform: rotate(8deg) scale(1.08); }
  .jw-gemicon { transition: transform .5s cubic-bezier(.2,.7,.2,1); }

  /* Collections: horizontal rail */
  .jw-rail { display:flex; gap:20px; overflow-x:auto; scroll-snap-type:x mandatory; padding:8px 16px 28px; scrollbar-width:thin; scrollbar-color:${GOLD} transparent; }
  .jw-coll { position:relative; flex:0 0 78%; max-width:340px; aspect-ratio:3/4.4; scroll-snap-align:center; overflow:hidden; border:1px solid ${GOLD}; outline:1px solid ${GOLD}; outline-offset:5px; background:${BURGUNDY}; }
  @media (min-width:640px){ .jw-coll { flex-basis:300px; } }
  .jw-coll-bg { position:absolute; inset:0; transition: transform 1.1s cubic-bezier(.2,.7,.2,1); }
  .jw-coll:hover .jw-coll-bg { transform: scale(1.08); }
  .jw-coll-shade { position:absolute; inset:0; background:linear-gradient(180deg,rgba(43,23,23,0) 35%,rgba(43,23,23,.82) 100%); }
  .jw-coll-rule { display:block; height:1px; width:0; background:${GOLD}; transition: width .6s cubic-bezier(.2,.7,.2,1); }
  .jw-coll:hover .jw-coll-rule { width:64px; }
  .jw-coll:focus-visible { outline-color:#fff; }

  /* Price tags that hang and swing */
  .jw-hang { display:flex; flex-direction:column; align-items:center; transform-origin:top center; }
  .jw-hang:hover, .jw-hang:focus-visible { animation: jwSwing 1.3s ease-in-out; }
  .jw-tagbody { clip-path: polygon(14% 0, 86% 0, 100% 14%, 100% 100%, 0 100%, 0 14%); }

  /* Occasion chips */
  .jw-chip { transition: background .3s ease, color .3s ease, transform .3s ease; }
  .jw-chip:hover { background:${BURGUNDY}; color:${CHAMPAGNE}; transform: translateY(-2px); }
  .jw-chip:focus-visible { outline:2px solid ${GOLD}; outline-offset:3px; }

  @keyframes jwSwing { 0%{transform:rotate(0)} 20%{transform:rotate(7deg)} 40%{transform:rotate(-5deg)} 60%{transform:rotate(3deg)} 80%{transform:rotate(-1.5deg)} 100%{transform:rotate(0)} }
  @keyframes jwRise { to { opacity:1; transform:none; } }
  @keyframes jwDraw { to { stroke-dashoffset:0; } }
  @keyframes jwGlint { 0%,100% { opacity:.25; transform:scale(.5) rotate(0); } 50% { opacity:1; transform:scale(1) rotate(45deg); } }
  @keyframes jwShimmer { from { background-position:220% 0; } to { background-position:-220% 0; } }
  @keyframes jwSpin { to { transform:rotate(360deg); } }
  @keyframes jwFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }
  @keyframes jwScrollIn { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:none; } }
  @keyframes jwPar { from { transform:translateY(40px); } to { transform:translateY(-40px); } }
  @keyframes jwMarquee { to { transform:translateX(-50%); } }
  @keyframes jwSheen { 0%,70% { left:-60%; } 100% { left:140%; } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-draw { animation:none; opacity:1; transform:none; stroke-dashoffset:0; }
    .jw-scroll, .jw-parallax { animation:none !important; opacity:1; transform:none; }
    .jw-glint, .jw-shimmer, .jw-spin, .jw-float, .jw-marquee, .jw-btn::after { animation:none; }
    .jw-arch, .jw-cat-img, .jw-box, .jw-box-lid, .jw-box-img, .jw-btn, .jw-gemicon, .jw-coll-bg, .jw-coll-rule, .jw-chip { transition:none; }
    .jw-hang:hover, .jw-hang:focus-visible { animation:none; }
  }
`;

/* ───────────── Small SVG pieces ───────────── */
function Glint({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-glint" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

// Cut-diamond outline that draws itself, with a glint on the top facet
function DiamondMark({ size = 36, delay = '.3s' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={GOLD} strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      <path className="jw-draw" style={{ '--d': delay }} d="M10 6h28l8 12-22 26L2 18z" />
      <path className="jw-draw" style={{ '--d': delay }} d="M2 18h44M17 6l-5 12 12 26 12-26-5-12M17 6l7 12 7-12" />
      <g transform="translate(34 4)"><Glint size={10} delay="1.2s" /></g>
    </svg>
  );
}

function Heading({ lead, title, light = false, align = 'center' }) {
  return (
    <div className={`jw-scroll flex flex-col ${align === 'center' ? 'items-center text-center' : 'items-start text-left'}`}>
      <DiamondMark size={34} />
      {lead && (
        <p className={`${serif.className} italic text-lg sm:text-xl mt-3`} style={{ color: light ? CHAMPAGNE : BURGUNDY }}>
          {lead}
        </p>
      )}
      <h2 className={`${serif.className} text-[34px] sm:text-[48px] leading-[1.05] font-medium mt-1`} style={{ color: light ? '#fff' : CHOCOLATE }}>
        {title}
      </h2>
    </div>
  );
}

function PromiseIcon({ type }) {
  const p = { fill: 'none', stroke: GOLD, strokeWidth: 1.4, strokeLinejoin: 'round', strokeLinecap: 'round' };
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true">
      {type === 'gem' && (<><path {...p} d="M12 8h24l8 11-20 23L4 19z" /><path {...p} d="M4 19h40M18 8l-4 11 10 23 10-23-4-11" /></>)}
      {type === 'box' && (<><path {...p} d="M8 20h32v22H8zM6 14h36v6H6zM24 14v28" /><path {...p} d="M24 14c-6-10-14-4-8 0M24 14c6-10 14-4 8 0" /></>)}
      {type === 'ring' && (<><circle {...p} cx="24" cy="29" r="12" /><path {...p} d="M19 12l5-6 5 6-5 8z" /></>)}
    </svg>
  );
}

// Rotating seal with the discount in the middle
function Seal({ pct }) {
  return (
    <div className="relative w-[64px] h-[64px] sm:w-[78px] sm:h-[78px]" aria-label={`${pct}% off`}>
      <svg className="jw-spin absolute inset-0" viewBox="0 0 100 100" aria-hidden="true">
        <defs><path id="sealPath" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1 -76 0" /></defs>
        <circle cx="50" cy="50" r="48" fill={BURGUNDY} stroke={GOLD} strokeWidth="2" />
        <text fontSize="10.5" letterSpacing="2.2" fill={CHAMPAGNE} fontFamily="serif">
          <textPath href="#sealPath">gift set offer gift set offer gift set offer</textPath>
        </text>
      </svg>
      <div className={`${serif.className} absolute inset-0 flex flex-col items-center justify-center leading-none`} style={{ color: '#fff' }}>
        <span className="text-xl sm:text-2xl font-semibold">{pct}%</span>
        <span className="text-[10px] sm:text-xs italic" style={{ color: GOLD }}>off</span>
      </div>
    </div>
  );
}

async function getData() {
  await dbConnect();
  const [banners, newArrivals, reviews, combos, categories, reels, settings, homeDoc] = await Promise.all([
    Banner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Product.find({ isActive: true, isActiveSeller: true }).sort({ createdAt: -1 }).limit(FEATURED_LIMIT).lean(),
    Review.find({ isApproved: true, isFeatured: true }).populate('product', 'name').limit(10).lean(),
    Combo.find({ isActive: true }).limit(6).lean(),
    Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
    Reel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }).populate('product', 'name slug').limit(REELS_LIMIT).lean(),
    Settings.findOne({ key: 'global' }).select('liveStreams').lean(),
    HomeContent.findOne({ key: 'global' }).lean(),
  ]);
  return JSON.parse(
    JSON.stringify({
      banners,
      newArrivals,
      reviews,
      combos,
      categories,
      reels,
      liveStreams: settings?.liveStreams || null,
      home: resolveHomeContent(homeDoc), // saved content, or the starter defaults
    })
  );
}

export default async function HomePage() {
  const { banners, newArrivals, reviews, combos, categories, reels, liveStreams, home } = await getData();
  const { collections, priceTags, occasions } = home;
  const showFavourites = priceTags.length > 0 || occasions.length > 0;

  return (
    <div className={`${sans.className} overflow-x-hidden`} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      <BannerCarousel banners={banners} />

      {/* Gold ribbon: scrolling jewellery types */}
      <div className="jw-marquee-wrap overflow-hidden py-3.5" style={{ background: BURGUNDY, borderTop: `1px solid ${GOLD}`, borderBottom: `1px solid ${GOLD}` }} aria-hidden="true">
        <div className="jw-marquee">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-6 pr-6">
              <span className={`${serif.className} italic text-xl`} style={{ color: CHAMPAGNE }}>{m}</span>
              <Glint size={10} delay={`${(i % 5) * 0.6}s`} />
            </span>
          ))}
        </div>
      </div>

      <LiveSection streams={liveStreams} />

      {/* Shop by Category: arched display windows, staggered */}
      {categories?.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-20 pb-10">
          <Heading lead="Find your piece" title="Shop by Category" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-5 gap-y-10 sm:gap-x-8 mt-12">
            {categories.map((c) => (
              <Link key={c._id} href={`/category/${c.slug}`} className="jw-cat jw-scroll group flex flex-col items-center text-center">
                <div className="jw-arch w-full max-w-[170px] aspect-[3/4]" style={{ background: WASH }}>
                  {c.image ? (
                    <img src={c.image} alt={c.name} loading="lazy" decoding="async" className="jw-cat-img absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full" style={{ background: CHAMPAGNE }} />
                  )}
                </div>
                <span className={`${serif.className} mt-4 text-xl sm:text-2xl font-medium leading-tight line-clamp-2`}>{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Discover Collections: swipeable editorial rail (managed in /admin/home-content) */}
      {collections.length > 0 && (
        <section className="py-16" style={{ background: WASH, borderTop: `1px solid ${CHAMPAGNE}`, borderBottom: `1px solid ${CHAMPAGNE}` }}>
          <div className="max-w-6xl mx-auto px-4">
            <Heading lead="Curated for you" title="Discover Collections" />
          </div>
          <div className="max-w-6xl mx-auto mt-10">
            <div className="jw-rail" tabIndex={0} aria-label="Collections">
              {collections.map((c, i) => (
                <Link key={`${c.name}-${i}`} href={c.href || '/products'} className="jw-coll group">
                  <div
                    className="jw-coll-bg"
                    style={
                      c.image
                        ? { backgroundImage: `url("${c.image}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
                        : { background: `radial-gradient(circle at 50% 30%, #8a1330 0%, ${BURGUNDY} 70%)` }
                    }
                  >
                    {!c.image && (
                      <div className="absolute inset-0 flex items-start justify-center pt-[22%] jw-float" style={{ '--d': `${i * 0.5}s`, opacity: .55 }}>
                        <DiamondMark size={96} delay={`${.3 + i * .2}s`} />
                      </div>
                    )}
                  </div>
                  <div className="jw-coll-shade" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-left">
                    <h3 className={`${serif.className} text-[28px] leading-tight font-medium`} style={{ color: '#fff' }}>{c.name}</h3>
                    {c.line && <p className="text-sm font-light mt-1.5" style={{ color: CHAMPAGNE }}>{c.line}</p>}
                    <span className="jw-coll-rule mt-4" />
                    <span className={`${serif.className} italic text-lg inline-flex items-center gap-1.5 mt-2`} style={{ color: GOLD }}>
                      Explore <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured: sticky editorial column + staggered product grid */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Heading align="left" lead="Newly arrived" title="Featured Collection" />
              <p className={`${serif.className} text-xl leading-relaxed mt-5 max-w-sm`} style={{ color: MUTED }}>
                Fresh designs for weddings, festivals and every day in between. Each piece is picked for its finish and the way it sits when worn.
              </p>
              <Link
                href="/products"
                className="jw-btn inline-flex items-center gap-2 mt-8 px-8 py-3.5 text-sm font-medium"
                style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '4px' }}
              >
                Shop the collection <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {newArrivals.length > 0 && (
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6">
              {newArrivals.map((p, i) => (
                <div key={p._id} className="jw-scroll" style={{ marginTop: i % 3 === 1 ? '2.5rem' : i % 3 === 2 ? '5rem' : 0 }}>
                  <ProductCard product={toCardProduct(p)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Find your favourites: price tags + occasions (managed in /admin/home-content) */}
      {showFavourites && (
        <section className="max-w-6xl mx-auto px-4 pt-6 pb-20">
          <Heading lead="Your style, your budget" title="Find Your Favourites" />

          {priceTags.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-10 mt-14 max-w-4xl mx-auto">
              {priceTags.map((t, i) => (
                <Link key={`${t.mode}-${t.price}-${i}`} href={priceTagHref(t)} className="jw-hang jw-scroll" style={{ '--d': `${i * .1}s` }}>
                  <span className="block w-px h-8" style={{ background: GOLD }} aria-hidden="true" />
                  <span className="jw-tagbody relative w-full max-w-[170px] aspect-[3/4] flex flex-col items-center justify-center text-center px-3" style={{ background: IVORY, boxShadow: `inset 0 0 0 1.5px ${GOLD}` }}>
                    <span className="absolute top-3 w-3 h-3 rounded-full" style={{ background: CHAMPAGNE, boxShadow: `inset 0 0 0 1px ${GOLD}` }} aria-hidden="true" />
                    <span className={`${serif.className} italic text-lg`} style={{ color: MUTED }}>{t.label}</span>
                    <span className={`${serif.className} text-[34px] font-semibold leading-none mt-1`} style={{ color: BURGUNDY }}>{formatINR(t.price)}</span>
                    <span className="mt-3"><Glint size={10} delay={`${i * .5}s`} /></span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          {occasions.length > 0 && (
            <div className="jw-scroll mt-14 text-center">
              <p className={`${serif.className} italic text-xl`} style={{ color: MUTED }}>Shopping for an occasion?</p>
              <div className="flex flex-wrap justify-center gap-3 mt-5">
                {occasions.map((o) => (
                  <Link key={o} href={occasionHref(o)} className="jw-chip px-5 py-2 text-sm font-medium rounded-full" style={{ border: `1px solid ${GOLD}`, color: BURGUNDY, background: WASH }}>
                    {o}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Our promise: three line-icon tiles */}
      <section className="py-16" style={{ background: WASH, borderTop: `1px solid ${CHAMPAGNE}`, borderBottom: `1px solid ${CHAMPAGNE}` }}>
        <div className="max-w-6xl mx-auto px-4 grid sm:grid-cols-3 gap-10 text-center">
          {PROMISES.map((p, i) => (
            <div key={p.t} className="jw-promise jw-scroll flex flex-col items-center">
              <div className="jw-gemicon jw-float" style={{ '--d': `${i * 0.7}s` }}><PromiseIcon type={p.icon} /></div>
              <h3 className={`${serif.className} text-2xl font-semibold mt-4`}>{p.t}</h3>
              <p className="text-sm font-light mt-2 max-w-[260px] leading-relaxed" style={{ color: MUTED }}>{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Combos as gift boxes */}
      {combos?.length > 0 && (
        <section className="relative py-20 overflow-hidden" style={{ background: BURGUNDY, borderTop: `2px solid ${GOLD}`, borderBottom: `2px solid ${GOLD}` }}>
          <span className="jw-parallax absolute top-10 left-[8%] hidden sm:block" aria-hidden="true"><Glint size={18} /></span>
          <span className="jw-parallax absolute top-1/2 right-[10%] hidden sm:block" aria-hidden="true"><Glint size={26} delay=".9s" /></span>
          <span className="jw-parallax absolute bottom-12 left-[20%] hidden sm:block" aria-hidden="true"><Glint size={12} delay="1.8s" /></span>

          <div className="relative max-w-6xl mx-auto px-4">
            <Heading light lead="Made for gifting" title={<>Combo <span className="jw-shimmer font-semibold">Offers</span></>} />
            <p className="text-center text-sm font-light mt-4" style={{ color: CHAMPAGNE }}>Buy together, save together</p>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 mt-12">
              {combos.map((c) => {
                const isPack = c.type === 'color-pack';
                const cheapest = isPack && c.packOptions?.length ? c.packOptions.reduce((m, p) => (p.price < m.price ? p : m), c.packOptions[0]) : null;
                const cover = c.images?.[0] || c.image;
                const price = isPack ? cheapest?.price ?? 0 : c.comboPrice;
                const original = isPack ? cheapest?.originalPrice ?? 0 : c.originalPrice;
                const savings = original > price ? original - price : 0;
                const pct = original > 0 ? Math.round((savings / original) * 100) : 0;

                return (
                  <div key={c._id} className="jw-scroll">
                    <Link href={`/combo/${c.slug}`} className="jw-box group block" style={{ background: IVORY, border: `1px solid ${GOLD}` }}>
                      <span className="jw-box-lid" aria-hidden="true" />
                      <div className="p-2 pt-5" style={{ background: CHAMPAGNE }}>
                        <div className="relative aspect-square overflow-hidden" style={{ background: WASH }}>
                          {cover ? (
                            <img src={cover} alt={c.name} loading="lazy" decoding="async" className="jw-box-img w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full" style={{ background: CHAMPAGNE }} />
                          )}
                          {isPack && (
                            <span className="absolute bottom-2 left-2 text-[11px] font-medium px-2 py-1" style={{ background: IVORY, color: BURGUNDY, border: `1px solid ${GOLD}` }}>
                              Color Pack
                            </span>
                          )}
                        </div>
                      </div>
                      {pct > 0 && <div className="absolute -top-5 -right-3 z-10"><Seal pct={pct} /></div>}
                      <div className="px-3 py-4 text-center">
                        <p className={`${serif.className} text-xl sm:text-[24px] font-medium leading-tight line-clamp-1`}>{c.name}</p>
                        <div className="flex items-baseline justify-center gap-2 mt-1.5 flex-wrap">
                          <span className="font-medium text-sm sm:text-base" style={{ color: BURGUNDY }}>{isPack && 'From '}{formatINR(price)}</span>
                          {savings > 0 && <span className="text-xs line-through font-light" style={{ color: MUTED }}>{formatINR(original)}</span>}
                        </div>
                        {savings > 0 && <p className={`${serif.className} italic text-base mt-1`} style={{ color: BURGUNDY }}>Save {formatINR(savings)}</p>}
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 text-center">
              <Link href="/combos" className="jw-btn inline-flex items-center gap-2 px-8 py-3 text-sm font-medium" style={{ color: BURGUNDY, background: GOLD }}>
                View all combos <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}

      <ReviewSection reviews={reviews} />
      <ReelsSection reels={reels} />
    </div>
  );
}