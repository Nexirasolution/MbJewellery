export const dynamic = 'force-dynamic';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { dbConnect } from '@/lib/mongodb';
import Combo from '@/models/Combo';
import Link from 'next/link';
import { formatINR } from '@/lib/utils';
import { Gem } from 'lucide-react';

/* ───────────── Fonts ───────────── */
const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap' });

/* ───────────── Theme: Royal Burgundy & Luxury Gold ───────────── */
const BURGUNDY = '#650018';   // header, buttons, highlights
const GOLD = '#D4AF37';       // borders, icons, accents
const IVORY = '#F8F3E9';      // page background
const CHOCOLATE = '#2B1717';  // headings + body text
const CHAMPAGNE = '#E8D8B5';  // soft accent backgrounds
const MUTED = '#7A6258';      // secondary text

/* ───────────── Animations (CSS only, respects reduced motion) ───────────── */
const css = `
  .jw-rise { opacity: 0; transform: translateY(18px); animation: jwRise .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-line { transform: scaleX(0); transform-origin: left; animation: jwLine 1.1s ease-out var(--d, .6s) forwards; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }

  /* Product card interactions (respond to the shopper's hover) */
  .jw-card-frame {
    position: absolute; inset: 0; pointer-events: none; border: 1.5px solid ${GOLD};
    opacity: 0; transform: translate(0, 0); transition: opacity .4s ease, transform .5s cubic-bezier(.2,.7,.2,1);
  }
  .jw-card:hover .jw-card-frame { opacity: 1; transform: translate(8px, 8px); }
  .jw-card-img { transition: transform .8s cubic-bezier(.2,.7,.2,1); }
  .jw-card:hover .jw-card-img { transform: scale(1.06); }
  .jw-card-sheen {
    position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; pointer-events: none;
    background: linear-gradient(100deg, transparent, rgba(255,255,255,.5), transparent);
    transform: skewX(-20deg);
  }
  .jw-card:hover .jw-card-sheen { animation: jwSheen .9s ease-out; }
  .jw-card-link { background: linear-gradient(${GOLD}, ${GOLD}) left bottom / 0% 1px no-repeat; transition: background-size .45s ease; }
  .jw-card:hover .jw-card-link { background-size: 100% 1px; }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .25; transform: scale(.6) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { from { left: -60%; } to { left: 140%; } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-line { animation: none; opacity: 1; transform: none; }
    .jw-shimmer-text, .jw-twinkle { animation: none; }
    .jw-card:hover .jw-card-sheen { animation: none; }
    .jw-card-frame, .jw-card-img, .jw-card-link { transition: none; }
  }
`;

