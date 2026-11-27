export const dynamic = 'force-dynamic';
import { dbConnect } from '@/lib/mongodb';
import Combo from '@/models/Combo';
import { formatINR } from '@/lib/utils';
import AddComboButton from '@/components/AddComboButton';
import ColorPackSelector from '@/components/ColorPackSelector';
import ComboImageGallery from '@/components/ComboImageGallery';
import { Gem, RotateCcw, Shield } from 'lucide-react';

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
const BURGUNDY = '#650018';   // header, footer, buttons, highlights
const GOLD = '#D4AF37';       // borders, icons, accents
const IVORY = '#F8F3E9';      // page background
const CHOCOLATE = '#2B1717';  // headings + body text
const CHAMPAGNE = '#E8D8B5';  // soft accent backgrounds
const MUTED = '#7A6258';      // secondary text (derived from chocolate)

/* ───────────── Animations (CSS only, respects reduced motion) ───────────── */
const css = `
  .jw-serif { font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; }
  .jw-sans { font-family: 'Jost', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }

  .jw-rise { opacity: 0; transform: translateY(18px); animation: jwRise .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-frame { clip-path: inset(0 100% 100% 0); animation: jwFrame 1.4s cubic-bezier(.65,0,.25,1) .2s forwards; }
  .jw-line  { transform: scaleX(0); transform-origin: left; animation: jwLine 1.1s ease-out var(--d, .6s) forwards; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-cta { position: relative; overflow: hidden; }
  .jw-cta::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; pointer-events: none;
    background: linear-gradient(100deg, transparent, rgba(255,255,255,.45), transparent);
    transform: skewX(-20deg); animation: jwSheen 5s ease-in-out 2s infinite;
  }
  .jw-item { transition: transform .35s ease, border-color .35s ease, background-color .35s ease, box-shadow .35s ease; }
  .jw-item:hover { transform: translateX(6px); border-color: ${GOLD}; background-color: #fff; box-shadow: 0 6px 18px -10px rgba(101,0,24,.35); }
  .jw-item:hover .jw-gem { transform: rotate(18deg) scale(1.12); background-color: ${BURGUNDY}; color: ${GOLD}; }
  .jw-gem { transition: transform .4s ease, background-color .4s ease, color .4s ease; }
  .jw-trust { transition: transform .35s ease, box-shadow .35s ease; }
  .jw-trust:hover { transform: translateY(-3px); box-shadow: 0 10px 24px -14px rgba(101,0,24,.45); }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwFrame   { to { clip-path: inset(0 0 0 0); } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .25; transform: scale(.6) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { 0%,70% { left: -60%; } 100% { left: 140%; } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-frame, .jw-line { animation: none; opacity: 1; transform: none; clip-path: none; }
    .jw-shimmer-text, .jw-twinkle, .jw-cta::after { animation: none; }
    .jw-item, .jw-trust, .jw-gem { transition: none; }
  }
`;

