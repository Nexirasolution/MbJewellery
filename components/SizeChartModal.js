'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

// Luxury Jewellery palette
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const PAPER = '#F8F3E9';

export default function SizeChartModal({ images, onClose }) {
  const [index, setIndex] = useState(0);
  const prev = () => setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === images.length - 1 ? 0 : i + 1));

  // Esc closes, arrow keys flip through the charts, page scroll is locked while open
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (images?.length > 1 && e.key === 'ArrowLeft') setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
      if (images?.length > 1 && e.key === 'ArrowRight') setIndex((i) => (i === images.length - 1 ? 0 : i + 1));
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, images?.length]);

  return createPortal(
    <div
      onClick={onClose}
      className="sc-backdrop fixed inset-0 flex items-center justify-center p-6"
      style={{
        background: 'radial-gradient(circle at 50% 40%, rgba(101,0,24,0.88), rgba(43,23,23,0.94))',
        zIndex: 10000,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Size chart"
    >
      <style>{`
        .sc-backdrop { backdrop-filter: blur(6px); animation: sc-fade .35s ease both; }
        .sc-card { position: relative; animation: sc-zoom .55s cubic-bezier(.2,.7,.2,1) both; }

        /* Gold frame and corner brackets that draw in */
        .sc-frame { position: absolute; inset: -9px; pointer-events: none; border: 1px solid ${GOLD}; opacity: 0; animation: sc-frame .9s .25s ease forwards; z-index: 3; }
        .sc-corner { position: absolute; width: 18px; height: 18px; border: 0 solid ${GOLD}; pointer-events: none; opacity: 0; animation: sc-frame .8s .45s ease forwards; z-index: 3; }
        .sc-corner.tl { top: -14px; left: -14px; border-top-width: 2px; border-left-width: 2px; }
        .sc-corner.tr { top: -14px; right: -14px; border-top-width: 2px; border-right-width: 2px; }
        .sc-corner.bl { bottom: -14px; left: -14px; border-bottom-width: 2px; border-left-width: 2px; }
        .sc-corner.br { bottom: -14px; right: -14px; border-bottom-width: 2px; border-right-width: 2px; }

        /* Each chart fades and scales in when you flip to it */
        .sc-slide { position: absolute; inset: 0; animation: sc-swap .5s cubic-bezier(.2,.7,.2,1) both; }

        /* Edge click zones with a round gold arrow that appears on hover */
        .sc-edge { position: absolute; top: 0; bottom: 0; width: 25%; display: flex; align-items: center; z-index: 2; }
        .sc-edge.l { left: 0; justify-content: flex-start; padding-left: 10px; }
        .sc-edge.r { right: 0; justify-content: flex-end; padding-right: 10px; }
        .sc-arrow { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 50%;
          color: ${BURGUNDY}; background: rgba(248,243,233,.94); border: 1px solid ${GOLD}; opacity: .85;
          transition: background .3s ease, color .3s ease, transform .35s cubic-bezier(.2,.7,.2,1), opacity .3s ease; }
        .sc-edge:hover .sc-arrow, .sc-edge:focus-visible .sc-arrow { background: ${BURGUNDY}; color: ${GOLD}; opacity: 1; }
        .sc-edge.l:hover .sc-arrow { transform: translateX(-3px); }
        .sc-edge.r:hover .sc-arrow { transform: translateX(3px); }
        .sc-edge:focus-visible { outline: none; }

        .sc-count { font-family: Georgia, 'Times New Roman', serif; letter-spacing: .2em; }

        .sc-dot { height: 6px; border-radius: 9999px; transition: width .4s cubic-bezier(.2,.7,.2,1), background .3s ease; }

        .sc-close { transition: transform .35s cubic-bezier(.2,.7,.2,1), background .3s ease, color .3s ease; }
        .sc-close:hover, .sc-close:focus-visible { background: ${GOLD} !important; color: ${BURGUNDY} !important; transform: rotate(90deg) scale(1.08); outline: none; }

        @keyframes sc-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes sc-zoom { from { opacity: 0; transform: scale(.9) translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes sc-frame { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: scale(1); } }
        @keyframes sc-swap { from { opacity: 0; transform: scale(.97); } to { opacity: 1; transform: none; } }

        @media (prefers-reduced-motion: reduce) {
          .sc-backdrop, .sc-card, .sc-slide { animation: none !important; }
          .sc-frame, .sc-corner { animation: none !important; opacity: 1; }
        }
      `}</style>

      <div className="sc-card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="sc-close absolute -top-12 right-0 sm:-top-3 sm:-right-14 w-10 h-10 flex items-center justify-center rounded-full z-10"
          style={{ background: 'rgba(248,243,233,0.12)', color: PAPER, border: `1px solid ${GOLD}` }}
          aria-label="Close size chart"
          autoFocus
        >
          <X size={18} strokeWidth={1.75} />
        </button>

        <div
          className="relative w-full aspect-square overflow-hidden"
          style={{ background: PAPER, borderRadius: '2px', border: `1px solid ${GOLD}`, boxShadow: '0 30px 70px -20px rgba(0,0,0,.65)' }}
        >
          {/* key re-mounts the slide so the swap animation replays on each change */}
          <div key={index} className="sc-slide">
            <Image
              src={images[index]}
              alt={`Size chart ${index + 1} of ${images.length}`}
              fill
              className="object-contain"
              sizes="(max-width:640px) 90vw, 448px"
            />
          </div>

          {images.length > 1 && (
            <>
              <button onClick={prev} className="sc-edge l" aria-label="Previous size chart image">
                <span className="sc-arrow">
                  <ChevronLeft size={18} strokeWidth={1.75} />
                </span>
              </button>
              <button onClick={next} className="sc-edge r" aria-label="Next size chart image">
                <span className="sc-arrow">
                  <ChevronRight size={18} strokeWidth={1.75} />
                </span>
              </button>

              <div
                className="sc-count absolute bottom-3 right-3 z-10 text-[11px] px-2 py-1"
                style={{ background: BURGUNDY, color: GOLD, borderRadius: '2px' }}
              >
                {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </div>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10" aria-hidden="true">
                {images.map((_, i) => (
                  <span
                    key={i}
                    className="sc-dot"
                    style={{ width: i === index ? 20 : 6, background: i === index ? GOLD : 'rgba(101,0,24,0.35)' }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <span className="sc-frame" aria-hidden="true" />
        <span className="sc-corner tl" aria-hidden="true" />
        <span className="sc-corner tr" aria-hidden="true" />
        <span className="sc-corner bl" aria-hidden="true" />
        <span className="sc-corner br" aria-hidden="true" />
      </div>
    </div>,
    document.body
  );
}