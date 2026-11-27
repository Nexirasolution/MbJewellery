'use client';

import { useState } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';

// Design tokens — luxury jewellery theme
// Burgundy #650018 · Gold #D4AF37 · Ivory #F8F3E9 · Chocolate #2B1717 · Champagne #E8D8B5
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const INK_FAINT = 'rgba(43, 23, 23, 0.55)';
const HAIRLINE = '#E8D8B5';

const TABS = [
  { key: 'new',  label: 'New Arrivals' },
  { key: 'best', label: 'Bestsellers' },
  { key: 'top',  label: 'Top Sellers' },
];

// New Arrivals is a teaser, not the full catalog — cap it at 6 so it reads
// as a curated pick rather than a dumping ground of everything new.
const NEW_ARRIVALS_LIMIT = 6;

const CSS = `
  .pt-section { animation: pt-rise .9s cubic-bezier(.2,.7,.2,1) both; }

  /* Heading ornament */
  .pt-orn { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 10px; }
  .pt-rule { height: 1px; width: 70px; background: linear-gradient(90deg, transparent, ${GOLD}); transform-origin: right; animation: pt-draw 1.2s .2s ease both; }
  .pt-rule.r { background: linear-gradient(270deg, transparent, ${GOLD}); transform-origin: left; }
  .pt-gem { width: 9px; height: 9px; background: ${GOLD}; transform: rotate(45deg); animation: pt-gem 3s ease-in-out infinite; }
  .pt-eyebrow { font-family: Georgia, serif; font-size: 11px; letter-spacing: .34em; text-transform: uppercase; color: ${GOLD}; margin-bottom: 6px; }
  .pt-title {
    background: linear-gradient(110deg, ${BURGUNDY} 0%, ${BURGUNDY} 40%, ${GOLD} 50%, ${BURGUNDY} 60%, ${BURGUNDY} 100%);
    background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: pt-shine 6s ease-in-out infinite;
  }

  /* Tabs: gold underline draws from the left, label turns burgundy */
  .pt-tab { position: relative; flex-shrink: 0; padding-bottom: 12px; font-size: 12px; letter-spacing: 1.8px; text-transform: uppercase;
    color: ${INK_FAINT}; transition: color .35s ease; }
  .pt-tab::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: ${GOLD};
    transform: scaleX(0); transform-origin: left; transition: transform .5s cubic-bezier(.2,.7,.2,1); }
  .pt-tab::before { content: ''; position: absolute; left: 50%; bottom: -5px; width: 7px; height: 7px; background: ${GOLD};
    transform: translateX(-50%) rotate(45deg) scale(0); transition: transform .45s cubic-bezier(.2,1.6,.4,1) .1s; }
  .pt-tab:hover { color: ${BURGUNDY}; }
  .pt-tab.on { color: ${BURGUNDY}; font-weight: 600; }
  .pt-tab.on::after { transform: scaleX(1); }
  .pt-tab.on::before { transform: translateX(-50%) rotate(45deg) scale(1); }
  .pt-tab:focus-visible { outline: 2px solid ${GOLD}; outline-offset: 4px; }

  /* Cards cascade in each time the tab changes */
  .pt-item { opacity: 0; animation: pt-up .7s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: calc(var(--i, 0) * 70ms); }

  /* CTA button */
  .pt-cta { position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 12px; padding: 14px 40px;
    font-size: 12px; letter-spacing: .26em; text-transform: uppercase; color: ${GOLD}; background: ${BURGUNDY};
    border: 1px solid ${GOLD}; border-radius: 9999px; box-shadow: 0 0 0 4px ${'#F8F3E9'}, 0 0 0 5px rgba(212,175,55,.55);
    transition: transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s ease, color .35s ease; }
  .pt-cta::before { content: ''; position: absolute; inset: 0; background: ${GOLD}; border-radius: inherit; transform: translateY(101%);
    transition: transform .4s cubic-bezier(.2,.7,.2,1); }
  .pt-cta::after { content: ''; position: absolute; top: 0; bottom: 0; width: 30%; left: -50%;
    background: linear-gradient(105deg, transparent, rgba(255,246,214,.5), transparent); transform: skewX(-18deg);
    animation: pt-sweep 4.5s 1.5s ease-in-out infinite; }
  .pt-cta > * { position: relative; z-index: 1; }
  .pt-cta:hover, .pt-cta:focus-visible { color: ${BURGUNDY}; transform: translateY(-3px); outline: none;
    box-shadow: 0 0 0 4px #F8F3E9, 0 0 0 5px ${GOLD}, 0 18px 28px -16px rgba(101,0,24,.8); }
  .pt-cta:hover::before, .pt-cta:focus-visible::before { transform: translateY(0); }
  .pt-arrow { display: inline-block; transition: transform .4s cubic-bezier(.2,.7,.2,1); }
  .pt-cta:hover .pt-arrow { transform: translateX(6px); }

  @keyframes pt-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
  @keyframes pt-draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes pt-gem { 0%, 100% { transform: rotate(45deg) scale(1); box-shadow: 0 0 0 0 rgba(212,175,55,.6); } 50% { transform: rotate(45deg) scale(1.3); box-shadow: 0 0 12px 3px rgba(212,175,55,.5); } }
  @keyframes pt-shine { 0%, 45% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
  @keyframes pt-up { from { opacity: 0; transform: translateY(22px) scale(.98); } to { opacity: 1; transform: none; } }
  @keyframes pt-sweep { 0%, 55% { left: -50%; } 100% { left: 140%; } }

  @media (prefers-reduced-motion: reduce) {
    .pt-section, .pt-rule, .pt-gem, .pt-title, .pt-item, .pt-cta::after { animation: none !important; }
    .pt-item { opacity: 1; }
    .pt-title { color: ${BURGUNDY}; background: none; }
    .pt-tab::after, .pt-tab::before, .pt-cta, .pt-cta::before, .pt-arrow { transition: none; }
  }
`;

