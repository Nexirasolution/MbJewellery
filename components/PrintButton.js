'use client';

import { Printer } from 'lucide-react';

// Luxury Jewellery palette
const BURGUNDY = '#650018'; // primary
const GOLD = '#D4AF37'; // accents / border

export default function PrintButton({ label = 'Print / Save as PDF' }) {
  return (
    <div className="text-center mt-6 print:hidden">
      <style>{`
        .pb-btn {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 10px;
          padding: 11px 30px; font-size: 12px; font-weight: 500; letter-spacing: .2em; text-transform: uppercase;
          color: ${GOLD}; background: ${BURGUNDY}; border: 1px solid ${GOLD}; border-radius: 9999px; cursor: pointer;
          box-shadow: 0 0 0 3px #F8F3E9, 0 0 0 4px rgba(212,175,55,.55);
          animation: pb-in .7s cubic-bezier(.2,.7,.2,1) both;
          transition: transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s ease, color .35s ease;
        }
        /* Gold fill rises from the bottom on hover */
        .pb-btn::before {
          content: ''; position: absolute; inset: 0; background: ${GOLD}; border-radius: inherit;
          transform: translateY(101%); transition: transform .4s cubic-bezier(.2,.7,.2,1);
        }
        /* Glint sweeping across */
        .pb-btn::after {
          content: ''; position: absolute; top: 0; bottom: 0; width: 30%; left: -50%;
          background: linear-gradient(105deg, transparent, rgba(255,246,214,.5), transparent);
          transform: skewX(-18deg); animation: pb-sweep 4s 1.2s ease-in-out infinite;
        }
        .pb-btn > * { position: relative; z-index: 1; }
        .pb-btn:hover, .pb-btn:focus-visible {
          color: ${BURGUNDY}; transform: translateY(-3px); outline: none;
          box-shadow: 0 0 0 3px #F8F3E9, 0 0 0 4px ${GOLD}, 0 16px 26px -14px rgba(101,0,24,.8);
        }
        .pb-btn:hover::before, .pb-btn:focus-visible::before { transform: translateY(0); }
        .pb-btn:active { transform: translateY(0) scale(.98); }
        .pb-icon { transition: transform .4s cubic-bezier(.2,.7,.2,1); }
        .pb-btn:hover .pb-icon { transform: rotate(-8deg) scale(1.15); }

        @keyframes pb-in { from { opacity: 0; transform: translateY(12px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes pb-sweep { 0%, 55% { left: -50%; } 100% { left: 140%; } }

        @media (prefers-reduced-motion: reduce) {
          .pb-btn, .pb-btn::after { animation: none !important; }
          .pb-btn, .pb-btn::before, .pb-icon { transition: none; }
        }
      `}</style>

      <button type="button" onClick={() => window.print()} className="pb-btn">
        <Printer size={15} strokeWidth={1.5} className="pb-icon" aria-hidden="true" />
        <span>{label}</span>
      </button>
    </div>
  );
}