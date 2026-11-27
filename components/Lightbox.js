'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { X } from 'lucide-react';

// Luxury Jewellery palette
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';

export default function Lightbox({ src, onClose }) {
  // Close on Esc and lock page scroll while open
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <div
      onClick={onClose}
      className="lb-backdrop fixed inset-0 flex items-center justify-center p-6"
      style={{
        background: 'radial-gradient(circle at 50% 40%, rgba(101,0,24,0.88), rgba(43,23,23,0.94))',
        zIndex: 10000,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
    >
      <style>{`
        .lb-backdrop { backdrop-filter: blur(6px); animation: lb-fade .35s ease both; }
        .lb-card { animation: lb-zoom .55s cubic-bezier(.2,.7,.2,1) both; }

        /* Gold frame that draws in around the image */
        .lb-frame { position: absolute; inset: -10px; pointer-events: none; border: 1px solid ${GOLD}; opacity: 0;
          animation: lb-frame .9s .25s ease forwards; }
        .lb-corner { position: absolute; width: 20px; height: 20px; border: 0 solid ${GOLD}; pointer-events: none; opacity: 0;
          animation: lb-frame .8s .45s ease forwards; }
        .lb-corner.tl { top: -16px; left: -16px; border-top-width: 2px; border-left-width: 2px; }
        .lb-corner.tr { top: -16px; right: -16px; border-top-width: 2px; border-right-width: 2px; }
        .lb-corner.bl { bottom: -16px; left: -16px; border-bottom-width: 2px; border-left-width: 2px; }
        .lb-corner.br { bottom: -16px; right: -16px; border-bottom-width: 2px; border-right-width: 2px; }

        /* Glint sweep across the picture */
        .lb-shine { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
        .lb-shine::after { content: ''; position: absolute; top: -20%; bottom: -20%; width: 35%; left: -50%;
          background: linear-gradient(105deg, transparent 20%, rgba(255,246,214,.45) 50%, transparent 80%);
          transform: skewX(-18deg); animation: lb-sweep 1.4s .6s ease-out both; }

        .lb-close { transition: transform .35s cubic-bezier(.2,.7,.2,1), background .3s ease, color .3s ease; }
        .lb-close:hover, .lb-close:focus-visible { background: ${GOLD} !important; color: ${BURGUNDY} !important; transform: rotate(90deg) scale(1.08); outline: none; }

        .lb-spark { position: absolute; width: 12px; height: 12px; background: ${GOLD}; opacity: 0; pointer-events: none;
          clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
          animation: lb-twinkle 1.5s ease-out both; }

        @keyframes lb-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes lb-zoom { from { opacity: 0; transform: scale(.88) translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes lb-frame { from { opacity: 0; transform: scale(1.05); } to { opacity: 1; transform: scale(1); } }
        @keyframes lb-sweep { from { left: -50%; } to { left: 140%; } }
        @keyframes lb-twinkle { 0% { opacity: 0; transform: scale(0) rotate(0); } 40% { opacity: 1; transform: scale(1.2) rotate(45deg); } 100% { opacity: 0; transform: scale(.2) rotate(90deg); } }

        @media (prefers-reduced-motion: reduce) {
          .lb-backdrop, .lb-card, .lb-shine::after, .lb-spark { animation: none !important; }
          .lb-frame, .lb-corner { animation: none !important; opacity: 1; }
        }
      `}</style>

      <div
        className="lb-card relative w-full max-w-md aspect-square"
        style={{ background: IVORY, boxShadow: '0 30px 70px -20px rgba(0,0,0,.65)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="lb-close absolute -top-12 right-0 sm:-top-3 sm:-right-14 w-10 h-10 flex items-center justify-center rounded-full z-10"
          style={{ background: 'rgba(248,243,233,0.12)', color: IVORY, border: `1px solid ${GOLD}` }}
          aria-label="Close"
          autoFocus
        >
          <X size={18} strokeWidth={1.75} />
        </button>

        <Image src={src} alt="Review image" fill className="object-contain" sizes="(max-width:640px) 90vw, 448px" />

        <div className="lb-shine" aria-hidden="true" />
        <span className="lb-frame" aria-hidden="true" />
        <span className="lb-corner tl" aria-hidden="true" />
        <span className="lb-corner tr" aria-hidden="true" />
        <span className="lb-corner bl" aria-hidden="true" />
        <span className="lb-corner br" aria-hidden="true" />

        <span className="lb-spark" style={{ top: '8%', left: '12%', animationDelay: '.5s' }} aria-hidden="true" />
        <span className="lb-spark" style={{ top: '70%', left: '86%', animationDelay: '.7s' }} aria-hidden="true" />
        <span className="lb-spark" style={{ top: '30%', left: '92%', animationDelay: '.9s', width: 8, height: 8 }} aria-hidden="true" />
      </div>
    </div>,
    document.body
  );
}