export default function ProductTabs({ activeSellers, bestSellers, topSellers }) {
  const [active, setActive] = useState('new');

  const map = { new: activeSellers, best: bestSellers, top: topSellers };
  const rawProducts = map[active] || [];
  const products = active === 'new' ? rawProducts.slice(0, NEW_ARRIVALS_LIMIT) : rawProducts;

  return (
    <section className="pt-section max-w-7xl mx-auto px-4 py-14">
      <style>{CSS}</style>

      {/* Section heading */}
      <div className="text-center mb-8">
        <div className="pt-orn" aria-hidden="true">
          <span className="pt-rule" />
          <span className="pt-gem" />
          <span className="pt-rule r" />
        </div>
        <p className="pt-eyebrow">Handpicked for you</p>
        <h2
          className="text-2xl sm:text-4xl tracking-tight mb-7"
          style={{ fontFamily: 'Georgia, serif', fontWeight: 400 }}
        >
          <span className="pt-title">Featured Collection</span>
        </h2>

        {/* Tab buttons — gold underline slides in under the active tab */}
        <div
          role="tablist"
          aria-label="Collections"
          className="flex items-center justify-center gap-6 sm:gap-10"
          style={{ borderBottom: `1px solid ${HAIRLINE}` }}
        >
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={active === t.key}
              onClick={() => setActive(t.key)}
              className={`pt-tab ${active === t.key ? 'on' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product grid — keyed on the tab so the cascade replays on every switch */}
      <div key={active} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mt-8">
        {products.map((p, i) => (
          <div key={p._id} className="pt-item" style={{ '--i': i }}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>

      <div className="mt-14 flex justify-center">
        <Link href="/products" className="pt-cta">
          <span>Shop Now</span>
          <span className="pt-arrow" aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}