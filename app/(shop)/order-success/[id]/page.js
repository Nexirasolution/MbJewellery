'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Gem } from 'lucide-react';
import { formatINR } from '@/lib/utils';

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
const MUTED = '#7A6258';

/* ───────────── Animations: one celebratory moment on load ───────────── */
const css = `
  .jw-rise { opacity: 0; transform: translateY(16px); animation: jwRise .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-ring  { stroke-dasharray: 189; stroke-dashoffset: 189; animation: jwDraw 1.1s cubic-bezier(.65,0,.25,1) .1s forwards; }
  .jw-check { stroke-dasharray: 40; stroke-dashoffset: 40; animation: jwDraw .6s ease-out 1s forwards; }
  .jw-seal  { transform: scale(.6); opacity: 0; animation: jwPop .7s cubic-bezier(.2,1.4,.4,1) .9s forwards; }
  .jw-burst { opacity: 0; animation: jwBurst 1.3s ease-out var(--d, 1.1s) forwards; transform-origin: center; }
  .jw-line  { transform: scaleX(0); transform-origin: left; animation: jwLine 1s ease-out var(--d, 1.4s) forwards; }
  .jw-fall  { position: absolute; top: -20px; opacity: 0; animation: jwFall var(--t, 3.6s) ease-in var(--d, 1s) 1 forwards; }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }
  .jw-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .3s ease, background-color .3s ease, color .3s ease; }
  .jw-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 22px -12px rgba(101,0,24,.6); }
  .jw-btn:active { transform: translateY(0); }
  .jw-btn-solid::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; pointer-events: none;
    background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent);
    transform: skewX(-20deg); animation: jwSheen 5s ease-in-out 3s infinite;
  }
  .jw-btn-ghost:hover { background-color: ${BURGUNDY}; color: ${CHAMPAGNE}; }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwDraw    { to { stroke-dashoffset: 0; } }
  @keyframes jwPop     { to { transform: scale(1); opacity: 1; } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { 0%,70% { left: -60%; } 100% { left: 140%; } }
  @keyframes jwBurst   { 0% { opacity: 0; transform: translate(0,0) scale(.3); } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(1); } }
  @keyframes jwFall    { 0% { opacity: 0; transform: translateY(0) rotate(0deg); } 10% { opacity: .95; } 100% { opacity: 0; transform: translateY(105vh) rotate(260deg); } }
  @keyframes jwPulse   { 0%,100% { opacity: .35; transform: scale(.92); } 50% { opacity: 1; transform: scale(1.06); } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-seal, .jw-line { animation: none; opacity: 1; transform: none; }
    .jw-ring, .jw-check { animation: none; stroke-dashoffset: 0; }
    .jw-burst, .jw-fall { display: none; }
    .jw-twinkle, .jw-shimmer-text, .jw-btn-solid::after { animation: none; }
    .jw-btn { transition: none; }
  }
`;

/* Gold diamonds that drift down once as a celebration (fixed values, no randomness) */
const CONFETTI = [
  { l: '6%',  s: 8,  d: '1.0s', t: '3.8s' },
  { l: '15%', s: 12, d: '1.5s', t: '4.2s' },
  { l: '24%', s: 7,  d: '1.2s', t: '3.5s' },
  { l: '33%', s: 10, d: '1.9s', t: '4.4s' },
  { l: '42%', s: 7,  d: '1.1s', t: '3.9s' },
  { l: '51%', s: 12, d: '1.7s', t: '4.1s' },
  { l: '60%', s: 8,  d: '1.3s', t: '3.6s' },
  { l: '69%', s: 11, d: '2.0s', t: '4.3s' },
  { l: '78%', s: 7,  d: '1.4s', t: '3.7s' },
  { l: '86%', s: 10, d: '1.8s', t: '4.0s' },
  { l: '94%', s: 8,  d: '1.6s', t: '4.2s' },
];

/* Sparkles that burst out from the seal */
const BURST = [
  { x: '-70px', y: '-50px', s: 14 },
  { x: '72px',  y: '-56px', s: 18 },
  { x: '-82px', y: '14px',  s: 10 },
  { x: '84px',  y: '20px',  s: 12 },
  { x: '-44px', y: '70px',  s: 12 },
  { x: '48px',  y: '72px',  s: 10 },
];

