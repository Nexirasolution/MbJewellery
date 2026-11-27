'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search, ShoppingBag, Menu, X, ChevronDown, ClipboardList, Heart, Info } from 'lucide-react';
import { useCart } from './CartContext';
import { useWishlist } from './WhishlistContext';
import CouponMarquee from './CouponMarquee';

const STORE_NAME = 'Shea Fashions';

// Luxury Jewellery palette
// Keep these tokens in sync with CouponMarquee, Footer and FooterLinks.
const BURGUNDY = '#650018'; // primary: buttons, hover text, badges
const GOLD = '#D4AF37'; // secondary: borders, icons, accents
const PAPER = '#F8F3E9'; // ivory background
const INK = '#2B1717'; // dark chocolate text
const INK_FAINT = 'rgba(43, 23, 23, 0.6)'; // secondary text
const HAIRLINE = '#E8D8B5'; // champagne borders
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

const SHOP_GROUPS = [
  { key: 'bestseller', label: 'Best Sellers', qs: 'flag=bestseller' },
  { key: 'topseller', label: 'Top Sellers', qs: 'flag=topseller' },
  { key: 'newarrival', label: 'New Arrivals', qs: 'flag=newarrival' },
];

// All Navbar styles and animations live here so nothing needs adding to Tailwind config.
const NAV_CSS = `
  /* ── Header ── */
  .nv-header { position: sticky; top: 0; z-index: 50; background: rgba(248,243,233,.94); backdrop-filter: blur(10px);
    border-bottom: 1px solid ${HAIRLINE}; animation: nv-drop .8s cubic-bezier(.2,.7,.2,1) both; }
  .nv-header::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 1px;
    background: linear-gradient(90deg, transparent, ${GOLD}, transparent); opacity: .9; }

  /* ── Desktop links: gold underline slides in ── */
  .nv-link { position: relative; display: inline-block; padding: 6px 0; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase;
    color: ${INK}; transition: color .3s ease; }
  .nv-link::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: ${GOLD};
    transform: scaleX(0); transform-origin: left; transition: transform .45s cubic-bezier(.2,.7,.2,1); }
  .nv-link:hover, .nv-link.on, .nv-link:focus-visible { color: ${BURGUNDY}; outline: none; }
  .nv-link:hover::after, .nv-link.on::after, .nv-link:focus-visible::after { transform: scaleX(1); }

  /* ── Round icon buttons ── */
  .nv-icon { position: relative; display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%;
    color: ${INK}; border: 1px solid ${GOLD}; background: transparent; overflow: visible;
    transition: color .35s ease, background .35s ease, transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s ease; }
  .nv-icon:hover, .nv-icon:focus-visible { background: ${BURGUNDY}; color: ${GOLD}; transform: translateY(-2px);
    box-shadow: 0 8px 16px -8px rgba(101,0,24,.6); outline: none; }

  .nv-badge { position: absolute; top: -5px; right: -5px; min-width: 17px; height: 17px; padding: 0 3px; border-radius: 9999px;
    display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700;
    background: ${GOLD}; color: ${BURGUNDY}; box-shadow: 0 0 0 2px ${PAPER}; animation: nv-pop .5s cubic-bezier(.2,1.6,.4,1) both; }
  .nv-badge::after { content: ''; position: absolute; inset: 0; border-radius: inherit; animation: nv-ring 2.4s ease-out infinite; }

  /* ── Logo ── */
  .nv-logo { transition: transform .5s cubic-bezier(.2,.7,.2,1), filter .5s ease; }
  .nv-logo:hover { transform: scale(1.05); filter: drop-shadow(0 4px 10px rgba(212,175,55,.5)); }

  /* ── Shop mega menu ── */
  .nv-mega { position: absolute; left: 0; top: 100%; padding-top: 20px; width: 620px; animation: nv-open .35s cubic-bezier(.2,.7,.2,1) both; transform-origin: top left; }
  .nv-mega-card { position: relative; background: ${PAPER}; border: 1px solid ${HAIRLINE}; border-top: 2px solid ${GOLD};
    box-shadow: 0 30px 60px -24px rgba(101,0,24,.45); }
  .nv-mega-card::before { content: ''; position: absolute; top: -7px; left: 22px; width: 12px; height: 12px; background: ${GOLD}; transform: rotate(45deg); }
  .nv-mega-head { color: ${BURGUNDY}; border-bottom: 1px solid ${HAIRLINE}; position: relative; }
  .nv-mega-head::after { content: ''; position: absolute; left: 0; bottom: -1px; height: 1px; width: 32px; background: ${GOLD}; }
  .nv-cat, .nv-sub { display: block; transition: color .25s ease, transform .3s cubic-bezier(.2,.7,.2,1); }
  .nv-cat:hover, .nv-sub:hover { color: ${BURGUNDY}; transform: translateX(5px); }
  .nv-col { opacity: 0; animation: nv-up .5s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: calc(var(--i, 0) * 80ms + 80ms); }

  /* ── Search bar ── */
  .nv-search { animation: nv-slide .35s cubic-bezier(.2,.7,.2,1) both; }
  .nv-search-input::placeholder { color: ${INK_FAINT}; font-style: italic; }
  .nv-search-line { position: relative; flex: 1; display: flex; align-items: center; gap: 8px; }
  .nv-search-line::after { content: ''; position: absolute; left: 0; right: 0; bottom: -6px; height: 1px; background: linear-gradient(90deg, ${GOLD}, transparent);
    transform-origin: left; animation: nv-draw .7s ease both; }

  /* ── Mobile overlay ── */
  .nv-overlay { animation: nv-fade .3s ease both; }
  .nv-overlay-body { animation: nv-sheet .5s cubic-bezier(.2,.7,.2,1) both; }
  .nv-m-item { opacity: 0; animation: nv-up .5s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: calc(var(--i, 0) * 55ms + 120ms);
    transition: color .3s ease, padding-left .3s ease; }
  .nv-m-item:hover, .nv-m-item:active { color: ${BURGUNDY}; padding-left: 6px; }
  .nv-expand { animation: nv-slide .3s cubic-bezier(.2,.7,.2,1) both; }
  .nv-chev { transition: transform .3s cubic-bezier(.2,.7,.2,1); }
  .nv-close { transition: transform .35s cubic-bezier(.2,.7,.2,1), color .3s ease; }
  .nv-close:hover { transform: rotate(90deg); color: ${BURGUNDY}; }

  @keyframes nv-drop { from { opacity: 0; transform: translateY(-100%); } to { opacity: 1; transform: none; } }
  @keyframes nv-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes nv-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
  @keyframes nv-open { from { opacity: 0; transform: translateY(-8px) scale(.98); } to { opacity: 1; transform: none; } }
  @keyframes nv-slide { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
  @keyframes nv-sheet { from { opacity: 0; transform: translateX(-24px); } to { opacity: 1; transform: none; } }
  @keyframes nv-pop { from { transform: scale(0); } to { transform: scale(1); } }
  @keyframes nv-ring { 0% { box-shadow: 0 0 0 0 rgba(212,175,55,.7); } 70%, 100% { box-shadow: 0 0 0 8px rgba(212,175,55,0); } }
  @keyframes nv-draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }

  @media (prefers-reduced-motion: reduce) {
    .nv-header, .nv-mega, .nv-col, .nv-search, .nv-search-line::after, .nv-overlay, .nv-overlay-body, .nv-m-item, .nv-expand,
    .nv-badge, .nv-badge::after { animation: none !important; }
    .nv-col, .nv-m-item { opacity: 1; }
  }
`;

