'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';

const INTERVAL = 4500;
const SWIPE_MIN = 40; // px

const css = `
  /* Slow zoom on the active slide, like a camera easing in on a display case */
  .bc-zoom { animation: bcZoom 7s ease-out forwards; }
  .bc-fill { transform-origin:left; animation: bcFill var(--dur) linear forwards; }
  .bc-arrow { transition: background .3s ease, color .3s ease, transform .3s ease; }
  .bc-arrow:hover { background:${BURGUNDY}; color:${IVORY}; transform: translateY(-50%) scale(1.08); }
  .bc-arrow:focus-visible, .bc-dot:focus-visible { outline:2px solid ${GOLD}; outline-offset:3px; }

  @keyframes bcZoom { from { transform: scale(1); } to { transform: scale(1.06); } }
  @keyframes bcFill { from { transform: scaleX(0); } to { transform: scaleX(1); } }

  @media (prefers-reduced-motion: reduce) {
    .bc-zoom, .bc-fill { animation:none; }
    .bc-fill { transform:scaleX(1); }
    .bc-arrow { transition:none; }
  }
`;

export default function BannerCarousel({ banners }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  // Slides whose images have been (or are about to be) shown. Images for the
  // rest are not requested at all, so the browser only downloads what it needs.
  const [seen, setSeen] = useState(() => new Set([0]));
  const touchX = useRef(null);

  const count = banners?.length || 0;

  useEffect(() => {
    setReduceMotion(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  }, []);

  // One timeout per slide, so the gold progress bar and the slide change stay in sync.
  // Autoplay stops while hovered/focused, and entirely for reduced motion.
  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearTimeout(t);
  }, [count, index, paused, reduceMotion]);

  useEffect(() => {
    if (!count) return;
    setSeen((prev) => {
      const next = new Set(prev);
      next.add(index);
      next.add((index + 1) % count); // preload the upcoming slide
      return next;
    });
  }, [index, count]);

  if (!count) return null;

  const go = (n) => setIndex((n + count) % count);

  function onTouchStart(e) { touchX.current = e.touches[0].clientX; }
  function onTouchEnd(e) {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > SWIPE_MIN) go(index + (dx < 0 ? 1 : -1));
  }
  function onKeyDown(e) {
    if (e.key === 'ArrowLeft') go(index - 1);
    if (e.key === 'ArrowRight') go(index + 1);
  }

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ background: IVORY, borderBottom: `2px solid ${GOLD}` }}
      aria-roledescription="carousel"
      aria-label="Featured banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <style>{css}</style>

      {/*
        MOBILE: the image is shown at full width with its natural height, so the
        WHOLE image is visible (nothing cropped, no gaps). All slides sit in the
        same grid cell, so the box is as tall as the image.
        DESKTOP (sm and up): fixed aspect-ratio box, image fills it (object-cover).
      */}
      <div className="relative w-full grid sm:block sm:aspect-[16/7] lg:aspect-[2.4/1]">

        {banners.map((b, i) => {
          const isActive = i === index;
          const isFirst = i === 0;
          const shouldLoad = isActive || seen.has(i);

          return (
            <Link
              key={b._id}
              href={b.link || '#'}
              className={`col-start-1 row-start-1 block w-full overflow-hidden sm:absolute sm:inset-0 transition-opacity duration-1000 ${
                isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              } ${!b.link ? 'pointer-events-none' : ''}`}
              tabIndex={isActive ? 0 : -1}
              aria-hidden={!isActive}
            >
              {shouldLoad && (
                <img
                  src={b.image}
                  alt={b.title || 'Banner'}
                  // First slide is the LCP element: load it first. Others are lazy.
                  loading={isFirst ? 'eager' : 'lazy'}
                  fetchPriority={isFirst ? 'high' : 'auto'}
                  decoding={isFirst ? 'sync' : 'async'}
                  className={`block w-full h-auto sm:absolute sm:inset-0 sm:h-full object-cover object-center ${isActive ? 'bc-zoom' : ''}`}
                />
              )}
            </Link>
          );
        })}

        {/* Thin gold inset frame, like the glass of a jewellery case (desktop) */}
        <div
          className="hidden sm:block absolute inset-3 pointer-events-none z-[5]"
          style={{ border: `1px solid ${GOLD}`, opacity: 0.75 }}
          aria-hidden="true"
        />

        {count > 1 && (
          <>
            {/* Arrows */}
            <button
              onClick={() => go(index - 1)}
              className="bc-arrow absolute left-2 sm:left-7 top-1/2 -translate-y-1/2 p-1.5 sm:p-2.5 z-10"
              style={{ background: IVORY, color: BURGUNDY, border: `1px solid ${GOLD}` }}
              aria-label="Previous"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>
            <button
              onClick={() => go(index + 1)}
              className="bc-arrow absolute right-2 sm:right-7 top-1/2 -translate-y-1/2 p-1.5 sm:p-2.5 z-10"
              style={{ background: IVORY, color: BURGUNDY, border: `1px solid ${GOLD}` }}
              aria-label="Next"
            >
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>

            {/* Indicators: the active one fills with gold as the timer runs */}
            <div className="absolute bottom-3 sm:bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
              {banners.map((_, i) => {
                const active = i === index;
                return (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    className="bc-dot relative overflow-hidden transition-all duration-500"
                    style={{
                      height: '3px',
                      width: active ? '38px' : '12px',
                      background: active ? 'rgba(248,243,233,0.5)' : 'rgba(248,243,233,0.85)',
                      boxShadow: '0 0 0 1px rgba(101,0,24,0.35)',
                    }}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={active ? 'true' : undefined}
                  >
                    {active && (
                      <span
                        key={`${index}-${reduceMotion}`}
                        className="bc-fill absolute inset-0"
                        style={{ background: GOLD, '--dur': `${INTERVAL}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}