function Sparkle({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '1.4s' }) {
  return (
    <div className="flex items-center justify-center gap-3 my-6" aria-hidden="true">
      <span className="jw-line h-px w-16 sm:w-24" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, transparent)`, transformOrigin: 'right' }} />
      <span className="w-2 h-2 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px w-16 sm:w-24" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
    </div>
  );
}

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => (d.order ? setOrder(d.order) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [id]);

  if (failed) {
    return (
      <div className={`${sans.className} max-w-xl mx-auto px-4 py-24 text-center`} style={{ background: IVORY, color: MUTED }}>
        <style>{css}</style>
        <Gem size={28} className="mx-auto mb-4" style={{ color: GOLD }} strokeWidth={1.25} />
        <p className={`${serif.className} text-2xl`} style={{ color: CHOCOLATE }}>We couldn&rsquo;t load this order</p>
        <p className="text-sm mt-1 font-light">Please refresh the page. Your order is safe.</p>
        <Link
          href="/"
          className="jw-btn jw-btn-ghost inline-block mt-7 px-6 py-3 text-sm font-medium"
          style={{ border: `1px solid ${BURGUNDY}`, color: BURGUNDY }}
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className={`${sans.className} max-w-xl mx-auto px-4 py-28 text-center text-sm`} style={{ background: IVORY, color: MUTED }}>
        <style>{css}</style>
        <Gem
          size={30}
          className="mx-auto mb-3"
          style={{ color: GOLD, animation: 'jwPulse 1.6s ease-in-out infinite' }}
          strokeWidth={1.25}
        />
        <span className="font-light">Confirming your order…</span>
      </div>
    );
  }

  return (
    <div className={`${sans.className} relative overflow-hidden`} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      {/* One-time gold celebration */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="jw-fall"
            style={{
              left: c.l,
              width: c.s,
              height: c.s,
              background: i % 3 === 0 ? BURGUNDY : GOLD,
              transform: 'rotate(45deg)',
              '--d': c.d,
              '--t': c.t,
            }}
          />
        ))}
      </div>

      <div className="relative max-w-xl mx-auto px-5 py-16 sm:py-24 text-center">
        {/* Seal: ring draws, check draws, sparkles burst */}
        <div className="relative inline-flex items-center justify-center w-28 h-28 mb-6">
          {BURST.map((b, i) => (
            <span
              key={i}
              className="jw-burst absolute"
              style={{ '--x': b.x, '--y': b.y, '--d': `${1.1 + i * 0.06}s` }}
              aria-hidden="true"
            >
              <svg width={b.s} height={b.s} viewBox="0 0 24 24">
                <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={GOLD} />
              </svg>
            </span>
          ))}

          <span
            className="jw-seal absolute inset-3 rounded-full"
            style={{ background: BURGUNDY }}
            aria-hidden="true"
          />
          <svg className="relative" width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
            <circle className="jw-ring" cx="56" cy="56" r="30" fill="none" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" transform="rotate(-90 56 56)" />
            <circle cx="56" cy="56" r="46" fill="none" stroke={GOLD} strokeWidth="1" opacity=".5" />
            <path className="jw-check" d="M44 57 L53 66 L69 47" fill="none" stroke={CHAMPAGNE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h1
          className={`${serif.className} jw-rise text-[34px] sm:text-[46px] leading-[1.05] font-medium`}
          style={{ color: CHOCOLATE, '--d': '1.1s' }}
        >
          Order placed successfully
        </h1>
        <p className={`${serif.className} jw-rise italic text-lg sm:text-xl mt-2`} style={{ color: BURGUNDY, '--d': '1.25s' }}>
          Your jewellery is on its way to being packed
        </p>

        <Ornament />

        {/* Receipt card */}
        <div
          className="jw-rise max-w-xs mx-auto px-6 py-5 text-left"
          style={{ background: '#fff', border: `1px solid ${GOLD}`, outline: `1px solid ${CHAMPAGNE}`, outlineOffset: '4px', '--d': '1.5s' }}
        >
          <div className="flex justify-between items-baseline gap-4 text-sm">
            <span style={{ color: MUTED }}>Order number</span>
            <span className="font-medium" style={{ color: CHOCOLATE }}>{order.orderNumber}</span>
          </div>
          <div className="my-3 h-px" style={{ background: `linear-gradient(90deg, ${CHAMPAGNE}, ${GOLD}, ${CHAMPAGNE})` }} />
          <div className="flex justify-between items-baseline gap-4">
            <span className="text-sm" style={{ color: MUTED }}>Total</span>
            <span className={`${serif.className} jw-shimmer-text text-[28px] font-semibold leading-none`}>
              {formatINR(order.total)}
            </span>
          </div>
        </div>

        <p className="jw-rise text-xs sm:text-[13px] mt-6 font-light" style={{ color: MUTED, '--d': '1.7s' }}>
          We&rsquo;ll send updates to {order.customer?.phone}
        </p>

        <div className="jw-rise flex flex-col sm:flex-row gap-3.5 justify-center mt-9" style={{ '--d': '1.85s' }}>
          <Link
            href={`/invoice/${order._id}`}
            className="jw-btn jw-btn-ghost px-7 py-3 text-sm font-medium"
            style={{ border: `1px solid ${BURGUNDY}`, color: BURGUNDY, background: IVORY }}
          >
            View Invoice
          </Link>
          <Link
            href="/"
            className="jw-btn jw-btn-solid px-7 py-3 text-sm font-medium"
            style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}` }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}