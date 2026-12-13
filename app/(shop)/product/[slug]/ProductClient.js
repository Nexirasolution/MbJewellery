'use client';

import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Star, ShoppingBag, Zap, Heart, Share2, ChevronLeft, ChevronRight, Gem } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { getSizeStock } from '@/lib/stock';
import { useCart } from '@/components/CartContext';
import { useWishlist } from '@/components/WhishlistContext';
import ColorSizeSelector from '@/components/ColorSizeSelector';
import ProductCard from '@/components/ProductCard';
import { display, body } from '@/lib/fonts';
import toast from 'react-hot-toast';

// Only loaded when the user actually opens them
const SizeChartModal = dynamic(() => import('@/components/SizeChartModal'), { ssr: false });
const Lightbox = dynamic(() => import('@/components/Lightbox'), { ssr: false });

/* ───────────── Fonts (jewellery theme) ───────────── */
const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap' });

/* ───────────── Design tokens: Royal Burgundy & Luxury Gold ───────────── */
const BURGUNDY = '#650018';     // buttons, highlights
const GOLD = '#D4AF37';         // borders, icons, accents
const GOLD_DARK = '#8A6A22';    // readable gold text on light backgrounds
const IVORY = '#F8F3E9';        // page background
const CHOCOLATE = '#2B1717';    // headings + body text
const CHAMPAGNE = '#E8D8B5';    // soft accent backgrounds
const CHAMPAGNE_WASH = '#F1E7CE';
const MUTED = '#7A6258';        // secondary text
const NEUTRAL = '#A39084';      // strike-through prices

// Gallery auto-advance. Off by default: with autoplay every visitor downloads
// every product image one after another (more data, more image transformations)
// even if they never look at them. Set to true to turn it back on.
const AUTOPLAY_ENABLED = false;
const AUTOPLAY_MS = 4000;

/* ───────────── Animations (CSS only, respects reduced motion) ───────────── */
const css = `
  .jw-rise { opacity: 0; transform: translateY(16px); animation: jwRise .85s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-frame { clip-path: inset(0 100% 100% 0); animation: jwFrame 1.4s cubic-bezier(.65,0,.25,1) .2s forwards; }
  .jw-line { transform: scaleX(0); transform-origin: left; animation: jwLine 1.1s ease-out var(--d, .6s) forwards; }
  .jw-img-in { animation: jwImg .8s cubic-bezier(.2,.7,.2,1) both; }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }
  .jw-pop { animation: jwPop .55s cubic-bezier(.2,1.6,.4,1); }

  .jw-round { transition: transform .25s ease, background-color .3s ease, color .3s ease, box-shadow .3s ease; }
  .jw-round:hover { transform: scale(1.08); box-shadow: 0 8px 18px -10px rgba(101,0,24,.6); }
  .jw-round:active { transform: scale(.92); }
  .jw-arrow:hover { background-color: ${BURGUNDY} !important; color: ${CHAMPAGNE} !important; }
  .jw-arrow:active { background-color: ${BURGUNDY} !important; color: ${CHAMPAGNE} !important; }

  .jw-thumb { transition: opacity .3s ease, transform .3s ease, box-shadow .3s ease; }
  .jw-thumb:hover { opacity: 1 !important; transform: translateY(-2px); }

  .jw-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .3s ease, background-color .3s ease, color .3s ease, opacity .2s ease; }
  .jw-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 24px -14px rgba(101,0,24,.7); }
  .jw-btn:active:not(:disabled) { transform: translateY(0); }
  .jw-btn-solid:not(:disabled)::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; pointer-events: none;
    background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent);
    transform: skewX(-20deg); animation: jwSheen 5s ease-in-out 2.5s infinite;
  }
  .jw-btn-ghost:hover:not(:disabled) { background-color: ${BURGUNDY}; color: ${CHAMPAGNE}; }

  .jw-qty { transition: background-color .25s ease, color .25s ease; }
  .jw-qty:hover:not(:disabled) { background-color: ${BURGUNDY}; color: ${CHAMPAGNE}; }

  .jw-review { transition: transform .35s ease, box-shadow .35s ease; }
  .jw-review:hover { transform: translateY(-3px); box-shadow: 0 14px 26px -18px rgba(101,0,24,.55); }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwFrame   { to { clip-path: inset(0 0 0 0); } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwImg     { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: none; } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { 0%,70% { left: -60%; } 100% { left: 140%; } }
  @keyframes jwPop     { 0% { transform: scale(1); } 40% { transform: scale(1.35); } 100% { transform: scale(1); } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-frame, .jw-line, .jw-img-in { animation: none; opacity: 1; transform: none; clip-path: none; }
    .jw-twinkle, .jw-shimmer-text, .jw-btn-solid::after, .jw-pop { animation: none; }
    .jw-round, .jw-thumb, .jw-btn, .jw-qty, .jw-review { transition: none; }
  }
`;

