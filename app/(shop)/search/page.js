'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Gem } from 'lucide-react';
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
  .jw-skeleton {
    position: relative; overflow: hidden; background: ${CHAMPAGNE_WASH}; border: 1px solid ${CHAMPAGNE};
  }
  .jw-skeleton::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 50%;
    background: linear-gradient(100deg, transparent, rgba(212,175,55,.28), transparent);
    transform: skewX(-20deg); animation: jwSheen 1.8s ease-in-out infinite;
  }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { from { left: -60%; } to { left: 140%; } }
  @keyframes jwPulse   { 0%,100% { opacity: .35; transform: scale(.92); } 50% { opacity: 1; transform: scale(1.06); } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-line { animation: none; opacity: 1; transform: none; }
    .jw-twinkle, .jw-skeleton::after { animation: none; }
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

function SearchResults() {
  const params = useSearchParams();
  const q = params.get('q') || '';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false; // ignore slow responses from an older search
    setLoading(true);
    setFailed(false);
    fetch(`/api/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => { if (!cancelled) setProducts(d.products || []); })
      .catch(() => { if (!cancelled) { setProducts([]); setFailed(true); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [q]);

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
          {q ? 'Search results for' : 'Search'}
        </p>
        {q && (
          <h1
            className={`${serif.className} jw-rise text-[34px] sm:text-[52px] leading-[1.05] font-medium mt-1 break-words max-w-3xl mx-auto`}
            style={{ color: '#fff', '--d': '.35s' }}
          >
            &ldquo;{q}&rdquo;
          </h1>
        )}
        <Ornament />
        {!loading && !failed && q && (
          <p className="jw-rise text-sm font-light mt-4" style={{ color: CHAMPAGNE, '--d': '.7s' }}>
            {products.length} {products.length === 1 ? 'piece' : 'pieces'} found
          </p>
        )}
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {loading ? (
          <>
            <div className="text-center mb-8" role="status">
              <Gem size={26} className="mx-auto mb-2" style={{ color: GOLD, animation: 'jwPulse 1.6s ease-in-out infinite' }} strokeWidth={1.25} />
              <span className="text-sm font-light" style={{ color: MUTED }}>Searching the collection…</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="jw-skeleton aspect-[3/4]" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
          </>
        ) : failed ? (
          <div className="jw-rise text-center py-16">
            <Gem size={34} className="mx-auto mb-4" style={{ color: GOLD }} strokeWidth={1.25} />
            <p className={`${serif.className} text-2xl`} style={{ color: CHOCOLATE }}>We couldn&rsquo;t load the results</p>
            <p className="text-sm mt-1 font-light" style={{ color: MUTED }}>Please check your connection and try again.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="jw-rise text-center py-16">
            <Gem size={34} className="mx-auto mb-4" style={{ color: GOLD }} strokeWidth={1.25} />
            <p className={`${serif.className} text-2xl`} style={{ color: CHOCOLATE }}>No pieces matched your search</p>
            <p className="text-sm mt-1 font-light" style={{ color: MUTED }}>Try a different word, or browse the full collection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {products.map((p, i) => (
              <div key={p._id} className="jw-rise" style={{ '--d': `${0.1 + Math.min(i, 8) * 0.08}s` }}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className={`${sans.className} max-w-7xl mx-auto px-4 py-24 text-center`} style={{ background: IVORY, color: MUTED }}>
          <Gem size={28} className="mx-auto mb-3" style={{ color: GOLD }} strokeWidth={1.25} />
          <span className="text-sm font-light">Loading…</span>
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}