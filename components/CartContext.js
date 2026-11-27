'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { totalPiecesOf } from '@/lib/comboPieces';

const CartContext = createContext(null);
const STORAGE_KEY = 'mb_cart_v1';

// ── Brand tokens: Royal Burgundy & Luxury Gold ─────────────
const BURGUNDY  = '#650018';
const GOLD      = '#D4AF37';
const GOLD_DARK = '#8F7220';
const CHAMPAGNE = '#E8D8B5';
const IVORY     = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const NEUTRAL   = '#B8A98A';
const ALERT     = '#B0503A'; // out-of-stock / error needs to read as a warning

const toastBase = {
  duration: 2600,
  style: {
    fontFamily: 'var(--font-body), sans-serif',
    fontSize: '13px',
    fontWeight: 500,
    color: CHOCOLATE,
    background: IVORY,
    borderRadius: 0,
    padding: '10px 14px',
    border: `1px solid ${CHAMPAGNE}`,
    borderLeft: `3px solid ${GOLD}`,
    boxShadow: `0 14px 28px -16px rgba(101, 0, 24, 0.45)`,
  },
};

// Small toast icons, drawn as SVG so they match the theme (no emoji).
// The success sparkle pops once when it appears.
function Mark({ kind }) {
  if (kind === 'success') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={GOLD}>
          <animateTransform attributeName="transform" type="scale" values="0.2;1.25;1" keyTimes="0;0.6;1" dur="0.5s" additive="sum" fill="freeze" />
        </path>
      </svg>
    );
  }
  const color = kind === 'error' ? ALERT : kind === 'neutral' ? NEUTRAL : kind === 'info' ? GOLD_DARK : BURGUNDY;
  const glyph = kind === 'info' ? 'i' : kind === 'neutral' ? '–' : '!';
  return (
    <span
      aria-hidden="true"
      style={{
        width: 18, height: 18, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: '50%', border: `1.5px solid ${color}`, color, fontSize: 11, fontWeight: 700, lineHeight: 1,
      }}
    >
      {glyph}
    </span>
  );
}

function brandToast(message, opts = {}) {
  return toast(
    () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <span>{message}</span>
        <span style={{ fontFamily: 'var(--font-display), serif', fontStyle: 'italic', fontSize: 12, color: GOLD_DARK }}>
         MB Jewellery
        </span>
      </div>
    ),
    { ...toastBase, ...opts }
  );
}

const warnStyle = { ...toastBase.style, borderLeftColor: NEUTRAL };

// A cart/order line is unique per product+variant+size, and for color-pack
// combos per pack size + finish breakdown (packKey) so different packs never
// merge into one line.
function sameLine(a, b) {
  return (
    a.productId === b.productId &&
    a.variantId === b.variantId &&
    a.size === b.size &&
    a.comboId === b.comboId &&
    (a.packKey || '') === (b.packKey || '')
  );
}