function Sparkle({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.6s', center = false }) {
  return (
    <div className={`flex items-center gap-3 ${center ? 'justify-center' : ''}`} aria-hidden="true">
      <span className="jw-line h-px w-14 sm:w-20" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
      <span className="w-1.5 h-1.5 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px w-14 sm:w-20" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, transparent)`, transformOrigin: 'right' }} />
    </div>
  );
}

function StarRow({ rating, size = 14 }) {
  const filled = Math.round(Number(rating) || 0);
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} strokeWidth={1.5} style={{ color: GOLD, fill: i < filled ? GOLD : 'transparent' }} />
      ))}
    </span>
  );
}

export default function ProductClient({ data }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { product, reviews, related } = data;

  const [activeVariant, setActiveVariant] = useState(product.variants?.[0] ?? null);
  const [activeImage, setActiveImage] = useState(0);
  const [activeSize, setActiveSize] = useState('');
  const [qty, setQty] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [heartPop, setHeartPop] = useState(false);

  // Same id the product cards use, so the heart state matches everywhere
  const wished = isWishlisted(product._id);

  useEffect(() => { setMounted(true); }, []);

  const images = activeVariant?.images || [];

  // Per-size pricing: a size may have its own price, otherwise the variant price applies.
  const variantPrice = activeVariant?.price || 0;
  const sizeEffectivePrice = (s) => (Number(s?.price) > 0 ? Number(s.price) : variantPrice);
  const selectedSizeObj = activeVariant?.sizes?.find((s) => s.size === activeSize);
  const sizePrices = (activeVariant?.sizes || []).map(sizeEffectivePrice);
  const pricesVary = sizePrices.some((p) => p !== sizePrices[0]);
  // Before a size is picked, show the lowest price with a "From" label
  const showFrom = !selectedSizeObj && pricesVary;
  const unitPrice = selectedSizeObj
    ? sizeEffectivePrice(selectedSizeObj)
    : pricesVary ? Math.min(...sizePrices) : variantPrice;
  const unitCompareAtPrice = activeVariant?.compareAtPrice > unitPrice ? activeVariant.compareAtPrice : 0;
  const discount = unitCompareAtPrice
    ? Math.round(((unitCompareAtPrice - unitPrice) / unitCompareAtPrice) * 100)
    : 0;

  // Product's own size chart wins; otherwise fall back to the category's.
  const sizeChartImages = product.sizeChart?.length ? product.sizeChart : (product.category?.sizeChart || []);

  // Stock of the chosen size; unlimited (Infinity) until a size is picked
  const stock = activeSize ? getSizeStock(activeVariant, activeSize) : Infinity;
  const finiteStock = stock !== Infinity;
  const sizeOutOfStock = !!activeSize && stock <= 0;
  const plusDisabled = !!activeSize && finiteStock && qty >= stock;
  const lowStockLeft = !!activeSize && finiteStock && stock > 0 && stock <= 5 ? stock : null;

  const prevImage = () => setActiveImage((i) => (i === 0 ? images.length - 1 : i - 1));
  const nextImage = () => setActiveImage((i) => (i === images.length - 1 ? 0 : i + 1));

  // ── Auto carousel (see AUTOPLAY_ENABLED above) ──
  const imageCount = images.length;
  const modalOpen = !!lightboxImg || sizeChartOpen;
  useEffect(() => {
    if (!AUTOPLAY_ENABLED || imageCount < 2 || paused || modalOpen) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (document.hidden) return; // don't spin in background tabs
      setActiveImage((i) => (i + 1) % imageCount);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [imageCount, paused, modalOpen, activeImage]);

  // Swipe left/right on the gallery (phones have no hover arrows)
  const touchStartX = useRef(null);
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };
  const onTouchEnd = (e) => {
    setPaused(false);
    if (touchStartX.current == null || images.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? nextImage() : prevImage());
  };

  function handleWish() {
    toggleWishlist(product._id);
    setHeartPop(true);
    toast.success(wished ? 'Removed from wishlist' : 'Added to wishlist');
  }

  function handleShare() {
  // Clean product link, without any ?query or #hash
  const url = `${window.location.origin}${window.location.pathname}`;
  const message = `${product.name}\n${url}`;

  if (navigator.share) {
    // Name and link go together, so the app can't glue them into one address
    navigator.share({ title: product.name, text: message }).catch(() => {});
  } else {
    navigator.clipboard
      .writeText(message)
      .then(() => toast.success('Link copied!'))
      .catch(() => toast.error('Could not copy the link'));
  }
}
  function handleColorChange(v) {
    setActiveVariant(v);
    setActiveImage(0);
    setActiveSize('');
    setQty(1);
  }

  function handleSizeChange(size) {
    setActiveSize(size);
    const s = getSizeStock(activeVariant, size);
    setQty((q) => (s > 0 && s !== Infinity ? Math.min(q, s) : 1));
  }

  function buildCartPayload() {
    return {
      productId: product._id,
      variantId: activeVariant._id,
      comboId: null,
      name: product.name,
      image: activeVariant.images?.[0],
      color: activeVariant.color,
      size: activeSize,
      price: unitPrice,
      weight: product.weight || 0, // grams per piece
      qty,
      stock,
    };
  }

  // Shared validation for Add to Cart and Buy Now
  function validateAndAdd() {
    if (!activeSize) { toast.error('Please select a size'); return false; }
    if (stock <= 0) { toast.error('This size is out of stock'); return false; }
    if (qty > stock) {
      toast.error(`Only ${stock} left in stock`);
      setQty(stock);
      return false;
    }
    addItem(buildCartPayload());
    return true;
  }

  const handleAddToCart = () => { validateAndAdd(); };
  const handleBuyNow = () => { if (validateAndAdd()) router.push('/checkout'); };

  return (
    <div className={`${body.className} ${display.variable}`} style={{ background: IVORY }}>
      <style>{css}</style>

      <div className={`${sans.className} max-w-6xl mx-auto px-5 sm:px-8 pt-4 sm:pt-14 pb-28 sm:pb-20`} style={{ color: CHOCOLATE }}>
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-16">

          {/* ── Gallery ── */}
          <div className="sm:sticky sm:top-10 sm:self-start">
            <div className="relative sm:pr-3.5 sm:pb-3.5">
              {/* Offset gold frame (desktop) */}
              <div
                className="jw-frame hidden sm:block absolute inset-0 pointer-events-none"
                style={{ border: `1.5px solid ${GOLD}`, transform: 'translate(14px, 14px)' }}
                aria-hidden="true"
              />

              {/* Mobile: edge-to-edge (-mx-5 cancels page padding), 4:5 ratio capped
                  at 65vh. Desktop: same 4:5 box inside a champagne mount. */}
              <div className="relative sm:p-2.5" style={{ background: CHAMPAGNE }}>
                <div
                  className="relative -mx-5 sm:mx-0 w-auto sm:w-full aspect-[4/5] max-h-[65vh] sm:max-h-none overflow-hidden touch-pan-y sm:border"
                  style={{ background: CHAMPAGNE_WASH, borderColor: GOLD }}
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                  onMouseEnter={() => setPaused(true)}
                  onMouseLeave={() => setPaused(false)}
                >
                  {images[activeImage] && (
                    <Image
                      key={images[activeImage]}
                      src={images[activeImage]}
                      alt={product.name}
                      fill
                      sizes="(max-width:640px) 100vw, 48vw"
                      quality={75}
                      className="jw-img-in object-cover"
                      priority={activeImage === 0}
                    />
                  )}

                  {/* Like / share */}
                  <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
                    <button
                      onClick={handleWish}
                      aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                      aria-pressed={wished}
                      className="jw-round w-10 h-10 flex items-center justify-center rounded-full"
                      style={{ background: 'rgba(248,243,233,0.95)', border: `1px solid ${GOLD}` }}
                    >
                      <span
                        className={heartPop ? 'jw-pop flex' : 'flex'}
                        onAnimationEnd={() => setHeartPop(false)}
                      >
                        <Heart size={17} strokeWidth={1.6} style={{ color: BURGUNDY }} fill={wished ? BURGUNDY : 'none'} />
                      </span>
                    </button>
                    <button
                      onClick={handleShare}
                      aria-label="Share"
                      className="jw-round w-10 h-10 flex items-center justify-center rounded-full"
                      style={{ background: 'rgba(248,243,233,0.95)', border: `1px solid ${GOLD}` }}
                    >
                      <Share2 size={16} strokeWidth={1.6} style={{ color: BURGUNDY }} />
                    </button>
                  </div>

                  {images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="jw-round jw-arrow absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: 'rgba(248,243,233,0.95)', color: BURGUNDY, border: `1px solid ${GOLD}`, outlineColor: GOLD }}
                        aria-label="Previous image"
                      >
                        <ChevronLeft size={20} strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={nextImage}
                        className="jw-round jw-arrow absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: 'rgba(248,243,233,0.95)', color: BURGUNDY, border: `1px solid ${GOLD}`, outlineColor: GOLD }}
                        aria-label="Next image"
                      >
                        <ChevronRight size={20} strokeWidth={1.8} />
                      </button>

                      <div
                        className={`${serif.className} hidden sm:block absolute bottom-3 right-3 px-2.5 py-0.5 text-sm font-medium`}
                        style={{ color: CHAMPAGNE, background: BURGUNDY, border: `1px solid ${GOLD}` }}
                      >
                        {String(activeImage + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
                      </div>

                      {/* Dots: tappable, active one is a long gold pill */}
                      <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
                        {images.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setActiveImage(i)}
                            aria-label={`Go to image ${i + 1}`}
                            aria-current={i === activeImage}
                            className="py-2 px-0.5"
                          >
                            <span
                              className="block rounded-full"
                              style={{
                                width: i === activeImage ? 22 : 7,
                                height: 7,
                                background: i === activeImage ? GOLD : 'rgba(248,243,233,0.9)',
                                boxShadow: '0 0 0 1px rgba(101,0,24,0.25)',
                                transition: 'width .3s, background .3s',
                              }}
                            />
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {images.length > 1 && (
              <div className="hidden sm:flex gap-3 mt-6">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    aria-label={`Show image ${i + 1}`}
                    aria-current={i === activeImage}
                    className="jw-thumb relative w-12 h-[60px] overflow-hidden shrink-0"
                    style={{
                      opacity: i === activeImage ? 1 : 0.55,
                      boxShadow: i === activeImage ? `0 0 0 2px ${GOLD}, 0 0 0 4px ${IVORY}, 0 0 0 5px ${BURGUNDY}` : `0 0 0 1px ${CHAMPAGNE}`,
                    }}
                  >
                    <Image src={img} alt="" fill sizes="48px" quality={50} className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Details ── */}
          <div className="flex flex-col">
            {product.category?.name && (
              <p className={`${serif.className} jw-rise italic text-lg sm:text-xl leading-none mb-1.5`} style={{ color: BURGUNDY, '--d': '.25s' }}>
                {product.category.name}
              </p>
            )}

            <div className="relative">
              <h1
                className={`${serif.className} jw-rise text-[30px] sm:text-[44px] leading-[1.05] font-medium`}
                style={{ color: CHOCOLATE, '--d': '.4s' }}
              >
                {product.name}
              </h1>
              <span className="absolute -top-1 right-1 hidden sm:block" aria-hidden="true"><Sparkle size={16} delay=".8s" /></span>
              <span className="absolute top-9 right-8 hidden sm:block" aria-hidden="true"><Sparkle size={9} delay="1.7s" /></span>
            </div>

            <div className="jw-rise flex items-center flex-wrap gap-x-3 gap-y-2 mt-3" style={{ '--d': '.55s' }}>
              {product.isReadyToShip && (
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium w-fit"
                  style={{ background: CHAMPAGNE_WASH, color: BURGUNDY, border: `1px solid ${GOLD}` }}
                >
                  <Gem size={12} strokeWidth={1.6} /> Ready to ship
                </span>
              )}
              <span className="flex items-center gap-2 text-sm" style={{ color: MUTED }}>
                <StarRow rating={product.rating} />
                <span className="font-medium" style={{ color: CHOCOLATE }}>{product.rating?.toFixed?.(1) ?? product.rating}</span>
                <span className="font-light">· {product.reviewCount} reviews</span>
              </span>
            </div>

            <div
              className="jw-rise mt-5 sm:mt-6 px-5 py-4"
              style={{ background: BURGUNDY, border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '4px', '--d': '.7s' }}
            >
              <div className="flex items-baseline flex-wrap gap-x-3 gap-y-1">
                {showFrom && <span className="text-xs font-light" style={{ color: CHAMPAGNE }}>From</span>}
                <span className={`${serif.className} jw-shimmer-text text-[34px] sm:text-[40px] font-semibold leading-none`}>
                  {formatINR(unitPrice)}
                </span>
                {unitCompareAtPrice > unitPrice && (
                  <span className="line-through text-base" style={{ color: CHAMPAGNE, opacity: 0.6 }}>
                    {formatINR(unitCompareAtPrice)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-xs font-medium px-2 py-0.5" style={{ background: GOLD, color: BURGUNDY }}>
                    {discount}% off
                  </span>
                )}
              </div>
            </div>

            {product.material && (
              <p className="jw-rise text-sm mt-4 font-light" style={{ color: MUTED, '--d': '.85s' }}>
                Material <span className="font-normal" style={{ color: CHOCOLATE }}>— {product.material}</span>
              </p>
            )}

            <div className="mt-6 pt-6 sm:mt-8 sm:pt-7" style={{ borderTop: `1px solid ${CHAMPAGNE}` }}>
              <ColorSizeSelector
                variants={product.variants}
                activeVariant={activeVariant}
                onColorChange={handleColorChange}
                activeSize={activeSize}
                onSizeChange={handleSizeChange}
                sizeChartImages={sizeChartImages}
                onViewSizeChart={() => setSizeChartOpen(true)}
                formatINR={formatINR}
              />
            </div>

            {/* Quantity */}
            <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-5 sm:mt-6">
              <p className={`${serif.className} text-lg font-medium`} style={{ color: CHOCOLATE }}>Quantity</p>
              <div className="flex items-stretch" style={{ border: `1px solid ${GOLD}` }}>
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="jw-qty w-9 h-9 flex items-center justify-center text-lg leading-none"
                  style={{ color: BURGUNDY }}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span
                  className="w-10 flex items-center justify-center text-sm font-medium"
                  style={{ color: CHOCOLATE, borderLeft: `1px solid ${CHAMPAGNE}`, borderRight: `1px solid ${CHAMPAGNE}`, background: '#fff' }}
                >
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => (stock > 0 && finiteStock ? Math.min(stock, q + 1) : q + 1))}
                  disabled={plusDisabled}
                  className="jw-qty w-9 h-9 flex items-center justify-center text-lg leading-none disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{ color: BURGUNDY }}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              {lowStockLeft && (
                <span className="text-xs font-medium px-2 py-1" style={{ color: GOLD_DARK, background: CHAMPAGNE_WASH, border: `1px solid ${CHAMPAGNE}` }}>
                  Only {lowStockLeft} left
                </span>
              )}
              {sizeOutOfStock && (
                <span className="text-xs" style={{ color: MUTED }}>Out of stock</span>
              )}
            </div>

            {/* Desktop CTAs: mobile uses the sticky bar */}
            <div className="hidden sm:flex flex-col gap-3 mt-8">
              <button
                onClick={handleBuyNow}
                disabled={sizeOutOfStock}
                className="jw-btn jw-btn-solid w-full flex items-center justify-center gap-2 font-medium py-3.5 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '3px' }}
              >
                <Zap size={16} fill={GOLD} style={{ color: GOLD }} /> {sizeOutOfStock ? 'Out of Stock' : 'Buy Now'}
              </button>
              <button
                onClick={handleAddToCart}
                disabled={sizeOutOfStock}
                className="jw-btn jw-btn-ghost w-full flex items-center justify-center gap-2 font-medium py-3.5 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ border: `1px solid ${BURGUNDY}`, color: BURGUNDY, background: IVORY }}
              >
                <ShoppingBag size={15} /> {sizeOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>

            {product.description && (
              <div className="mt-8 pt-7 sm:mt-10" style={{ borderTop: `1px solid ${CHAMPAGNE}` }}>
                <h3 className={`${serif.className} text-2xl font-medium mb-1`} style={{ color: CHOCOLATE }}>
                  About this piece
                </h3>
                <Ornament delay="1s" />
                <p className="mt-4 text-[15px] leading-[1.8] font-light whitespace-pre-wrap break-words" style={{ color: MUTED }}>
                  {product.description}
                </p>
              </div>
            )}

            <div className="h-4 sm:h-0" />
          </div>
        </div>

        {/* Reviews: content-visibility skips rendering work until scrolled near */}
        {reviews?.length > 0 && (
          <div className="mt-20 sm:mt-28" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 600px' }}>
            <div className="text-center mb-10">
              <h2 className={`${serif.className} text-3xl sm:text-4xl font-medium`} style={{ color: CHOCOLATE }}>
                Customer reviews
              </h2>
              <div className="mt-3"><Ornament center delay=".2s" /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              {reviews.map((r) => (
                <div
                  key={r._id}
                  className="jw-review p-5"
                  style={{ background: '#fff', border: `1px solid ${CHAMPAGNE}` }}
                >
                  <div className="flex items-center gap-2 mb-3 text-xs" style={{ color: MUTED }}>
                    <StarRow rating={r.rating} size={13} />
                    <span className="font-medium" style={{ color: CHOCOLATE }}>{r.rating}</span>
                    {r.isVerifiedPurchase && (
                      <span className="ml-auto px-2 py-0.5" style={{ color: BURGUNDY, border: `1px solid ${GOLD}`, background: CHAMPAGNE_WASH }}>
                        Verified purchase
                      </span>
                    )}
                  </div>

                  <p className={`${serif.className} text-[19px] leading-snug`} style={{ color: CHOCOLATE }}>
                    {r.comment}
                  </p>

                  {r.images?.length > 0 && (
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {r.images.map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setLightboxImg(img)}
                          className="jw-thumb relative w-14 h-14 overflow-hidden shrink-0"
                          style={{ background: CHAMPAGNE_WASH, border: `1px solid ${GOLD}`, opacity: 1 }}
                        >
                          <Image src={img} alt="" fill className="object-cover" sizes="56px" quality={50} />
                        </button>
                      ))}
                    </div>
                  )}

                  <p className={`${serif.className} italic text-base mt-4`} style={{ color: BURGUNDY }}>
                    {r.customerName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related */}
        {related?.length > 0 && (
          <div className="mt-20 sm:mt-28" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 500px' }}>
            <div className="text-center mb-10">
              <h2 className={`${serif.className} text-3xl sm:text-4xl font-medium`} style={{ color: CHOCOLATE }}>
                You may also like
              </h2>
              <div className="mt-3"><Ornament center delay=".2s" /></div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-10">
              {related.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      {/* Sticky mobile buy bar: portaled to <body> so no ancestor breaks fixed positioning */}
      {mounted && createPortal(
        <div
          className={`${sans.className} sm:hidden fixed bottom-0 left-0 right-0 flex items-center gap-3 px-4 py-3`}
          style={{ background: IVORY, borderTop: `1px solid ${GOLD}`, boxShadow: '0 -10px 24px -14px rgba(101,0,24,.4)', zIndex: 9999 }}
        >
          <div className="shrink-0">
            <p className={`${serif.className} text-xl font-semibold leading-none`} style={{ color: BURGUNDY }}>
              {showFrom && <span className="text-[11px] font-normal mr-1" style={{ color: MUTED }}>From</span>}
              {formatINR(unitPrice)}
            </p>
            {unitCompareAtPrice > unitPrice && (
              <p className="text-[11px] line-through leading-none mt-1" style={{ color: NEUTRAL }}>
                {formatINR(unitCompareAtPrice)}
              </p>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={sizeOutOfStock}
            className="jw-btn jw-btn-ghost flex-1 flex items-center justify-center gap-1.5 font-medium py-2.5 text-sm disabled:opacity-40"
            style={{ border: `1px solid ${BURGUNDY}`, color: BURGUNDY, background: IVORY }}
          >
            <ShoppingBag size={15} /> Cart
          </button>
          <button
            onClick={handleBuyNow}
            disabled={sizeOutOfStock}
            className="jw-btn jw-btn-solid flex-1 flex items-center justify-center gap-1.5 font-medium py-2.5 text-sm disabled:opacity-40"
            style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}` }}
          >
            <Zap size={15} fill={GOLD} style={{ color: GOLD }} /> {sizeOutOfStock ? 'Sold out' : 'Buy now'}
          </button>
        </div>,
        document.body
      )}

      {/* Lazy-loaded modals: no JS cost until opened */}
      {mounted && lightboxImg && <Lightbox src={lightboxImg} onClose={() => setLightboxImg(null)} />}
      {mounted && sizeChartOpen && sizeChartImages.length > 0 && (
        <SizeChartModal images={sizeChartImages} onClose={() => setSizeChartOpen(false)} />
      )}
    </div>
  );
}