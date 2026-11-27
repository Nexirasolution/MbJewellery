'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart, cartKey } from '@/components/CartContext';
import { useCartQuote } from '@/lib/useCartQuote';
import { formatINR } from '@/lib/utils';
import { Trash2, ShoppingBag } from 'lucide-react';

// Luxury theme: Royal Burgundy / Luxury Gold / Ivory / Dark Chocolate / Champagne
const BURGUNDY = '#650018';
const BURGUNDY_DARK = '#4A0012';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const INK = '#2B1717';
const INK_SOFT = '#7A6763';
const CHAMPAGNE = '#E8D8B5';
const WASH = '#F1E8D3';
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

const REMOVE_MS = 350;

// All animations are plain CSS (no extra packages) and switch off for people
// who have "reduce motion" enabled in their device settings.
const ANIMATIONS = `
@keyframes mbc-fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes mbc-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes mbc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes mbc-pop { 0% { transform: scale(1); } 40% { transform: scale(1.14); color: ${GOLD}; } 100% { transform: scale(1); } }
@keyframes mbc-remove {
  from { opacity: 1; transform: none; max-height: 220px; }
  to { opacity: 0; transform: translateX(28px); max-height: 0; padding-top: 0; padding-bottom: 0; }
}
@keyframes mbc-line-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes mbc-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes mbc-shine { from { transform: translateX(-120%) skewX(-20deg); } to { transform: translateX(260%) skewX(-20deg); } }

.mbc-fade-up { animation: mbc-fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
.mbc-fade-in { animation: mbc-fade-in 0.5s ease both; }
.mbc-float { animation: mbc-float 3.2s ease-in-out infinite; }
.mbc-pop { animation: mbc-pop 0.4s ease; display: inline-block; }
.mbc-removing { animation: mbc-remove ${REMOVE_MS}ms ease forwards; overflow: hidden; pointer-events: none; }
.mbc-title-line { transform-origin: left; animation: mbc-line-grow 0.8s 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.mbc-pulse { animation: mbc-pulse 1.2s ease-in-out infinite; }

.mbc-img { transition: transform 0.5s ease; }
.mbc-row:hover .mbc-img { transform: scale(1.06); }

.mbc-press { transition: transform 0.15s ease, background-color 0.2s ease; }
.mbc-press:hover { background-color: ${CHAMPAGNE}; }
.mbc-press:active { transform: scale(0.88); }

.mbc-trash { transition: transform 0.2s ease, color 0.2s ease; }
.mbc-trash:hover { color: #B00020; transform: rotate(-10deg) scale(1.15); }

.mbc-cta {
  position: relative;
  overflow: hidden;
  transition: transform 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
}
.mbc-cta:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(101, 0, 24, 0.28); background-color: ${BURGUNDY_DARK}; }
.mbc-cta:active { transform: translateY(0) scale(0.99); }
.mbc-cta::after {
  content: '';
  position: absolute;
  top: 0; bottom: 0; left: 0;
  width: 35%;
  background: linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.4), transparent);
  transform: translateX(-120%) skewX(-20deg);
}
.mbc-cta:hover::after { animation: mbc-shine 0.9s ease; }

@media (prefers-reduced-motion: reduce) {
  .mbc-fade-up, .mbc-fade-in, .mbc-float, .mbc-pop, .mbc-title-line, .mbc-pulse,
  .mbc-img, .mbc-press, .mbc-trash, .mbc-cta, .mbc-cta::after { animation: none !important; transition: none !important; }
  .mbc-removing { animation: none !important; opacity: 0; max-height: 0; }
}
`;

