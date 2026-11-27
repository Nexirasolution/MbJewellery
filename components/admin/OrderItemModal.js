'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { formatINR } from '@/lib/utils';

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CARD = '#FFFCF5';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const WASH = '#F1E7CE';
const MUTED = '#7A6258';

const css = `
  .om-fade { animation: omFade .3s ease forwards; }
  .om-pop { opacity:0; transform:translateY(18px) scale(.97); animation: omPop .5s cubic-bezier(.2,.7,.2,1) .05s forwards; }
  .om-draw { stroke-dasharray:200; stroke-dashoffset:200; animation: omDraw 1.6s ease-out .3s forwards; }
  .om-glint { animation: omGlint 3.4s ease-in-out infinite; transform-box: fill-box; transform-origin:center; }
  .om-row { opacity:0; transform:translateY(8px); animation: omRow .5s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d,.3s); }
  .om-img::after { content:''; position:absolute; top:0; bottom:0; left:-60%; width:40%; pointer-events:none; background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent); transform:skewX(-20deg); animation: omSheen 1.2s ease-out .7s 1; }
  .om-close { transition: transform .3s ease, color .3s ease; }
  .om-close:hover { transform: rotate(90deg); color:${BURGUNDY}; }
  .om-close:focus-visible { outline:2px solid ${GOLD}; outline-offset:3px; }

  @keyframes omFade { from { opacity:0; } to { opacity:1; } }
  @keyframes omPop { to { opacity:1; transform:none; } }
  @keyframes omDraw { to { stroke-dashoffset:0; } }
  @keyframes omGlint { 0%,100% { opacity:.25; transform:scale(.5) rotate(0); } 50% { opacity:1; transform:scale(1) rotate(45deg); } }
  @keyframes omRow { to { opacity:1; transform:none; } }
  @keyframes omSheen { from { left:-60%; } to { left:140%; } }

  @media (prefers-reduced-motion: reduce) {
    .om-fade, .om-img::after, .om-glint { animation:none; }
    .om-pop, .om-row { animation:none; opacity:1; transform:none; }
    .om-draw { animation:none; stroke-dashoffset:0; }
    .om-close { transition:none; }
  }
`;

function Diamond({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={GOLD} strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path className="om-draw" d="M10 6h28l8 12-22 26L2 18z" />
      <path className="om-draw" d="M2 18h44M17 6l-5 12 12 26 12-26-5-12M17 6l7 12 7-12" />
      <g transform="translate(34 4)">
        <path className="om-glint" d="M5 0C5 3 7 5 10 5C7 5 5 7 5 10C5 7 3 5 0 5C3 5 5 3 5 0Z" fill={GOLD} />
      </g>
    </svg>
  );
}

function Row({ label, children, index, strong = false }) {
  return (
    <div
      className="om-row flex justify-between gap-4 py-2"
      style={{ borderTop: `1px solid ${CHAMPAGNE}`, '--d': `${0.25 + index * 0.04}s` }}
    >
      <span style={{ color: MUTED }}>{label}</span>
      <span
        className={strong ? 'text-xl font-semibold' : 'font-medium'}
        style={{ color: strong ? BURGUNDY : CHOCOLATE, textAlign: 'right', fontFamily: strong ? 'var(--font-display)' : undefined }}
      >
        {children}
      </span>
    </div>
  );
}

function Thumb({ src, alt, label }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <img src={src} alt={alt} className="w-14 h-14 object-cover" style={{ border: `1px solid ${GOLD}`, outline: `1px solid ${CHAMPAGNE}`, outlineOffset: '2px' }} />
      <span className="text-[11px] italic" style={{ color: MUTED, fontFamily: 'var(--font-display)' }}>{label}</span>
    </div>
  );
}

export default function OrderItemModal({ item, image, categoryName, productSku, onClose }) {
  // Hooks run before the early return so they are never skipped
  useEffect(() => {
    if (!item) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [item, onClose]);

  if (!item) return null;

  const hasAddons = Boolean(item.pantOption?.image || item.shawlOption?.image);

  // Build the detail rows once so the entrance stagger follows the visible order
  const rows = [
    categoryName && ['Category', categoryName],
    ['Color', item.color || '—'],
    ['Size', item.size || '—'],
    item.sleeveType && ['Sleeve type', item.sleeveType],
    item.zipType && ['Zip type', item.zipType],
    item.pantOption?.name && ['Pant', <>{item.pantOption.name}{item.pantOption.price > 0 && ` (+${formatINR(item.pantOption.price)})`}</>],
    item.shawlOption?.name && ['Shawl', <>{item.shawlOption.name}{item.shawlOption.price > 0 && ` (+${formatINR(item.shawlOption.price)})`}</>],
    ['Quantity ordered', item.qty],
    ['Price', `${formatINR(item.price)} each`],
    productSku && ['Product SKU', productSku],
    item.sku && ['Size SKU', item.sku],
    item.pantOption?.sku && ['Pant SKU', item.pantOption.sku],
    item.shawlOption?.sku && ['Shawl SKU', item.shawlOption.sku],
  ].filter(Boolean);

  return (
    <div
      className="om-fade fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ background: 'rgba(43,23,23,0.6)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <style>{css}</style>

      <div
        className="om-pop relative max-w-sm w-full max-h-[92vh] overflow-y-auto p-5"
        style={{ background: CARD, border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '5px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <Diamond />
            <h3 className="text-[24px] leading-tight font-medium" style={{ color: CHOCOLATE, fontFamily: 'var(--font-display)' }}>
              {item.name}
            </h3>
          </div>
          <button onClick={onClose} className="om-close shrink-0 p-1" style={{ color: MUTED }} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="om-img relative overflow-hidden mb-3 p-1.5" style={{ background: CHAMPAGNE }}>
          {image ? (
            <img src={image} alt={item.name} className="w-full h-56 object-cover" />
          ) : (
            <div className="w-full h-56 flex items-center justify-center text-sm" style={{ background: WASH, color: MUTED }}>
              No image available
            </div>
          )}
        </div>

        {/* Pant/Shawl thumbnails: only rendered when at least one was selected */}
        {hasAddons && (
          <div className="flex gap-3 mb-4">
            {item.pantOption?.image && <Thumb src={item.pantOption.image} alt={item.pantOption.name} label="Pant" />}
            {item.shawlOption?.image && <Thumb src={item.shawlOption.image} alt={item.shawlOption.name} label="Shawl" />}
          </div>
        )}

        <div className="text-sm">
          {rows.map(([label, value], i) => (
            <Row key={label} label={label} index={i}>{value}</Row>
          ))}
          <Row label="Subtotal" index={rows.length} strong>{formatINR(item.price * item.qty)}</Row>
        </div>
      </div>
    </div>
  );
}