// Pure helper: merges one item into a list and reports what happened.
// status: 'added' | 'clamped' (added, but limited by stock) | 'blocked' (not added)
function mergeLine(list, item) {
  const idx = list.findIndex((i) => sameLine(i, item));
  const stockLimit = typeof item.stock === 'number' ? item.stock : Infinity;

  if (idx > -1) {
    const currentQty = list[idx].qty;
    if (currentQty >= stockLimit) return { list, status: 'blocked' };

    const desiredQty = currentQty + item.qty;
    const finalQty = Math.min(desiredQty, stockLimit);
    const copy = [...list];
    copy[idx] = {
      ...copy[idx],
      qty: finalQty,
      stock: stockLimit,
      price: item.price ?? copy[idx].price, // take the latest price
      pieces: item.pieces ?? copy[idx].pieces,
    };
    return { list: copy, status: finalQty < desiredQty ? 'clamped' : 'added' };
  }

  if (stockLimit <= 0) return { list, status: 'blocked' };

  const finalQty = Math.min(item.qty, stockLimit);
  return {
    list: [...list, { ...item, qty: finalQty }],
    status: finalQty < item.qty ? 'clamped' : 'added',
  };
}
// ───────────────────────────────────────────────────────────────

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Always holds the latest cart so actions can compute the result and show
  // the right toast synchronously.
  const itemsRef = useRef([]);

  const commit = useCallback((next) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) commit(parsed);
      }
    } catch {}
    setLoaded(true);
  }, [commit]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage full or blocked (e.g. private mode): keep working in memory
    }
  }, [items, loaded]);

  const addItem = useCallback((item) => {
    const { list, status } = mergeLine(itemsRef.current, item);

    if (status === 'blocked') {
      brandToast('Sorry, this item is out of stock', {
        icon: <Mark kind="error" />,
        style: { ...toastBase.style, borderLeftColor: ALERT },
      });
      return;
    }

    commit(list);

    if (status === 'clamped') {
      brandToast('Only limited stock available. Quantity adjusted', { icon: <Mark kind="warn" />, style: warnStyle });
      return;
    }

    brandToast('Added to cart', { icon: <Mark kind="success" /> });
  }, [commit]);

  // Adds several lines at once as a single state update, with one summary toast.
  const addItems = useCallback((newItems) => {
    let next = itemsRef.current;
    let blockedCount = 0;
    let clampedCount = 0;
    let addedCount = 0;

    for (const item of newItems) {
      const { list, status } = mergeLine(next, item);
      next = list;
      if (status === 'blocked') blockedCount++;
      else {
        addedCount++;
        if (status === 'clamped') clampedCount++;
      }
    }

    if (next !== itemsRef.current) commit(next);

    if (addedCount === 0 && blockedCount > 0) {
      brandToast('Sorry, those items are out of stock', {
        icon: <Mark kind="error" />,
        style: { ...toastBase.style, borderLeftColor: ALERT },
      });
      return;
    }

    if (clampedCount > 0 || blockedCount > 0) {
      brandToast('Added to cart. Some quantities were limited by stock', { icon: <Mark kind="warn" />, style: warnStyle });
      return;
    }

    brandToast('Added to cart', { icon: <Mark kind="success" /> });
  }, [commit]);

  const updateQty = useCallback((key, qty) => {
    let hitMax = null;

    const next = itemsRef.current.map((i) => {
      if (cartKey(i) !== key) return i;
      const max = typeof i.stock === 'number' ? i.stock : Infinity;
      if (qty > max) hitMax = max;
      return { ...i, qty: Math.max(1, Math.min(qty, max)) };
    });

    commit(next);

    if (hitMax !== null) {
      brandToast(`Only ${hitMax} left in stock`, { icon: <Mark kind="warn" />, style: warnStyle });
    }
  }, [commit]);

  const removeItem = useCallback((key) => {
    commit(itemsRef.current.filter((i) => cartKey(i) !== key));
    brandToast('Removed from cart', { icon: <Mark kind="neutral" />, style: warnStyle });
  }, [commit]);

  // Removes several lines at once with one toast (used when the server says
  // some lines no longer exist).
  const removeItems = useCallback((keys) => {
    if (!keys?.length) return;
    const set = new Set(keys);
    commit(itemsRef.current.filter((i) => !set.has(cartKey(i))));
    brandToast('Some items are no longer available and were removed', { icon: <Mark kind="warn" />, style: warnStyle });
  }, [commit]);

  // Applies server prices: updates: [{ key, price }]. Shows one toast if anything changed.
  const syncPrices = useCallback((updates) => {
    if (!updates?.length) return;
    const map = new Map(updates.map((u) => [u.key, u.price]));
    let changed = false;

    const next = itemsRef.current.map((i) => {
      const p = map.get(cartKey(i));
      if (p !== undefined && p !== i.price) {
        changed = true;
        return { ...i, price: p };
      }
      return i;
    });

    if (changed) {
      commit(next);
      brandToast('Some prices were updated', { icon: <Mark kind="info" />, style: warnStyle });
    }
  }, [commit]);

  const setItemStock = useCallback((key, stock) => {
    commit(
      itemsRef.current.map((i) => {
        if (cartKey(i) !== key) return i;
        return { ...i, stock, qty: Math.max(1, Math.min(i.qty, stock)) };
      })
    );
  }, [commit]);

  const clearCart = useCallback(() => {
    commit([]);
    brandToast('Cart cleared', {
      icon: <Mark kind="neutral" />,
      style: { ...toastBase.style, borderLeftColor: BURGUNDY },
    });
  }, [commit]);

  const value = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const count = items.reduce((s, i) => s + i.qty, 0);
    const totalPieces = totalPiecesOf(items);

    return {
      items,
      addItem,
      addItems,
      updateQty,
      removeItem,
      removeItems,
      syncPrices,
      setItemStock,
      clearCart,
      subtotal,
      count,
      totalPieces,
    };
  }, [items, addItem, addItems, updateQty, removeItem, removeItems, syncPrices, setItemStock, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function cartKey(i) {
  return [
    i.productId,
    i.variantId,
    i.size,
    i.comboId,
    i.packKey,
  ].filter(Boolean).join('-');
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}