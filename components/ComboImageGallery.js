'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

// Luxury Jewellery palette
const BURGUNDY = '#650018'; // primary
const GOLD = '#D4AF37'; // secondary / accents
const IVORY = '#F8F3E9'; // background
const CHOCOLATE = '#2B1717'; // text
const CHAMPAGNE = '#E8D8B5'; // accent
const IVORY_GLASS = 'rgba(248,243,233,0.92)';

const ZOOM = 1.7;

// `peachLight` and `line` are passed in by the parent (ColorPackSelector).
// Prop names are unchanged so callers don't need to change.
export default function ComboImageGallery({ images, alt, peachLight, line, badge }) {
  const list = images?.length ? images : [];
  const trackRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });
  const [burst, setBurst] = useState(0); // re-triggers sparkle animation on change

  const borderColor = line || CHAMPAGNE;

  const scrollToIdx = useCallback(
    (idx) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(idx, list.length - 1));
      track.scrollTo({ left: clamped * track.clientWidth, behavior: 'smooth' });
      setActiveIdx(clamped);
    },
    [list.length]
  );

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx !== activeIdx) setActiveIdx(idx);
  }

  // Sparkle burst whenever the image changes
  useEffect(() => {
    setBurst((b) => b + 1);
    setZoom((z) => ({ ...z, on: false }));
  }, [activeIdx]);

  // Arrow-key navigation when the gallery is focused
  function handleKey(e) {
    if (e.key === 'ArrowLeft') scrollToIdx(activeIdx - 1);
    if (e.key === 'ArrowRight') scrollToIdx(activeIdx + 1);
  }

  // Jewellery loupe: zoom follows the cursor (mouse devices only)
  function handleMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({
      on: true,
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div className="jg-root w-full" onKeyDown={handleKey} tabIndex={0} aria-label={`${alt} gallery`}>
      <style>{`
        .jg-root { outline: none; animation: jg-rise .8s cubic-bezier(.2,.7,.2,1) both; }
        .jg-root:focus-visible .jg-frame { box-shadow: 0 0 0 2px ${GOLD}; }

        .jg-frame {
          position: relative; overflow: hidden; background: ${IVORY};
          box-shadow: 0 18px 40px -18px rgba(101,0,24,.35);
          transition: box-shadow .4s ease;
        }
        .jg-frame:hover { box-shadow: 0 26px 54px -18px rgba(101,0,24,.5); }

        /* Gold inner frame that draws itself in */
        .jg-inner {
          position: absolute; inset: 10px; pointer-events: none; z-index: 5;
          border: 1px solid ${GOLD}; opacity: .0;
          animation: jg-frame-in 1.2s .2s ease forwards;
        }
        /* Corner ornaments */
        .jg-corner { position: absolute; width: 18px; height: 18px; z-index: 6; pointer-events: none;
          border-color: ${GOLD}; border-style: solid; border-width: 0; opacity: 0;
          animation: jg-frame-in 1s .5s ease forwards; }
        .jg-corner.tl { top: 6px; left: 6px; border-top-width: 2px; border-left-width: 2px; }
        .jg-corner.tr { top: 6px; right: 6px; border-top-width: 2px; border-right-width: 2px; }
        .jg-corner.bl { bottom: 6px; left: 6px; border-bottom-width: 2px; border-left-width: 2px; }
        .jg-corner.br { bottom: 6px; right: 6px; border-bottom-width: 2px; border-right-width: 2px; }

        /* Diamond-glint sweep across the frame */
        .jg-shine { position: absolute; inset: 0; z-index: 4; pointer-events: none; overflow: hidden; }
        .jg-shine::after {
          content: ''; position: absolute; top: -20%; bottom: -20%; width: 40%; left: -60%;
          background: linear-gradient(105deg, transparent 20%, rgba(255,246,214,.55) 50%, transparent 80%);
          transform: skewX(-18deg);
          animation: jg-sweep 5.5s 1s ease-in-out infinite;
        }

        .jg-slide-img { transition: transform .35s ease-out; will-change: transform; }
        .jg-slide.active .jg-slide-img { animation: jg-reveal 1s cubic-bezier(.2,.7,.2,1) both; }

        /* Sparkles */
        .jg-spark { position: absolute; z-index: 7; pointer-events: none; width: 14px; height: 14px; opacity: 0;
          background: ${GOLD};
          clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
          animation: jg-twinkle 1.4s ease-out forwards; }

        /* Controls */
        .jg-arrow { transition: transform .25s ease, background .25s ease, color .25s ease, opacity .25s ease; }
        .jg-arrow:hover { background: ${BURGUNDY} !important; color: ${GOLD} !important; transform: translateY(-50%) scale(1.1); }

        .jg-dot { transition: width .4s cubic-bezier(.2,.7,.2,1), background .3s ease; }

        .jg-counter { font-family: Georgia, 'Times New Roman', serif; letter-spacing: .2em; }

        /* Thumbnails */
        .jg-thumbs { display: flex; gap: 8px; margin-top: 10px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
        .jg-thumbs::-webkit-scrollbar { display: none; }
        .jg-thumb { position: relative; flex: 0 0 auto; width: 56px; height: 56px; overflow: hidden; cursor: pointer;
          border: 1px solid ${CHAMPAGNE}; opacity: .65; background: ${IVORY};
          transition: opacity .3s ease, transform .3s ease, border-color .3s ease, box-shadow .3s ease; }
        .jg-thumb:hover { opacity: 1; transform: translateY(-2px); }
        .jg-thumb.active { opacity: 1; border-color: ${GOLD}; box-shadow: 0 0 0 1px ${GOLD}, 0 6px 14px -6px rgba(101,0,24,.55); }

        /* Progress line under the frame */
        .jg-progress { height: 2px; margin-top: 10px; background: ${CHAMPAGNE}; position: relative; overflow: hidden; }
        .jg-progress > span { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, ${BURGUNDY}, ${GOLD});
          transition: width .6s cubic-bezier(.2,.7,.2,1); }

        @keyframes jg-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        @keyframes jg-frame-in { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: scale(1); } }
        @keyframes jg-sweep { 0%, 55% { left: -60%; } 100% { left: 140%; } }
        @keyframes jg-reveal { from { opacity: 0; transform: scale(1.08); filter: brightness(1.15); } to { opacity: 1; transform: scale(1); filter: none; } }
        @keyframes jg-twinkle { 0% { opacity: 0; transform: scale(0) rotate(0); } 35% { opacity: 1; transform: scale(1.2) rotate(45deg); } 100% { opacity: 0; transform: scale(.2) rotate(90deg); } }

        @media (prefers-reduced-motion: reduce) {
          .jg-root, .jg-inner, .jg-corner, .jg-shine::after, .jg-slide.active .jg-slide-img, .jg-spark { animation: none !important; }
          .jg-inner, .jg-corner { opacity: 1; }
        }
      `}</style>

      <div
        className="jg-frame w-full aspect-[4/5] sm:aspect-square"
        style={{ border: `1px solid ${borderColor}`, borderRadius: '2px' }}
        onPointerMove={handleMove}
        onPointerLeave={() => setZoom((z) => ({ ...z, on: false }))}
      >
        {list.length > 0 ? (
          <>
            <div
              ref={trackRef}
              onScroll={handleScroll}
              className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
              style={{ scrollBehavior: 'smooth' }}
            >
              {list.map((img, i) => (
                <div
                  key={i}
                  className={`jg-slide relative w-full h-full shrink-0 snap-center ${i === activeIdx ? 'active' : ''}`}
                >
                  <div
                    className="jg-slide-img absolute inset-0"
                    style={
                      i === activeIdx && zoom.on
                        ? { transform: `scale(${ZOOM})`, transformOrigin: `${zoom.x}% ${zoom.y}%` }
                        : undefined
                    }
                  >
                    <Image
                      src={img}
                      alt={i === 0 ? alt : `${alt} — image ${i + 1}`}
                      fill
                      sizes="(max-width:640px) 100vw, 50vw"
                      className="object-cover"
                      priority={i === 0}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Decorative layers */}
            <div className="jg-inner" />
            <span className="jg-corner tl" />
            <span className="jg-corner tr" />
            <span className="jg-corner bl" />
            <span className="jg-corner br" />
            <div className="jg-shine" />

            {/* Sparkle burst on every image change */}
            <div key={burst} aria-hidden="true">
              {[
                { top: '14%', left: '18%', d: '0s', s: 1 },
                { top: '26%', left: '78%', d: '.12s', s: 0.7 },
                { top: '62%', left: '12%', d: '.24s', s: 0.8 },
                { top: '74%', left: '70%', d: '.08s', s: 1.1 },
                { top: '40%', left: '48%', d: '.3s', s: 0.6 },
              ].map((p, i) => (
                <span
                  key={i}
                  className="jg-spark"
                  style={{ top: p.top, left: p.left, animationDelay: p.d, width: 14 * p.s, height: 14 * p.s }}
                />
              ))}
            </div>

            {/* Zoom hint */}
            <div
              className="hidden sm:flex absolute top-3 right-3 z-10 items-center gap-1 px-2 py-1 text-[10px] uppercase"
              style={{
                background: IVORY_GLASS,
                color: BURGUNDY,
                letterSpacing: '.18em',
                borderRadius: '2px',
                opacity: zoom.on ? 0 : 1,
                transition: 'opacity .3s ease',
              }}
            >
              <ZoomIn size={12} strokeWidth={2} /> Hover to zoom
            </div>

            {list.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => scrollToIdx(activeIdx - 1)}
                  disabled={activeIdx === 0}
                  aria-label="Previous image"
                  className="jg-arrow hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 items-center justify-center disabled:opacity-0 z-10"
                  style={{ background: IVORY_GLASS, color: BURGUNDY, borderRadius: '50%', border: `1px solid ${GOLD}` }}
                >
                  <ChevronLeft size={16} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToIdx(activeIdx + 1)}
                  disabled={activeIdx === list.length - 1}
                  aria-label="Next image"
                  className="jg-arrow hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 items-center justify-center disabled:opacity-0 z-10"
                  style={{ background: IVORY_GLASS, color: BURGUNDY, borderRadius: '50%', border: `1px solid ${GOLD}` }}
                >
                  <ChevronRight size={16} strokeWidth={2} />
                </button>

                {/* Counter */}
                <div
                  className="jg-counter absolute bottom-3 left-4 z-10 text-xs px-2 py-1"
                  style={{ background: BURGUNDY, color: GOLD, borderRadius: '2px' }}
                >
                  {String(activeIdx + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
                </div>

                {/* Dots */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                  {list.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => scrollToIdx(i)}
                      aria-label={`Go to image ${i + 1}`}
                      className="jg-dot h-1.5 rounded-full"
                      style={{
                        width: activeIdx === i ? '22px' : '6px',
                        background: activeIdx === i ? GOLD : 'rgba(248,243,233,0.85)',
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full" style={{ background: peachLight || CHAMPAGNE }} />
        )}
        {badge}
      </div>

      {list.length > 1 && (
        <>
          <div className="jg-thumbs" role="tablist" aria-label="Choose image">
            {list.map((img, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={activeIdx === i}
                aria-label={`Show image ${i + 1}`}
                onClick={() => scrollToIdx(i)}
                className={`jg-thumb ${activeIdx === i ? 'active' : ''}`}
                style={{ borderRadius: '2px', padding: 0 }}
              >
                <Image src={img} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
          <div className="jg-progress" aria-hidden="true">
            <span style={{ width: `${((activeIdx + 1) / list.length) * 100}%` }} />
          </div>
        </>
      )}
    </div>
  );
}