'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/components/WhishlistContext';
import ProductCard from '@/components/ProductCard';

/* ───────────── Fonts ───────────── */
const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap' });

/* ───────────── Theme: Royal Burgundy & Luxury Gold ───────────── */
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const CHAMPAGNE_WASH = '#F1E7CE';
const MUTED = '#7A6258';

/* ───────────── Animations (CSS only, respects reduced motion) ───────────── */
const css = `
  .jw-rise { opacity: 0; transform: translateY(18px); animation: jwRise .85s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-line { transform: scaleX(0); transform-origin: left; animation: jwLine 1s ease-out var(--d, .6s) forwards; }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }
  .jw-heartbeat { animation: jwBeat 2.6s ease-in-out infinite; transform-origin: center; }
  .jw-skeleton { position: relative; overflow: hidden; background: ${CHAMPAGNE_WASH}; border: 1px solid ${CHAMPAGNE}; }
  .jw-skeleton::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 50%;
    background: linear-gradient(100deg, transparent, rgba(212,175,55,.28), transparent);
    transform: skewX(-20deg); animation: jwSheen 1.8s ease-in-out infinite;
  }
  .jw-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .3s ease; }
  .jw-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 24px -14px rgba(101,0,24,.7); }
  .jw-btn:active { transform: translateY(0); }
  .jw-btn::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; pointer-events: none;
    background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent);
    transform: skewX(-20deg); animation: jwSheen 5s ease-in-out 2.5s infinite;
  }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { 0%,70% { left: -60%; } 100% { left: 140%; } }
  @keyframes jwBeat    { 0%,100% { transform: scale(1); } 12% { transform: scale(1.14); } 24% { transform: scale(1); } 36% { transform: scale(1.1); } 48% { transform: scale(1); } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-line { animation: none; opacity: 1; transform: none; }
    .jw-twinkle, .jw-shimmer-text, .jw-heartbeat, .jw-skeleton::after, .jw-btn::after { animation: none; }
    .jw-btn { transition: none; }
  }
`;

function Sparkle({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.7s' }) {
  return (
    <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
      <span className="jw-line h-px w-14 sm:w-24" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, transparent)`, transformOrigin: 'right' }} />
      <span className="w-2 h-2 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px w-14 sm:w-24" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
    </div>
  );
}

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      if (!wishlist?.length) {
        if (active) {
          setProducts([]);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      try {
        const res = await fetch('/api/products/by-ids', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: wishlist })
        });
        const data = await res.json();
        if (active) setProducts(data.products || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();
    return () => {
      active = false;
    };
  }, [wishlist]);

  return (
    <div className={`${sans.className} min-h-[60vh]`} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      {/* Header band */}
      <header
        className="relative text-center px-5 pt-11 pb-9 sm:pt-14 sm:pb-11 overflow-hidden"
        style={{ background: BURGUNDY, borderBottom: `2px solid ${GOLD}` }}
      >
        <span className="absolute top-6 left-[14%] hidden sm:block" aria-hidden="true"><Sparkle size={14} /></span>
        <span className="absolute top-12 right-[16%] hidden sm:block" aria-hidden="true"><Sparkle size={20} delay=".9s" /></span>
        <span className="absolute bottom-7 left-[28%] hidden sm:block" aria-hidden="true"><Sparkle size={10} delay="1.8s" /></span>

        <p className={`${serif.className} jw-rise italic text-lg`} style={{ color: CHAMPAGNE, '--d': '.2s' }}>
          Pieces you love
        </p>
        <h1
          className={`${serif.className} jw-rise text-[40px] sm:text-[56px] leading-[1.02] font-medium mt-1`}
          style={{ color: '#fff', '--d': '.35s' }}
        >
          My <span className="jw-shimmer-text font-semibold">Wishlist</span>
        </h1>
        <Ornament />
        <p className="jw-rise text-sm font-light mt-4" style={{ color: CHAMPAGNE, '--d': '.7s' }}>
          {products.length > 0
            ? `${products.length} ${products.length > 1 ? 'pieces' : 'piece'} saved`
            : 'Pieces you save will show up here'}
        </p>
      </header>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10" role="status" aria-label="Loading your wishlist">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="jw-skeleton aspect-[3/4]" />
            ))}
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className="jw-rise text-center py-14 sm:py-20" style={{ '--d': '.9s' }}>
            <span
              className="jw-heartbeat inline-flex items-center justify-center w-20 h-20 rounded-full mb-5"
              style={{ background: CHAMPAGNE_WASH, border: `1px solid ${GOLD}`, outline: `1px solid ${CHAMPAGNE}`, outlineOffset: '4px' }}
            >
              <Heart size={30} strokeWidth={1.4} style={{ color: BURGUNDY }} />
            </span>
            <p className={`${serif.className} text-3xl`} style={{ color: CHOCOLATE }}>Your wishlist is empty</p>
            <p className="text-sm mt-1.5 mb-7 font-light" style={{ color: MUTED }}>
              Tap the heart on any piece to save it here.
            </p>
            <Link
              href="/"
              className="jw-btn inline-block px-8 py-3 text-sm font-medium"
              style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '3px' }}
            >
              Start Shopping
            </Link>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10 sm:gap-y-12">
            {products.map((product, i) => (
              <div key={product._id} className="jw-rise" style={{ '--d': `${0.9 + Math.min(i, 8) * 0.08}s` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}