// `categories` = main categories, each with its own `subcategories` array.
// It is loaded and cached on the server (see lib/navCategories.js and the shop
// layout), so the browser no longer calls /api/categories on every page view.
export default function Navbar({ categories = [] }) {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileGroupOpen, setMobileGroupOpen] = useState(null);
  const [mobileCatOpen, setMobileCatOpen] = useState(null); // `${groupKey}:${categoryId}` of the expanded subcategory list

  const closeTimer = useRef(null);

  const router = useRouter();
  const { count } = useCart();
  const { wishlist } = useWishlist();
  const wishlistCount = wishlist?.length || 0;

  // Lock background scroll while the full-screen mobile menu is open,
  // so the homepage doesn't scroll/run underneath it.
  useEffect(() => {
    if (menuOpen) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.overflow = 'hidden';

      return () => {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.overflow = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [menuOpen]);

  function onSearch(e) {
    e.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
  }

  function openShop() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setShopOpen(true);
  }
  function scheduleCloseShop() {
    closeTimer.current = setTimeout(() => setShopOpen(false), 150);
  }

  function categoryHref(slug, qs) {
    return `/category/${slug}?${qs}`;
  }

  function closeMobileMenu() {
    setMenuOpen(false);
    setMobileGroupOpen(null);
    setMobileCatOpen(null);
  }

  // Mobile menu row index, used to stagger the entrance animation
  let mi = 0;
  const nextI = () => mi++;

  return (
    <>
      <style>{NAV_CSS}</style>

      <CouponMarquee />

      <header className="nv-header">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-3 items-center">
            {/* Left: mobile toggle + primary links */}
            <div className="flex items-center gap-1 justify-self-start">
              <button
                className="md:hidden p-2 -ml-2 transition-colors"
                style={{ color: INK }}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Menu"
              >
                {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
              </button>

              <nav className="hidden md:flex items-center gap-8">
                <Link href="/" className="nv-link">
                  Home
                </Link>

                <div className="relative" onMouseEnter={openShop} onMouseLeave={scheduleCloseShop}>
                  <button className={`nv-link ${shopOpen ? 'on' : ''}`}>Shop</button>

                  {shopOpen && categories.length > 0 && (
                    <div className="nv-mega">
                      <div className="nv-mega-card py-6 px-6 grid grid-cols-3 gap-8 max-h-[70vh] overflow-y-auto">
                        {SHOP_GROUPS.map((group, gi) => (
                          <div key={group.key} className="nv-col" style={{ '--i': gi }}>
                            <div className="nv-mega-head text-[11px] font-semibold tracking-[0.2em] uppercase mb-3 pb-2">
                              {group.label}
                            </div>
                            <div className="flex flex-col gap-2.5">
                              {categories.map((c) => (
                                <div key={c._id}>
                                  <Link
                                    href={categoryHref(c.slug, group.qs)}
                                    prefetch={false}
                                    onClick={() => setShopOpen(false)}
                                    className="nv-cat py-0.5 text-[13px] font-medium tracking-wide"
                                    style={{ color: INK }}
                                  >
                                    {c.name}
                                  </Link>

                                  {c.subcategories?.length > 0 && (
                                    <div className="flex flex-col mt-1 pl-3" style={{ borderLeft: `1px solid ${GOLD}` }}>
                                      {c.subcategories.map((sub) => (
                                        <Link
                                          key={sub._id}
                                          href={categoryHref(sub.slug, group.qs)}
                                          prefetch={false}
                                          onClick={() => setShopOpen(false)}
                                          className="nv-sub py-1 text-[12px] tracking-wide"
                                          style={{ color: INK_FAINT }}
                                        >
                                          {sub.name}
                                        </Link>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Link href="/orders" className="nv-link">
                  Orders
                </Link>

                <Link href="/about" className="nv-link">
                  About
                </Link>
              </nav>
            </div>

            {/* Center: logo (smaller on mobile) */}
            <Link href="/" className="flex items-center justify-self-center">
              <div className="nv-logo relative w-14 h-14 sm:w-20 sm:h-20">
                {/* `sizes` stops Next from generating huge srcset variants for a small logo */}
                <Image
                  src="/logo.png"
                  alt={STORE_NAME}
                  fill
                  sizes="(min-width: 640px) 80px, 56px"
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Right: search + wishlist + cart */}
            <div className="flex items-center gap-2.5 justify-self-end">
              <button
                className="nv-icon"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search"
              >
                <Search size={16} strokeWidth={1.5} />
              </button>

              {/* <Link
                href="/wishlist"
                className="nv-icon"
                aria-label="Wishlist"
              >
                <Heart size={16} strokeWidth={1.5} />
                {wishlistCount > 0 && (
                  <span className="nv-badge">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link> */}

              <Link href="/cart" className="nv-icon" aria-label="Cart">
                <ShoppingBag size={16} strokeWidth={1.5} />
                {count > 0 && (
                  <span key={count} className="nv-badge">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {searchOpen && (
            <form
              onSubmit={onSearch}
              className="nv-search flex items-center gap-2 py-4 mb-1"
              style={{ borderTop: `1px solid ${HAIRLINE}` }}
            >
              <div className="nv-search-line">
                <Search size={15} strokeWidth={1.5} style={{ color: GOLD }} />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search necklaces, earrings, bangles..."
                  className="nv-search-input bg-transparent outline-none w-full text-sm"
                  style={{ color: INK, fontFamily: FONT_SERIF }}
                />
              </div>
            </form>
          )}
        </div>
      </header>

      {/* Mobile menu: full-screen overlay, not inline, so the homepage
          doesn't sit (or scroll) behind it while open. */}
      {menuOpen && (
        <div
          className="nv-overlay md:hidden fixed inset-0 z-[60] flex flex-col"
          style={{ background: PAPER }}
        >
          <div className="nv-overlay-body flex flex-col flex-1 min-h-0">
            {/* Overlay header: logo + close button, mirrors the main header height */}
            <div
              className="flex items-center justify-between px-6 py-3 relative"
              style={{ borderBottom: `1px solid ${HAIRLINE}` }}
            >
              <div className="relative w-14 h-14">
                <Image
                  src="/logo.png"
                  alt={STORE_NAME}
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </div>
              <button
                className="nv-close p-2 -mr-2"
                style={{ color: INK }}
                onClick={closeMobileMenu}
                aria-label="Close menu"
              >
                <X size={22} strokeWidth={1.5} />
              </button>
              <span
                className="absolute left-0 right-0 -bottom-px h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }}
                aria-hidden="true"
              />
            </div>

            {/* Scrollable menu body: only this area scrolls, page behind stays fixed */}
            <nav className="flex-1 overflow-y-auto flex flex-col px-6 py-2">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="nv-m-item py-3.5 text-[14px] tracking-[1.5px] uppercase"
                style={{ color: INK, borderBottom: `1px solid ${HAIRLINE}`, '--i': nextI() }}
              >
                Home
              </Link>

              <div
                className="nv-m-item py-3.5 text-[14px] tracking-[1.5px] uppercase flex items-center gap-2"
                style={{ color: BURGUNDY, borderBottom: `1px solid ${HAIRLINE}`, '--i': nextI() }}
              >
                <span className="block w-1.5 h-1.5 rotate-45" style={{ background: GOLD }} aria-hidden="true" />
                Shop
              </div>

              {SHOP_GROUPS.map((group) => (
                <div
                  key={group.key}
                  className="nv-m-item"
                  style={{ borderBottom: `1px solid ${HAIRLINE}`, '--i': nextI() }}
                >
                  <button
                    className="w-full flex items-center justify-between py-3 pl-3 text-[13px] tracking-wide uppercase transition-colors"
                    style={{ color: mobileGroupOpen === group.key ? BURGUNDY : INK_FAINT }}
                    onClick={() => setMobileGroupOpen((v) => (v === group.key ? null : group.key))}
                  >
                    {group.label}
                    <ChevronDown
                      size={14}
                      strokeWidth={1.5}
                      className="nv-chev"
                      style={{
                        color: GOLD,
                        transform: mobileGroupOpen === group.key ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}
                    />
                  </button>

                  {mobileGroupOpen === group.key && (
                    <div className="nv-expand flex flex-col pb-3">
                      {categories.map((c) => {
                        const catKey = `${group.key}:${c._id}`;
                        const hasSubs = c.subcategories?.length > 0;
                        const isCatOpen = mobileCatOpen === catKey;
                        return (
                          <div key={c._id} className="flex flex-col">
                            <div className="flex items-center">
                              <Link
                                href={categoryHref(c.slug, group.qs)}
                                prefetch={false}
                                onClick={closeMobileMenu}
                                className="flex-1 py-2.5 pl-6 text-[13px] tracking-wide"
                                style={{ color: INK }}
                              >
                                {c.name}
                              </Link>
                              {hasSubs && (
                                <button
                                  onClick={() => setMobileCatOpen((v) => (v === catKey ? null : catKey))}
                                  className="px-3 py-2.5"
                                  aria-label={`Toggle ${c.name} subcategories`}
                                >
                                  <ChevronDown
                                    size={12}
                                    strokeWidth={1.5}
                                    className="nv-chev"
                                    style={{
                                      color: GOLD,
                                      transform: isCatOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                    }}
                                  />
                                </button>
                              )}
                            </div>

                            {hasSubs && isCatOpen && (
                              <div className="nv-expand flex flex-col pb-1.5 ml-10" style={{ borderLeft: `1px solid ${GOLD}` }}>
                                {c.subcategories.map((sub) => (
                                  <Link
                                    key={sub._id}
                                    href={categoryHref(sub.slug, group.qs)}
                                    prefetch={false}
                                    onClick={closeMobileMenu}
                                    className="py-2 pl-4 text-[12.5px] tracking-wide"
                                    style={{ color: INK_FAINT }}
                                  >
                                    {sub.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              <Link
                href="/orders"
                onClick={closeMobileMenu}
                className="nv-m-item flex items-center justify-between py-3.5 text-[14px] tracking-[1.5px] uppercase"
                style={{ color: INK, borderBottom: `1px solid ${HAIRLINE}`, '--i': nextI() }}
              >
                <span className="flex items-center gap-2.5">
                  <ClipboardList size={16} strokeWidth={1.5} style={{ color: GOLD }} />
                  Orders
                </span>
              </Link>

              <Link
                href="/about"
                onClick={closeMobileMenu}
                className="nv-m-item flex items-center justify-between py-3.5 text-[14px] tracking-[1.5px] uppercase"
                style={{ color: INK, borderBottom: `1px solid ${HAIRLINE}`, '--i': nextI() }}
              >
                <span className="flex items-center gap-2.5">
                  <Info size={16} strokeWidth={1.5} style={{ color: GOLD }} />
                  About Us
                </span>
              </Link>

              <Link
                href="/wishlist"
                onClick={closeMobileMenu}
                className="nv-m-item flex items-center justify-between py-3.5 text-[14px] tracking-[1.5px] uppercase"
                style={{ color: INK, borderBottom: `1px solid ${HAIRLINE}`, '--i': nextI() }}
              >
                <span className="flex items-center gap-2.5">
                  <Heart size={16} strokeWidth={1.5} style={{ color: GOLD }} />
                  Wishlist
                </span>
                {wishlistCount > 0 && (
                  <span
                    className="text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
                    style={{ background: GOLD, color: BURGUNDY }}
                  >
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href="/cart"
                onClick={closeMobileMenu}
                className="nv-m-item flex items-center justify-between py-3.5 text-[14px] tracking-[1.5px] uppercase"
                style={{ color: INK, borderBottom: `1px solid ${HAIRLINE}`, '--i': nextI() }}
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag size={16} strokeWidth={1.5} style={{ color: GOLD }} />
                  Cart
                </span>
                {count > 0 && (
                  <span
                    className="text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
                    style={{ background: GOLD, color: BURGUNDY }}
                  >
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}