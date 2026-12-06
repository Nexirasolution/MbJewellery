'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, ListTree, ShoppingCart, Boxes, Image as ImageIcon, Sparkles,
  Clapperboard, Star, Ticket, Layers, FileBarChart, Settings as SettingsIcon, Menu, X, LogOut,
  LayoutTemplate,
} from 'lucide-react';

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const BURGUNDY_DARK = '#4A0012';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';

const NAV = [
  { href: '/admin',              label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/admin/products',     label: 'Products',      icon: Package },
  { href: '/admin/categories',   label: 'Categories',    icon: ListTree },
  { href: '/admin/orders',       label: 'Orders',        icon: ShoppingCart },
  { href: '/admin/inventory',    label: 'Inventory',     icon: Boxes },
  { href: '/admin/combos',       label: 'Combo Offers',  icon: Layers },
  { href: '/admin/banners',      label: 'Banners',       icon: ImageIcon },
  { href: '/admin/home-content', label: 'Home Content',  icon: LayoutTemplate },
  { href: '/admin/reels',        label: 'Shop by Reels', icon: Clapperboard },
  { href: '/admin/reviews',      label: 'Reviews',       icon: Star },
  { href: '/admin/coupons',      label: 'Coupons',       icon: Ticket },
  { href: '/admin/reports',      label: 'Sales Reports', icon: FileBarChart },
  // { href: '/admin/cofounder',  label: 'AI Cofounder',  icon: Sparkles },
  { href: '/admin/settings',     label: 'Settings',      icon: SettingsIcon },
];

const css = `
  .as-rise { opacity:0; transform:translateX(-10px); animation: asRise .6s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d,0s); }
  .as-draw { stroke-dasharray:200; stroke-dashoffset:200; animation: asDraw 2s ease-out .2s forwards; }
  .as-glint { animation: asGlint 3.4s ease-in-out infinite; transform-box: fill-box; transform-origin:center; }
  .as-fade { animation: asFade .3s ease forwards; }

  .as-link { position:relative; display:flex; align-items:center; gap:12px; padding:10px 12px; font-size:14px; font-weight:500; color:${CHAMPAGNE}; opacity:.82; transition: background .3s ease, color .3s ease, opacity .3s ease, padding .3s cubic-bezier(.2,.7,.2,1); }
  .as-link::before { content:''; position:absolute; left:0; top:20%; bottom:20%; width:3px; background:${GOLD}; transform:scaleY(0); transition: transform .35s cubic-bezier(.2,.7,.2,1); }
  .as-link:hover { background:rgba(212,175,55,.1); opacity:1; padding-left:16px; }
  .as-link:hover svg { transform: translateX(1px) scale(1.1); color:${GOLD}; }
  .as-link svg { transition: transform .3s ease, color .3s ease; }
  .as-link[aria-current='page'] { background:rgba(212,175,55,.16); color:#fff; opacity:1; }
  .as-link[aria-current='page']::before { transform:scaleY(1); }
  .as-link[aria-current='page'] svg { color:${GOLD}; }
  .as-link:focus-visible, .as-icon-btn:focus-visible { outline:2px solid ${GOLD}; outline-offset:-2px; }

  @keyframes asRise { to { opacity:1; transform:none; } }
  @keyframes asDraw { to { stroke-dashoffset:0; } }
  @keyframes asGlint { 0%,100% { opacity:.25; transform:scale(.5) rotate(0); } 50% { opacity:1; transform:scale(1) rotate(45deg); } }
  @keyframes asFade { from { opacity:0; } to { opacity:1; } }

  @media (prefers-reduced-motion: reduce) {
    .as-rise, .as-draw { animation:none; opacity:1; transform:none; stroke-dashoffset:0; }
    .as-glint, .as-fade { animation:none; }
    .as-link, .as-link::before, .as-link svg { transition:none; }
  }
`;

function Diamond({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={GOLD} strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path className="as-draw" d="M10 6h28l8 12-22 26L2 18z" />
      <path className="as-draw" d="M2 18h44M17 6l-5 12 12 26 12-26-5-12M17 6l7 12 7-12" />
      <g transform="translate(34 4)">
        <path className="as-glint" d="M5 0C5 3 7 5 10 5C7 5 5 7 5 10C5 7 3 5 0 5C3 5 5 3 5 0Z" fill={GOLD} />
      </g>
    </svg>
  );
}

export default function AdminShell({ admin, children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function logout() {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: IVORY }}>
      <style>{css}</style>

      {/* Mobile overlay */}
      {open && (
        <div
          className="as-fade fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(43,23,23,0.55)' }}
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen z-50 inset-y-0 left-0 w-64 shrink-0 transform transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: `linear-gradient(180deg, ${BURGUNDY} 0%, ${BURGUNDY_DARK} 100%)`, borderRight: `2px solid ${GOLD}` }}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid rgba(212,175,55,.45)` }}>
          <div className="flex items-center gap-3">
            <Diamond />
            <div className="flex flex-col leading-tight">
              <span className="text-[22px] font-medium" style={{ color: '#fff', fontFamily: 'var(--font-display)' }}>
                MB Jewellery
              </span>
              <span className="text-xs italic" style={{ color: GOLD, fontFamily: 'var(--font-display)' }}>
                Admin panel
              </span>
            </div>
          </div>
          <button className="as-icon-btn lg:hidden p-1" onClick={() => setOpen(false)} style={{ color: CHAMPAGNE }} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="p-3 space-y-0.5 overflow-y-auto h-[calc(100vh-77px)]" aria-label="Admin">
          {NAV.map(({ href, label, icon: Icon }, i) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className="as-link as-rise"
                style={{ '--d': `${0.05 + i * 0.04}s` }}
              >
                <Icon size={17} strokeWidth={1.75} />
                {label}
              </Link>
            );
          })}

          {/* Divider */}
          <div className="my-3" style={{ height: '1px', background: 'rgba(212,175,55,.45)' }} />

          {/* Logout */}
          <button onClick={logout} className="as-link w-full text-left">
            <LogOut size={17} strokeWidth={1.75} /> Logout
          </button>
        </nav>
      </aside>

      {/* Main content area */}
      <div className="flex-1 min-w-0">
        {/* Mobile topbar */}
        <header
          className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3"
          style={{ background: BURGUNDY, borderBottom: `2px solid ${GOLD}` }}
        >
          <button className="as-icon-btn p-1" onClick={() => setOpen(true)} style={{ color: CHAMPAGNE }} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <span className="text-xl font-medium" style={{ color: '#fff', fontFamily: 'var(--font-display)' }}>
            MB Jewellery <span className="italic" style={{ color: GOLD }}>Admin</span>
          </span>
        </header>

        <main className="p-4 sm:p-6 max-w-6xl" style={{ color: CHOCOLATE }}>{children}</main>
      </div>
    </div>
  );
}
