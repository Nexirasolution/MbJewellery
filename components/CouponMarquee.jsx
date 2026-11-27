'use client';

import { useEffect, useState } from 'react';
import { Tag, Truck, Gem } from 'lucide-react';

// Luxury Jewellery palette
const BURGUNDY = '#650018'; // primary bar
const GOLD = '#D4AF37'; // icons, borders, coupon code
const IVORY = '#F8F3E9'; // main text
const CHAMPAGNE = '#E8D8B5'; // soft secondary text
const TEXT_FAINT = 'rgba(232, 216, 181, 0.72)';

// Serif to match the jewellery wordmark used elsewhere on the site.
const FONT = "Georgia, 'Times New Roman', serif";

export default function CouponMarquee() {
  const [coupons, setCoupons] = useState([]);
  const [freeShippingAbove, setFreeShippingAbove] = useState(null);

  useEffect(() => {
    fetch('/api/coupons?active=true')
      .then((r) => r.json())
      .then((d) => setCoupons(d.coupons || []))
      .catch(() => {});

    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setFreeShippingAbove(d.settings?.freeShippingAbove ?? null))
      .catch(() => {});
  }, []);

  const freeShippingItem =
    freeShippingAbove != null ? { type: 'freeshipping', minOrderValue: freeShippingAbove } : null;

  const allItems = freeShippingItem ? [...coupons, freeShippingItem] : coupons;
  if (!allItems.length) return null;

  // Duplicated so the loop is seamless (track moves -50%).
  const items = [...allItems, ...allItems];

  return (
    <div
      className="cm-bar relative overflow-hidden py-2.5"
      style={{
        background: `linear-gradient(90deg, ${BURGUNDY} 0%, #7a0a22 50%, ${BURGUNDY} 100%)`,
        borderTop: `1px solid ${GOLD}`,
        borderBottom: `1px solid ${GOLD}`,
      }}
      aria-label="Offers and coupons"
    >
      <style>{`
        .cm-bar { animation: cm-drop .7s cubic-bezier(.2,.7,.2,1) both; }
        .cm-track { animation: cm-scroll 38s linear infinite; }
        .cm-bar:hover .cm-track { animation-play-state: paused; }

        /* Gold light-sweep across the whole bar */
        .cm-bar::after {
          content: ''; position: absolute; top: 0; bottom: 0; width: 22%; left: -30%; z-index: 5; pointer-events: none;
          background: linear-gradient(105deg, transparent, rgba(212,175,55,.28), transparent);
          transform: skewX(-18deg);
          animation: cm-sweep 6s 1s ease-in-out infinite;
        }

        .cm-code {
          position: relative; font-style: italic; padding: 1px 10px; margin: 0 2px;
          color: #2B1717; font-weight: 600; letter-spacing: .12em;
          background: linear-gradient(110deg, ${GOLD} 0%, #f3dc8a 40%, ${GOLD} 60%, #b8941f 100%);
          background-size: 220% 100%;
          animation: cm-shimmer 3.5s ease-in-out infinite;
          clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 50%, calc(100% - 6px) 100%, 6px 100%, 0 50%);
        }

        .cm-gem { display: inline-block; animation: cm-pulse 2.4s ease-in-out infinite; }
        .cm-icon { animation: cm-float 3s ease-in-out infinite; }

        .cm-item { transition: transform .3s ease; }
        .cm-item:hover { transform: translateY(-1px); }

        @keyframes cm-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes cm-sweep { 0%, 60% { left: -30%; } 100% { left: 130%; } }
        @keyframes cm-shimmer { 0%, 100% { background-position: 0% 0; } 50% { background-position: 100% 0; } }
        @keyframes cm-pulse { 0%, 100% { transform: scale(1) rotate(0); opacity: .75; } 50% { transform: scale(1.35) rotate(12deg); opacity: 1; } }
        @keyframes cm-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
        @keyframes cm-drop { from { opacity: 0; transform: translateY(-100%); } to { opacity: 1; transform: none; } }

        @media (prefers-reduced-motion: reduce) {
          .cm-bar, .cm-bar::after, .cm-code, .cm-gem, .cm-icon { animation: none !important; }
          .cm-track { animation-duration: 120s; }
        }
      `}</style>

      {/* Fade edges */}
      <div
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-14 z-10"
        style={{ background: `linear-gradient(to right, ${BURGUNDY}, transparent)` }}
      />
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-14 z-10"
        style={{ background: `linear-gradient(to left, ${BURGUNDY}, transparent)` }}
      />

      <div className="cm-track flex whitespace-nowrap w-max">
        {items.map((c, i) => (
          <span
            key={i}
            className="cm-item inline-flex items-center gap-2 mx-8 text-[12px] tracking-[0.4px]"
            style={{ color: IVORY, fontFamily: FONT }}
          >
            {i > 0 && (
              <span className="cm-gem mr-6" style={{ color: GOLD }} aria-hidden="true">
                <Gem size={11} strokeWidth={1.5} />
              </span>
            )}

            {c.type === 'freeshipping' ? (
              <>
                <Truck size={13} strokeWidth={1.25} className="cm-icon shrink-0" style={{ color: GOLD }} />
                <span style={{ color: CHAMPAGNE }}>Complimentary shipping</span> on orders above ₹{c.minOrderValue}
              </>
            ) : (
              <>
                <Tag size={13} strokeWidth={1.25} className="cm-icon shrink-0" style={{ color: GOLD }} />
                Use <span className="cm-code">{c.code}</span> for{' '}
                <span style={{ color: CHAMPAGNE }}>
                  {c.type === 'percent' ? `${c.value}% off` : `₹${c.value} off`}
                </span>
                {c.minOrderValue > 0 && (
                  <span style={{ color: TEXT_FAINT }}> on orders above ₹{c.minOrderValue}</span>
                )}
              </>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}