'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'mb_wishlist_v1';

// Luxury Jewellery palette
// Burgundy #650018 · Gold #D4AF37 · Ivory #F8F3E9 · Chocolate #2B1717 · Champagne #E8D8B5
// Ivory card, serif text, gold edge with a burgundy accent; the burgundy/gold icon matches the theme.
const toastStyle = {
  fontSize: '13px',
  fontWeight: 500,
  letterSpacing: '0.04em',
  fontFamily: "Georgia, 'Times New Roman', serif",
  color: '#2B1717',
  background: '#F8F3E9',
  borderRadius: '2px',
  padding: '12px 18px',
  border: '1px solid #D4AF37',
  borderLeft: '4px solid #650018',
  boxShadow: '0 16px 32px -14px rgba(101,0,24,0.45), 0 0 0 3px rgba(248,243,233,0.9)',
};

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setWishlist(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
  }, [wishlist, loaded]);

  const addToWishlist = useCallback((productId) => {
    setWishlist((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
    toast.success('Added to wishlist', {
      style: toastStyle,
      iconTheme: { primary: '#650018', secondary: '#D4AF37' },
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setWishlist((prev) => prev.filter((id) => id !== productId));
    toast('Removed from wishlist', {
      icon: '💔',
      style: { ...toastStyle, borderLeft: '4px solid #E8D8B5' },
    });
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback((productId) => wishlist.includes(productId), [wishlist]);

  return (
    <WishlistContext.Provider
      value={{ wishlist, addToWishlist, removeFromWishlist, toggleWishlist, isWishlisted }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}