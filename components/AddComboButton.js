'use client';

import { useEffect, useRef, useState } from 'react';
import { useCart } from './CartContext';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Zap, Check } from 'lucide-react';
import { piecesPerUnit } from '@/lib/comboPieces';

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const BURGUNDY_DARK = '#4A0012';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHAMPAGNE = '#E8D8B5';

const css = `
  .acb { position:relative; overflow:hidden; display:flex; flex:1; align-items:center; justify-content:center; gap:8px; padding:12px 8px; font-size:14px; font-weight:500; cursor:pointer; transition: background .3s ease, color .3s ease, transform .25s ease, box-shadow .3s ease; }
  .acb:hover { transform: translateY(-2px); }
  .acb:active { transform: translateY(0) scale(.98); }
  .acb:focus-visible { outline:2px solid ${GOLD}; outline-offset:3px; }

  .acb-outline { color:${BURGUNDY}; background:${IVORY}; border:1px solid ${GOLD}; }
  .acb-outline:hover { background:${BURGUNDY}; color:${CHAMPAGNE}; box-shadow:0 12px 24px -14px rgba(101,0,24,.7); }
  .acb-outline.is-added { background:${GOLD}; color:${BURGUNDY_DARK}; }

  .acb-solid { color:${CHAMPAGNE}; background:${BURGUNDY}; border:1px solid ${GOLD}; }
  .acb-solid:hover { background:${BURGUNDY_DARK}; box-shadow:0 12px 24px -14px rgba(101,0,24,.7); }
  .acb-solid::after { content:''; position:absolute; top:0; bottom:0; left:-60%; width:40%; pointer-events:none; background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent); transform:skewX(-20deg); animation: acbSheen 5s ease-in-out 2s infinite; }

  .acb-pop { animation: acbPop .45s cubic-bezier(.2,.7,.2,1); }
  @keyframes acbPop { 0% { transform: scale(.4) rotate(-20deg); opacity:0; } 100% { transform:none; opacity:1; } }
  @keyframes acbSheen { 0%,70% { left:-60%; } 100% { left:140%; } }

  @media (prefers-reduced-motion: reduce) {
    .acb-solid::after, .acb-pop { animation:none; }
    .acb { transition:none; }
    .acb:hover { transform:none; }
  }
`;

export default function AddComboButton({ combo }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const timer = useRef();

  // Clear the "Added" timer if the component unmounts
  useEffect(() => () => clearTimeout(timer.current), []);

  const item = {
    productId: combo._id,
    variantId: 'combo',
    comboId: combo._id,
    isCombo: true,
    name: combo.name,
    image: combo.images?.[0],
    color: '-',
    size: 'Combo',
    price: combo.comboPrice,
    qty: 1,
    // Pieces in ONE combo (admin-set piecesPerCombo, else products count)
    pieces: piecesPerUnit(combo),
  };

  function handleAddToCart() {
    addItem(item);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  }

  function handleBuyNow() {
    addItem(item);
    router.push('/checkout');
  }

  return (
    <div className="flex gap-2.5">
      <style>{css}</style>

      <button onClick={handleAddToCart} className={`acb acb-outline ${added ? 'is-added' : ''}`} aria-live="polite">
        {added ? (
          <span key="added" className="acb-pop inline-flex items-center gap-2">
            <Check size={16} strokeWidth={2.25} /> Added
          </span>
        ) : (
          <span key="add" className="inline-flex items-center gap-2">
            <ShoppingBag size={16} strokeWidth={1.75} /> Add to cart
          </span>
        )}
      </button>

      <button onClick={handleBuyNow} className="acb acb-solid">
        <Zap size={16} fill="currentColor" strokeWidth={0} />
        Buy now
      </button>
    </div>
  );
}