/* ───────────── Small ornaments ───────────── */
function Sparkle({ size = 14, color = GOLD, delay = '0s', style }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay, ...style }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.9s' }) {
  return (
    <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
      <span className="jw-line h-px w-16 sm:w-28" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, transparent)`, transformOrigin: 'right' }} />
      <span className="w-2 h-2 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px w-16 sm:w-28" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
    </div>
  );
}

async function getCombos() {
  await dbConnect();
  const combos = await Combo.find({ isActive: true }).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(combos));
}

export default async function CombosPage() {
  const combos = await getCombos();

  return (
    <div className={`${sans.className} min-h-[60vh]`} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      {/* Hero band */}
      <header
        className="relative text-center px-4 pt-14 pb-12 sm:pt-20 sm:pb-16 overflow-hidden"
        style={{ background: BURGUNDY, borderBottom: `2px solid ${GOLD}` }}
      >
        <span className="absolute top-8 left-[12%] hidden sm:block" aria-hidden="true"><Sparkle size={16} delay="0s" /></span>
        <span className="absolute top-20 right-[14%] hidden sm:block" aria-hidden="true"><Sparkle size={22} delay=".9s" /></span>
        <span className="absolute bottom-10 left-[22%] hidden sm:block" aria-hidden="true"><Sparkle size={10} delay="1.8s" /></span>
        <span className="absolute bottom-14 right-[26%] hidden sm:block" aria-hidden="true"><Sparkle size={12} delay="2.4s" /></span>

        <p className={`${serif.className} jw-rise italic text-lg sm:text-xl`} style={{ color: CHAMPAGNE, '--d': '.2s' }}>
          Jewellery sets, curated together
        </p>
        <h1
          className={`${serif.className} jw-rise text-[42px] sm:text-[64px] leading-[1.02] font-medium mt-2`}
          style={{ color: '#fff', '--d': '.4s' }}
        >
          Combo <span className="jw-shimmer-text font-semibold">Offers</span>
        </h1>
        <Ornament />
        <p className="jw-rise text-sm sm:text-base font-light mt-5" style={{ color: CHAMPAGNE, '--d': '.8s' }}>
          Buy together, save together
        </p>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {combos.length === 0 ? (
          <div className="text-center py-20" style={{ color: MUTED }}>
            <Gem size={34} className="mx-auto mb-4" style={{ color: GOLD }} strokeWidth={1.25} />
            <p className={`${serif.className} text-2xl`} style={{ color: CHOCOLATE }}>No combo offers right now</p>
            <p className="text-sm mt-1 font-light">New sets arrive often, so check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-7 sm:gap-y-12">
            {combos.map((c, i) => {
              const isColorPack = c.type === 'color-pack';
              const cheapestPack =
                isColorPack && c.packOptions?.length
                  ? c.packOptions.reduce((min, p) => (p.price < min.price ? p : min), c.packOptions[0])
                  : null;

              const displayPrice = isColorPack ? cheapestPack?.price ?? 0 : c.comboPrice;
              const displayOriginal = isColorPack ? cheapestPack?.originalPrice ?? 0 : c.originalPrice;
              const savings = displayOriginal > displayPrice ? displayOriginal - displayPrice : 0;
              const pct = displayOriginal > 0 ? Math.round((savings / displayOriginal) * 100) : 0;

              return (
                <Link
                  key={c._id}
                  href={`/combo/${c.slug}`}
                  className="jw-card jw-rise group block"
                  style={{ '--d': `${1 + Math.min(i, 7) * 0.1}s` }}
                >
                  {/* Image in a champagne mount */}
                  <div className="relative pr-2 pb-2">
                    <div className="jw-card-frame" aria-hidden="true" />
                    <div
                      className="relative p-1.5 sm:p-2"
                      style={{ background: CHAMPAGNE, border: `1px solid ${GOLD}` }}
                    >
                      <div className="relative w-full aspect-[4/5] overflow-hidden" style={{ background: IVORY }}>
                        {c.images?.[0] && (
                          <img
                            src={c.images[0]}
                            alt={c.name}
                            className="jw-card-img w-full h-full object-cover"
                          />
                        )}
                        <span className="jw-card-sheen" aria-hidden="true" />

                        {pct > 0 && (
                          <div
                            className="absolute top-2 left-2 text-[10px] sm:text-[11px] font-medium px-2 py-1 flex items-center gap-1.5"
                            style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}` }}
                          >
                            <Sparkle size={9} delay={`${(i % 4) * 0.5}s`} />
                            {pct}% off
                          </div>
                        )}
                        {isColorPack && (
                          <div
                            className="absolute top-2 right-2 text-[10px] sm:text-[11px] font-medium px-2 py-1"
                            style={{ background: IVORY, color: BURGUNDY, border: `1px solid ${GOLD}` }}
                          >
                            Color pack
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="pt-3.5 sm:pt-4 text-center">
                    <p
                      className={`${serif.className} text-lg sm:text-[22px] leading-tight font-medium line-clamp-1`}
                      style={{ color: CHOCOLATE }}
                    >
                      {c.name}
                    </p>
                    <div className="flex items-baseline justify-center gap-2 mt-1.5 flex-wrap">
                      <span className="font-medium text-sm sm:text-base" style={{ color: BURGUNDY }}>
                        {isColorPack && 'From '}{formatINR(displayPrice)}
                      </span>
                      {savings > 0 && (
                        <span className="text-[11px] sm:text-xs line-through" style={{ color: MUTED, opacity: 0.7 }}>
                          {formatINR(displayOriginal)}
                        </span>
                      )}
                    </div>
                    <span
                      className="jw-card-link inline-block text-xs sm:text-[13px] mt-2 pb-0.5 font-light"
                      style={{ color: BURGUNDY }}
                    >
                      View set
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}