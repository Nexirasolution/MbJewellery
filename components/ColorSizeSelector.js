'use client';

import { Check } from 'lucide-react';

// Theme: Royal Burgundy & Luxury Gold
const INK = '#2B1717';
const INK_SOFT = '#7A6258';
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const LINE = '#E8D8B5';       // champagne borders
const PAPER = '#F8F3E9';      // ivory
const CARD = '#FFFCF5';
const DISABLED = '#BFAF93';   // text on sold-out options

const css = `
  .cs-chip { display:inline-flex; align-items:center; justify-content:center; gap:8px; font-size:14px; font-weight:500; color:${INK}; background:${CARD}; border:1px solid ${LINE}; cursor:pointer; transition: background .3s ease, color .3s ease, border-color .3s ease, transform .25s ease, box-shadow .3s ease; }
  .cs-chip:hover:not(:disabled):not(.is-active) { border-color:${GOLD}; transform: translateY(-2px); }
  .cs-chip.is-active { color:#E8D8B5; background:${BURGUNDY}; border-color:${GOLD}; box-shadow: 0 8px 18px -12px rgba(101,0,24,.8); }
  .cs-chip:disabled { color:${DISABLED}; text-decoration:line-through; cursor:not-allowed; background:${PAPER}; }
  .cs-chip:active:not(:disabled) { transform: scale(.96); }

  .cs-swatch { position:relative; width:34px; height:34px; border-radius:9999px; cursor:pointer; box-shadow: inset 0 0 0 1px rgba(43,23,23,.28), 0 0 0 1px ${GOLD}; transition: transform .3s cubic-bezier(.2,.7,.2,1), box-shadow .3s ease; }
  .cs-swatch:hover { transform: scale(1.1); }
  .cs-swatch.is-active { transform: scale(1.1); box-shadow: inset 0 0 0 1px rgba(43,23,23,.28), 0 0 0 2px ${PAPER}, 0 0 0 3.5px ${BURGUNDY}; }
  .cs-check { animation: csPop .4s cubic-bezier(.2,.7,.2,1); filter: drop-shadow(0 1px 2px rgba(0,0,0,.5)); }

  .cs-link { background: linear-gradient(${GOLD}, ${GOLD}) left bottom / 100% 1px no-repeat; padding-bottom:2px; transition: background-size .4s ease, color .3s ease; }
  .cs-link:hover { background-size: 0% 1px; color:${BURGUNDY}; }

  .cs-dot { animation: csPulse 2s ease-out infinite; }
  .cs :where(button):focus-visible { outline:2px solid ${GOLD}; outline-offset:2px; }

  @keyframes csPop { from { opacity:0; transform:scale(.5); } to { opacity:1; transform:none; } }
  @keyframes csPulse { 0% { box-shadow:0 0 0 0 rgba(101,0,24,.45); } 100% { box-shadow:0 0 0 7px rgba(101,0,24,0); } }

  @media (prefers-reduced-motion: reduce) {
    .cs-check, .cs-dot { animation:none; }
    .cs-chip, .cs-swatch, .cs-link { transition:none; }
    .cs-chip:hover:not(:disabled), .cs-swatch:hover { transform:none; }
  }
`;

function Label({ children, value }) {
  return (
    <p className="text-sm mb-2.5" style={{ color: INK_SOFT }}>
      {children}
      {value ? (
        <>
          {' '}
          <span className="font-medium" style={{ color: INK }}>{value}</span>
        </>
      ) : null}
    </p>
  );
}

function StockNote({ count }) {
  return (
    <p className="mt-2.5 text-xs font-medium flex items-center gap-2" style={{ color: BURGUNDY }}>
      <span className="cs-dot w-1.5 h-1.5 rounded-full" style={{ background: BURGUNDY }} aria-hidden="true" />
      Only {count} left in stock
    </p>
  );
}

export default function ColorSizeSelector({
  variants,
  activeVariant,
  onColorChange,
  activeSize,
  onSizeChange,
  sizeChartImages,
  onViewSizeChart,
  formatINR,
}) {
  const sizeStock = (size) => activeVariant?.sizes?.find((s) => s.size === size)?.stock ?? 0;

  // Per-size pricing: a size may carry its own price, otherwise the variant price applies.
  const variantPrice = Number(activeVariant?.price) || 0;
  const priceOfSize = (s) => (Number(s?.price) > 0 ? Number(s.price) : variantPrice);
  const showSizePrices = !!activeVariant?.sizes?.some((s) => priceOfSize(s) !== variantPrice);

  const hasColors = variants?.some((v) => v.color && v.color.trim());
  const hasSizeChart = Array.isArray(sizeChartImages) && sizeChartImages.length > 0;

  const attributes = [
    activeVariant?.purity,
    activeVariant?.netWeight > 0 ? `${activeVariant.netWeight} g` : null,
  ].filter(Boolean);

  return (
    <div className="cs space-y-6">
      <style>{css}</style>

      {/* Finish selector */}
      {hasColors && (
        <div>
          <Label value={activeVariant?.color}>Finish</Label>

          <div className="flex gap-3 flex-wrap">
            {variants.map((v) => {
              const isActive = activeVariant?._id === v._id;
              return (
                <button
                  key={v._id}
                  onClick={() => onColorChange(v)}
                  title={v.color}
                  aria-label={v.color}
                  aria-pressed={isActive}
                  className={`cs-swatch flex items-center justify-center ${isActive ? 'is-active' : ''}`}
                  style={{ backgroundColor: v.colorHex || '#ccc' }}
                >
                  {isActive && <Check key={v._id} size={15} strokeWidth={3} color="#fff" className="cs-check" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Purity and net weight: plain labels separated by a small gold diamond */}
      {attributes.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm" style={{ color: INK_SOFT }}>
          {attributes.map((label, i) => (
            <span key={label} className="flex items-center gap-2.5">
              <span style={{ color: INK }}>{label}</span>
              {i < attributes.length - 1 && <span className="w-1.5 h-1.5 rotate-45" style={{ background: GOLD }} aria-hidden="true" />}
            </span>
          ))}
        </div>
      )}

      {/* Size selector */}
      <div>
        <Label>Size</Label>

        <div className="flex gap-2 flex-wrap">
          {activeVariant?.sizes?.map((s) => {
            const outOfStock = s.stock <= 0;
            const active = activeSize === s.size;
            return (
              <button
                key={s.size}
                disabled={outOfStock}
                onClick={() => onSizeChange(s.size)}
                aria-pressed={active}
                className={`cs-chip ${active ? 'is-active' : ''} ${
                  showSizePrices ? 'min-w-[64px] h-[48px] px-3 flex-col !gap-0 leading-tight' : 'min-w-[40px] h-[36px] px-2.5'
                }`}
              >
                {s.size}
                {showSizePrices && (
                  <span className="text-[11px] font-normal" style={{ opacity: 0.75 }}>
                    {formatINR(priceOfSize(s))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeSize && sizeStock(activeSize) <= 5 && sizeStock(activeSize) > 0 && <StockNote count={sizeStock(activeSize)} />}

        {/* Size chart: resolved by the parent as product.sizeChart, falling
            back to category.sizeChart. Opens a swipeable carousel when there's
            more than one image. */}
        {hasSizeChart && (
          <button
            type="button"
            onClick={onViewSizeChart}
            className="cs-link mt-3 text-xs font-medium"
            style={{ color: INK_SOFT }}
          >
            View size guide{sizeChartImages.length > 1 ? ` (${sizeChartImages.length})` : ''}
          </button>
        )}
      </div>
    </div>
  );
}