/* ───────────── Small ornaments ───────────── */
function Sparkle({ size = 14, color = GOLD, delay = '0s', style }) {
  return (
    <svg
      className="jw-twinkle"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ '--d': delay, ...style }}
    >
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.6s' }) {
  return (
    <div className="flex items-center gap-3 my-5" aria-hidden="true">
      <span className="jw-line h-px w-16 sm:w-24" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
      <span className="w-2 h-2 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px w-16 sm:w-24" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, transparent)`, transformOrigin: 'right' }} />
    </div>
  );
}

/* ───────────── Page ───────────── */
export default async function ComboPage({ params }) {
  const { slug } = await params; // Next.js 15: params is a Promise (also fine on 14)

  await dbConnect();
  const combo = await Combo.findOne({ slug, isActive: true })
    .populate('products.product', 'name slug variants')
    .populate('baseProduct', 'name slug variants')
    .lean();

  if (!combo) {
    return (
      <div
        className={`${sans.className} max-w-3xl mx-auto px-4 py-24 text-center`}
        style={{ color: MUTED, background: IVORY }}
      >
        <style>{css}</style>
        <Gem size={28} style={{ color: GOLD }} className="mx-auto mb-4" strokeWidth={1.25} />
        <p className={`${serif.className} text-2xl mb-1`} style={{ color: CHOCOLATE }}>This collection is no longer available</p>
        <p className="text-sm">Browse our other combos to find a set you will love.</p>
      </div>
    );
  }

  const plain = JSON.parse(JSON.stringify(combo));
  const isColorPack = plain.type === 'color-pack';

  const cheapestPack =
    isColorPack && plain.packOptions?.length
      ? plain.packOptions.reduce((min, p) => (p.price < min.price ? p : min), plain.packOptions[0])
      : null;

  const bannerSavings = isColorPack
    ? Math.max((cheapestPack?.originalPrice || 0) - (cheapestPack?.price || 0), 0)
    : Math.max((plain.originalPrice || 0) - (plain.comboPrice || 0), 0);
  const bannerOriginal = isColorPack ? cheapestPack?.originalPrice || 0 : plain.originalPrice || 0;
  const savingsPct = bannerOriginal > 0 ? Math.round((bannerSavings / bannerOriginal) * 100) : 0;
  const hasSaving = !isColorPack && plain.originalPrice > plain.comboPrice;

  return (
    <div className={sans.className} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      {/* Offer ribbon */}
      {savingsPct > 0 && (
        <div
          className="flex items-center justify-center gap-3 text-center text-xs sm:text-[13px] tracking-wide py-2.5 px-4"
          style={{ background: BURGUNDY, color: CHAMPAGNE, borderBottom: `1px solid ${GOLD}` }}
        >
          <Sparkle size={11} delay="0s" />
          <span>Limited offer: save {savingsPct}% when you bring the set home together</span>
          <Sparkle size={11} delay="1.2s" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-14 pb-28 sm:pb-16">
        {isColorPack ? (
          <ColorPackSelector combo={plain} />
        ) : (
          <div className="grid md:grid-cols-[1.05fr_1fr] gap-10 md:gap-16 items-start">
            {/* ── Gallery with offset gold frame ── */}
            <div className="relative md:sticky md:top-8 pr-3.5 pb-3.5 sm:pr-4 sm:pb-4">
              <div
                className="jw-frame absolute inset-0 pointer-events-none"
                style={{ border: `1.5px solid ${GOLD}`, transform: 'translate(14px, 14px)' }}
                aria-hidden="true"
              />
              <div className="relative" style={{ background: CHAMPAGNE, padding: '10px', border: `1px solid ${GOLD}` }}>
                <ComboImageGallery
                  images={plain.images}
                  alt={plain.name}
                  peachLight={CHAMPAGNE}
                  line={GOLD}
                  badge={
                    savingsPct > 0 && (
                      <div
                        className="absolute top-3 left-3 flex items-center gap-1.5 text-xs font-medium px-3 py-1.5"
                        style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}` }}
                      >
                        <Sparkle size={10} delay=".4s" />
                        {savingsPct}% off
                      </div>
                    )
                  }
                />
              </div>
            </div>

            {/* ── Details ── */}
            <div className="flex flex-col">
              <p className={`${serif.className} jw-rise italic text-lg`} style={{ color: BURGUNDY, '--d': '.3s' }}>
                An exclusive jewellery set
              </p>

              <div className="relative">
                <h1
                  className={`${serif.className} jw-rise text-[38px] sm:text-[52px] leading-[1.02] font-medium mt-1`}
                  style={{ color: CHOCOLATE, '--d': '.45s' }}
                >
                  {plain.name}
                </h1>
                <span className="absolute -top-2 right-2 sm:right-10 hidden sm:block" aria-hidden="true">
                  <Sparkle size={18} delay=".8s" />
                </span>
                <span className="absolute top-10 right-0 sm:right-2 hidden sm:block" aria-hidden="true">
                  <Sparkle size={10} delay="1.6s" />
                </span>
              </div>

              <Ornament />

              {plain.description && (
                <p
                  className="jw-rise text-[15px] leading-[1.8] max-w-[46ch] font-light"
                  style={{ color: MUTED, '--d': '.7s' }}
                >
                  {plain.description}
                </p>
              )}

              {/* Price card */}
              <div
                className="jw-rise mt-7 px-6 py-5 relative"
                style={{ background: BURGUNDY, border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '4px', '--d': '.85s' }}
              >
                <div className="flex items-baseline flex-wrap gap-x-4 gap-y-1">
                  <span className={`${serif.className} jw-shimmer-text text-[40px] sm:text-[46px] font-semibold leading-none`}>
                    {formatINR(plain.comboPrice)}
                  </span>
                  {hasSaving && (
                    <span className="line-through text-base" style={{ color: CHAMPAGNE, opacity: 0.6 }}>
                      {formatINR(plain.originalPrice)}
                    </span>
                  )}
                </div>
                {hasSaving && (
                  <p className="text-sm mt-2.5 font-light" style={{ color: CHAMPAGNE }}>
                    You save {formatINR(plain.originalPrice - plain.comboPrice)} with this set
                  </p>
                )}
              </div>

              {/* What's included */}
              <div className="mt-9">
                <div className="jw-rise flex items-baseline gap-2 mb-4" style={{ '--d': '1s' }}>
                  <h3 className={`${serif.className} text-2xl font-medium`} style={{ color: CHOCOLATE }}>
                    In this set
                  </h3>
                  <span className="text-sm" style={{ color: MUTED }}>
                    {plain.products?.length} {plain.products?.length === 1 ? 'piece' : 'pieces'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {plain.products?.map((p, i) => (
                    <div
                      key={i}
                      className="jw-item jw-rise flex items-center gap-3 px-3.5 py-3"
                      style={{
                        border: `1px solid ${CHAMPAGNE}`,
                        background: 'rgba(232,216,181,.25)',
                        '--d': `${1.1 + i * 0.12}s`,
                      }}
                    >
                      <span
                        className="jw-gem shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: CHAMPAGNE, color: BURGUNDY }}
                      >
                        <Gem size={15} strokeWidth={1.5} />
                      </span>
                      <span className={`${serif.className} text-lg font-medium leading-tight`} style={{ color: CHOCOLATE }}>
                        {p.product?.name || 'Piece currently unavailable'}
                      </span>
                      {p.size && (
                        <span
                          className="ml-auto text-xs px-2.5 py-1 shrink-0"
                          style={{ border: `1px solid ${GOLD}`, color: BURGUNDY, background: IVORY }}
                        >
                          Size {p.size}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Desktop / tablet CTA */}
              <div className="hidden sm:block mt-9">
                <div className="jw-cta" style={{ border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '3px' }}>
                  <AddComboButton combo={plain} />
                </div>
                <p className="text-xs text-center mt-4 font-light" style={{ color: MUTED }}>
                  The combo price is applied automatically at checkout
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Reassurance */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            className="jw-trust flex gap-4 items-start p-5"
            style={{ background: '#fff', border: `1px solid ${CHAMPAGNE}` }}
          >
            <RotateCcw size={22} style={{ color: GOLD }} className="shrink-0 mt-0.5" strokeWidth={1.4} />
            <div>
              <p className={`${serif.className} text-xl font-medium`} style={{ color: CHOCOLATE }}>7-day returns</p>
              <p className="text-sm mt-1 font-light" style={{ color: MUTED }}>
                Not satisfied? Return within 7 days for a full refund.
              </p>
            </div>
          </div>
          <div
            className="jw-trust flex gap-4 items-start p-5"
            style={{ background: '#fff', border: `1px solid ${CHAMPAGNE}` }}
          >
            <Shield size={22} style={{ color: GOLD }} className="shrink-0 mt-0.5" strokeWidth={1.4} />
            <div>
              <p className={`${serif.className} text-xl font-medium`} style={{ color: CHOCOLATE }}>100% genuine</p>
              <p className="text-sm mt-1 font-light" style={{ color: MUTED }}>
                Every piece is quality-checked before dispatch.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Savings band */}
      {hasSaving && (
        <div className="text-center px-4 py-10 sm:py-14 mb-16 sm:mb-0" style={{ background: BURGUNDY, borderTop: `2px solid ${GOLD}` }}>
          <div className="flex justify-center" aria-hidden="true">
            <Sparkle size={16} />
          </div>
          <p className="text-sm sm:text-base mt-4 font-light" style={{ color: CHAMPAGNE }}>
            Bought one by one, this set costs{' '}
            <span className="line-through opacity-70">{formatINR(plain.originalPrice)}</span>
          </p>
          <p className={`${serif.className} text-3xl sm:text-4xl mt-2 italic`} style={{ color: '#fff' }}>
            Yours together for{' '}
            <span className="jw-shimmer-text not-italic font-semibold">{formatINR(plain.comboPrice)}</span>
          </p>
        </div>
      )}

      {/* Mobile sticky CTA */}
      {!isColorPack && (
        <div
          className="sm:hidden fixed bottom-0 left-0 right-0 z-40 px-4 py-3"
          style={{ background: IVORY, borderTop: `1px solid ${GOLD}`, boxShadow: '0 -8px 24px -12px rgba(101,0,24,.35)' }}
        >
          <div className="jw-cta" style={{ border: `1px solid ${GOLD}` }}>
            <AddComboButton combo={plain} />
          </div>
        </div>
      )}
    </div>
  );
}