export default function CartPage() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  // Checks the cart against the server and fixes stale prices / removed products.
  const { loading: syncing } = useCartQuote();
  // Key of the row currently sliding out before it is actually removed
  const [removingKey, setRemovingKey] = useState(null);

  function handleRemove(key) {
    setRemovingKey(key);
    setTimeout(() => {
      removeItem(key);
      setRemovingKey(null);
    }, REMOVE_MS);
  }

  if (items.length === 0) {
    return (
      <div style={{ background: IVORY }}>
        <style>{ANIMATIONS}</style>
        <div className="max-w-md mx-auto px-5 py-24 text-center">
          <div className="mbc-float inline-block mb-4">
            <ShoppingBag size={32} strokeWidth={1.4} style={{ color: BURGUNDY, opacity: 0.6 }} />
          </div>
          <p className="mbc-fade-up text-[17px] mb-1" style={{ color: BURGUNDY, fontFamily: FONT_SERIF, animationDelay: '0.1s' }}>
            Your cart is empty
          </p>
          <p className="mbc-fade-up text-sm mb-7" style={{ color: INK_SOFT, animationDelay: '0.2s' }}>
            Add something beautiful from our collection.
          </p>
          <Link
            href="/"
            className="mbc-cta mbc-fade-up inline-block px-7 py-3 text-sm font-medium"
            style={{ background: BURGUNDY, color: GOLD, borderRadius: '3px', borderBottom: `2px solid ${GOLD}`, animationDelay: '0.3s' }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: IVORY }}>
      <style>{ANIMATIONS}</style>

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <h1 className="mbc-fade-up text-[26px] sm:text-[32px]" style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}>
          Your Cart
        </h1>
        <div className="mbc-title-line h-[2px] w-14 mt-3 mb-8" style={{ background: GOLD }} />

        <div>
          {items.map((item, idx) => {
            const key = cartKey(item);
            const details = [
              item.color && `Color: ${item.color}`,
              !item.packDetails && item.size && `Size: ${item.size}`,
            ].filter(Boolean).join(' · ');

            return (
              <div
                key={key}
                className={`mbc-row flex gap-4 py-5 ${removingKey === key ? 'mbc-removing' : 'mbc-fade-up'}`}
                style={{
                  borderTop: idx === 0 ? `1px solid ${CHAMPAGNE}` : 'none',
                  borderBottom: `1px solid ${CHAMPAGNE}`,
                  animationDelay: removingKey === key ? '0s' : `${0.1 + idx * 0.08}s`,
                }}
              >
                {/* Product image */}
                <div
                  className="relative shrink-0 w-16 h-20 sm:w-20 sm:h-24 overflow-hidden"
                  style={{ background: WASH, borderRadius: '3px', border: `1px solid ${CHAMPAGNE}` }}
                >
                  <Image src={item.image || '/placeholder.png'} alt={item.name} fill className="mbc-img object-cover" />
                </div>

                {/* Product info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm line-clamp-1" style={{ color: INK }}>{item.name}</p>
                  {details && (
                    <p className="text-xs mt-1" style={{ color: INK_SOFT }}>{details}</p>
                  )}
                  {item.isCombo && item.pieces > 1 && (
                    <p className="text-xs mt-0.5" style={{ color: INK_SOFT }}>
                      {item.pieces} pieces{item.qty > 1 ? ` each · ${item.qty * item.pieces} total` : ''}
                    </p>
                  )}
                  <p className="text-sm mt-1.5" style={{ color: BURGUNDY }}>{formatINR(item.price)}</p>

                  {/* Qty controls + remove */}
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center overflow-hidden" style={{ border: `1px solid ${CHAMPAGNE}`, borderRadius: '3px' }}>
                      <button
                        onClick={() => updateQty(key, item.qty - 1)}
                        className="mbc-press px-2.5 py-1 text-sm"
                        style={{ color: INK }}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span
                        key={`q-${key}-${item.qty}`}
                        className="mbc-pop px-3 py-1 text-sm"
                        style={{ color: INK, borderLeft: `1px solid ${CHAMPAGNE}`, borderRight: `1px solid ${CHAMPAGNE}` }}
                      >
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateQty(key, item.qty + 1)}
                        className="mbc-press px-2.5 py-1 text-sm"
                        style={{ color: INK }}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemove(key)}
                      className="mbc-trash"
                      style={{ color: INK_SOFT }}
                      aria-label="Remove item"
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Line total (pops when it changes) */}
                <p className="text-sm shrink-0 self-start pt-0.5" style={{ color: INK }}>
                  <span key={`t-${key}-${item.qty}-${item.price}`} className="mbc-pop">
                    {formatINR(item.price * item.qty)}
                  </span>
                </p>
              </div>
            );
          })}
        </div>

        {/* Subtotal */}
        <div className="mbc-fade-in flex items-center justify-between pt-6 mt-2">
          <span className={`text-sm ${syncing ? 'mbc-pulse' : ''}`} style={{ color: INK_SOFT }}>
            Subtotal{syncing ? ' · checking prices…' : ''}
          </span>
          <span key={`s-${subtotal}`} className="mbc-pop text-xl" style={{ color: BURGUNDY, fontFamily: FONT_SERIF }}>
            {formatINR(subtotal)}
          </span>
        </div>

        {/* Checkout CTA */}
        <Link
          href="/checkout"
          className="mbc-cta mbc-fade-up block w-full text-center mt-6 py-3.5 text-sm font-medium tracking-[1px]"
          style={{ background: BURGUNDY, color: GOLD, borderRadius: '3px', borderBottom: `2px solid ${GOLD}`, animationDelay: '0.3s' }}
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}