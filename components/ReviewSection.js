'use client';

import Image from 'next/image';
import { Star, ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';

// Design tokens — luxury jewellery theme
// Burgundy #650018 · Gold #D4AF37 · Ivory #F8F3E9 · Chocolate #2B1717 · Champagne #E8D8B5
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const INK = '#2B1717';
const INK_FAINT = 'rgba(43, 23, 23, 0.6)';
const HAIRLINE = '#E8D8B5';
const WASH = '#EFE6D2';
const PAPER = '#F8F3E9';

const FONT_SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

// One style block for the whole section (not per card).
const CSS = `
  .rv-scroll { scrollbar-width: none; -ms-overflow-style: none; }
  .rv-scroll::-webkit-scrollbar { display: none; }

  /* Reveal as the section scrolls into view; falls back to a one-time fade-up */
  .rv-reveal { animation: rv-rise .9s cubic-bezier(.2,.7,.2,1) both; }
  @supports (animation-timeline: view()) {
    .rv-reveal { animation: rv-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
  }

  /* Heading */
  .rv-rule { height: 1px; width: 52px; background: linear-gradient(90deg, transparent, ${GOLD}); }
  .rv-rule.r { background: linear-gradient(270deg, transparent, ${GOLD}); }
  .rv-gem { width: 8px; height: 8px; background: ${GOLD}; transform: rotate(45deg); animation: rv-gem 3s ease-in-out infinite; }
  .rv-title {
    background: linear-gradient(110deg, ${BURGUNDY} 0%, ${BURGUNDY} 40%, ${GOLD} 50%, ${BURGUNDY} 60%, ${BURGUNDY} 100%);
    background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: rv-shine 6s ease-in-out infinite;
  }

  /* Arrows */
  .rv-arrow { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 50%;
    color: ${BURGUNDY}; background: transparent; border: 1px solid ${GOLD};
    transition: background .35s ease, color .35s ease, transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s ease; }
  .rv-arrow:hover, .rv-arrow:focus-visible { background: ${BURGUNDY}; color: ${GOLD}; transform: translateY(-2px); outline: none;
    box-shadow: 0 8px 16px -8px rgba(101,0,24,.6); }
  .rv-arrow:active { transform: scale(.94); }

  /* Review card: ivory "gift card" with a gold top bar that grows on hover */
  .rv-card { position: relative; overflow: hidden; background: #FCF9F1; border: 1px solid ${HAIRLINE};
    box-shadow: 0 14px 28px -24px rgba(101,0,24,.55);
    transition: transform .5s cubic-bezier(.2,.7,.2,1), box-shadow .5s ease, border-color .4s ease; }
  .rv-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, ${BURGUNDY}, ${GOLD}); transform: scaleX(.25); transform-origin: left;
    transition: transform .6s cubic-bezier(.2,.7,.2,1); }
  .rv-card:hover { transform: translateY(-8px); border-color: ${GOLD}; box-shadow: 0 28px 40px -24px rgba(101,0,24,.6); }
  .rv-card:hover::before { transform: scaleX(1); }

  /* Big decorative quote mark */
  .rv-quote { position: absolute; top: 2px; right: 14px; font-family: ${FONT_SERIF}; font-size: 84px; line-height: 1; color: ${GOLD}; opacity: .22;
    pointer-events: none; transition: opacity .4s ease, transform .5s cubic-bezier(.2,.7,.2,1); }
  .rv-card:hover .rv-quote { opacity: .5; transform: translateY(4px) scale(1.08); }

  /* Stars light up one after another when the card is hovered */
  .rv-star { transition: transform .3s ease; }
  .rv-card:hover .rv-star { animation: rv-star .6s cubic-bezier(.2,1.6,.4,1) both; animation-delay: calc(var(--s, 0) * 80ms); }

  /* Review photo thumbnail */
  .rv-thumb { position: relative; display: block; width: 64px; height: 64px; overflow: hidden; border: 1px solid ${GOLD}; background: ${WASH};
    box-shadow: 0 0 0 3px #FCF9F1, 0 0 0 4px rgba(212,175,55,.5); transition: transform .4s cubic-bezier(.2,.7,.2,1); }
  .rv-thumb:hover, .rv-thumb:focus-visible { transform: scale(1.08) rotate(-2deg); outline: none; }
  .rv-thumb-over { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0;
    background: rgba(101,0,24,.55); transition: opacity .3s ease; }
  .rv-thumb:hover .rv-thumb-over, .rv-thumb:focus-visible .rv-thumb-over { opacity: 1; }

  /* Lightbox */
  .rv-lb { animation: rv-fade .35s ease both; backdrop-filter: blur(6px); }
  .rv-lb-card { position: relative; animation: rv-zoom .55s cubic-bezier(.2,.7,.2,1) both; box-shadow: 0 30px 70px -20px rgba(0,0,0,.65); }
  .rv-lb-frame { position: absolute; inset: -9px; pointer-events: none; border: 1px solid ${GOLD}; opacity: 0; animation: rv-frame .9s .25s ease forwards; }
  .rv-lb-shine { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  .rv-lb-shine::after { content: ''; position: absolute; top: -20%; bottom: -20%; width: 35%; left: -50%;
    background: linear-gradient(105deg, transparent 20%, rgba(255,246,214,.45) 50%, transparent 80%); transform: skewX(-18deg);
    animation: rv-sweep 1.4s .6s ease-out both; }
  .rv-lb-close { transition: transform .35s cubic-bezier(.2,.7,.2,1), background .3s ease, color .3s ease; }
  .rv-lb-close:hover, .rv-lb-close:focus-visible { background: ${GOLD} !important; color: ${BURGUNDY} !important; transform: rotate(90deg) scale(1.08); outline: none; }

  @keyframes rv-rise { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
  @keyframes rv-gem { 0%, 100% { transform: rotate(45deg) scale(1); box-shadow: 0 0 0 0 rgba(212,175,55,.6); } 50% { transform: rotate(45deg) scale(1.3); box-shadow: 0 0 12px 3px rgba(212,175,55,.5); } }
  @keyframes rv-shine { 0%, 45% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
  @keyframes rv-star { 0% { transform: scale(1); } 45% { transform: scale(1.55) rotate(18deg); } 100% { transform: scale(1); } }
  @keyframes rv-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes rv-zoom { from { opacity: 0; transform: scale(.9) translateY(14px); } to { opacity: 1; transform: none; } }
  @keyframes rv-frame { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: scale(1); } }
  @keyframes rv-sweep { from { left: -50%; } to { left: 140%; } }

  @media (prefers-reduced-motion: reduce) {
    .rv-reveal, .rv-gem, .rv-title, .rv-card:hover .rv-star, .rv-lb, .rv-lb-card, .rv-lb-shine::after { animation: none !important; }
    .rv-lb-frame { animation: none !important; opacity: 1; }
    .rv-title { color: ${BURGUNDY}; background: none; }
    .rv-card, .rv-card:hover { transform: none; transition: none; }
  }
`;

export default function ReviewSection({ reviews }) {
  const scrollerRef = useRef(null);
  const [lightbox, setLightbox] = useState(null); // { src, customerName }

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => e.key === 'Escape' && setLightbox(null);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox]);

  if (!reviews?.length) return null;

  const scrollByAmount = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = el.querySelector('[data-review-card]')?.offsetWidth || 280;
    el.scrollBy({ left: dir * (cardWidth + 32), behavior: 'smooth' });
  };

  return (
    <section
      className="py-16 border-t"
      style={{ background: PAPER, borderColor: HAIRLINE, fontFamily: FONT_SANS }}
    >
      <style>{CSS}</style>

      <div className="max-w-6xl mx-auto px-4">

        {/* Heading — eyebrow, serif title, gem divider (matches Reels section) */}
        <div className="rv-reveal flex flex-col items-center text-center mb-12">
          <p
            className="text-[11px] font-semibold uppercase tracking-[4px]"
            style={{ color: GOLD }}
          >
            Real Customers
          </p>
          <h2
            className="mt-3 text-2xl sm:text-4xl font-normal tracking-tight"
            style={{ fontFamily: FONT_SERIF }}
          >
            <span className="rv-title">What They&rsquo;re Saying</span>
          </h2>

          <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
            <span className="rv-rule" />
            <span className="rv-gem" />
            <span className="rv-rule r" />
          </div>

          <p className="text-[13px] mt-5 font-light italic" style={{ color: INK_FAINT, fontFamily: FONT_SERIF }}>
            A few words from people who&rsquo;ve already ordered
          </p>

          {/* Nav arrows — desktop only, mobile relies on native swipe */}
          <div className="hidden sm:flex items-center gap-3 mt-6">
            <button onClick={() => scrollByAmount(-1)} className="rv-arrow" aria-label="Previous reviews">
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>
            <button onClick={() => scrollByAmount(1)} className="rv-arrow" aria-label="Next reviews">
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Horizontal scrollable row of review cards */}
        <div
          ref={scrollerRef}
          className="rv-scroll flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pt-3 pb-8 -mx-4 px-4 sm:mx-0 sm:px-2"
        >
          {reviews.map((r) => (
            <div
              key={r._id}
              data-review-card
              className="rv-card rv-reveal snap-start shrink-0 w-[260px] sm:w-[300px] p-6 pt-7"
            >
              <span className="rv-quote" aria-hidden="true">&ldquo;</span>

              {/* Rating */}
              <div className="relative flex items-center gap-1 mb-4" aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    size={13}
                    strokeWidth={1.5}
                    className="rv-star"
                    style={{
                      '--s': s,
                      ...(s < r.rating
                        ? { fill: GOLD, color: GOLD }
                        : { fill: 'none', color: HAIRLINE }),
                    }}
                  />
                ))}
              </div>

              {/* Comment */}
              <p
                className="relative text-[14px] line-clamp-5 mb-5"
                style={{ color: INK, fontFamily: FONT_SERIF, lineHeight: 1.75, fontStyle: 'italic' }}
              >
                {r.comment}
              </p>

              {/* Review image — zoomable thumbnail */}
              {r.images?.[0] && (
                <button
                  type="button"
                  onClick={() => setLightbox({ src: r.images[0], customerName: r.customerName })}
                  className="rv-thumb group mb-6"
                  aria-label="View full review photo"
                >
                  <Image
                    src={r.images[0]}
                    alt="Review photo"
                    fill
                    sizes="64px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <span className="rv-thumb-over">
                    <ZoomIn size={16} color={GOLD} strokeWidth={1.75} />
                  </span>
                </button>
              )}

              {/* Footer: gold rule, name, product */}
              <span className="block h-px w-8 mb-3" style={{ background: GOLD }} aria-hidden="true" />
              <p
                className="text-[11px] font-bold tracking-[1.8px] uppercase"
                style={{ color: BURGUNDY }}
              >
                {r.customerName}
              </p>
              {r.product?.name && (
                <p
                  className="text-[11px] mt-1 font-light line-clamp-1"
                  style={{ color: INK_FAINT }}
                >
                  {r.product.name}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox — gold frame, image-first */}
      {lightbox && (
        <div
          className="rv-lb fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'radial-gradient(circle at 50% 40%, rgba(101,0,24,0.88), rgba(43,23,23,0.94))' }}
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Review photo"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="rv-lb-close absolute top-5 right-5 w-10 h-10 flex items-center justify-center rounded-full"
            style={{ color: PAPER, background: 'rgba(248,243,233,0.12)', border: `1px solid ${GOLD}` }}
            aria-label="Close"
          >
            <X size={20} strokeWidth={1.5} />
          </button>

          <div
            className="rv-lb-card w-full max-w-xl"
            style={{ background: PAPER, border: `1px solid ${GOLD}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full aspect-square" style={{ background: WASH }}>
              <Image
                src={lightbox.src}
                alt={`${lightbox.customerName || 'Customer'} review photo`}
                fill
                className="object-contain"
                sizes="(max-width: 640px) 100vw, 576px"
                priority
              />
              <div className="rv-lb-shine" aria-hidden="true" />
            </div>
            {lightbox.customerName && (
              <div className="px-4 py-3.5 text-center" style={{ borderTop: `1px solid ${GOLD}` }}>
                <p
                  className="text-[11px] font-bold tracking-[1.8px] uppercase"
                  style={{ color: BURGUNDY }}
                >
                  {lightbox.customerName}
                </p>
              </div>
            )}
            <span className="rv-lb-frame" aria-hidden="true" />
          </div>
        </div>
      )}
    </section>
  );
}