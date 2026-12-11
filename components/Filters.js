'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ChevronDown, Check } from 'lucide-react';

// Luxury Jewellery palette
const BURGUNDY = '#650018'; // primary
const GOLD = '#D4AF37'; // accents / borders
const IVORY = '#F8F3E9'; // background
const CHOCOLATE = '#2B1717'; // text
const CHAMPAGNE = '#E8D8B5'; // hairlines / soft accent
const CHOCOLATE_FAINT = 'rgba(43, 23, 23, 0.55)';

const FONT = "Georgia, 'Times New Roman', serif";

// These values MUST match the keys of SORT_MAP in app/products/page.jsx
const OPTIONS = [
  { value: 'newest', label: 'New Arrival' },
  { value: 'popular', label: 'Best Selling' },
  { value: 'priceLow', label: 'Price: Low to High' },
  { value: 'priceHigh', label: 'Price: High to Low' },
];

// defaultSort: the sort used when the URL has no ?sort= (e.g. 'popular' on a Best Sellers page)
export default function Filters({ sort, defaultSort = 'newest', onSortChange }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [open, setOpen] = useState(false);
  const [focusIdx, setFocusIdx] = useState(-1);
  const wrapRef = useRef(null);

  const current = OPTIONS.find((o) => o.value === sort) || OPTIONS[0];

  const handleChange = (value) => {
    if (typeof onSortChange === 'function') {
      onSortChange(value);
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    // The default sort needs no ?sort=, which keeps the URL clean
    if (value === defaultSort) params.delete('sort');
    else params.set('sort', value);
    params.delete('page'); // back to page 1
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };

  const choose = (value) => {
    setOpen(false);
    if (value !== sort) handleChange(value);
  };

  // Close on outside click / tap
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  // Keyboard support
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setFocusIdx(Math.max(0, OPTIONS.findIndex((o) => o.value === sort)));
      } else {
        setFocusIdx((i) => Math.min(OPTIONS.length - 1, i + 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && open && focusIdx >= 0) {
      e.preventDefault();
      choose(OPTIONS[focusIdx].value);
    }
  };

  return (
    <div
      className="jf-bar relative flex items-center justify-between py-3 px-1"
      style={{ background: IVORY, borderBottom: `1px solid ${CHAMPAGNE}` }}
    >
      <style>{`
        .jf-bar { animation: jf-rise .7s cubic-bezier(.2,.7,.2,1) both; }
        /* Gold line that draws itself under the bar */
        .jf-bar::after {
          content: ''; position: absolute; left: 0; bottom: -1px; height: 1px; width: 100%;
          background: linear-gradient(90deg, ${GOLD}, transparent);
          transform-origin: left; animation: jf-draw 1.2s .2s ease both; pointer-events: none;
        }

        .jf-trigger { position: relative; transition: color .3s ease, opacity .3s ease; }
        .jf-trigger::after {
          content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: ${GOLD};
          transform: scaleX(0); transform-origin: left; transition: transform .45s cubic-bezier(.2,.7,.2,1);
        }
        .jf-trigger:hover::after, .jf-trigger[aria-expanded='true']::after, .jf-trigger:focus-visible::after { transform: scaleX(1); }
        .jf-trigger:focus-visible { outline: none; }
        .jf-trigger[data-pending='true'] { opacity: .55; }
        .jf-chev { transition: transform .35s cubic-bezier(.2,.7,.2,1); }
        .jf-trigger[aria-expanded='true'] .jf-chev { transform: rotate(180deg); color: ${BURGUNDY}; }

        .jf-menu {
          position: absolute; right: 0; top: calc(100% + 10px); min-width: 210px; z-index: 50; padding: 6px 0; margin: 0;
          list-style: none;
          background: ${IVORY}; border: 1px solid ${GOLD};
          box-shadow: 0 18px 40px -16px rgba(101,0,24,.45);
          transform-origin: top right; animation: jf-open .28s cubic-bezier(.2,.7,.2,1) both;
        }
        /* Small gold diamond pointer */
        .jf-menu::before {
          content: ''; position: absolute; top: -5px; right: 18px; width: 8px; height: 8px;
          background: ${IVORY}; border-top: 1px solid ${GOLD}; border-left: 1px solid ${GOLD}; transform: rotate(45deg);
        }

        .jf-opt {
          position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%;
          padding: 9px 16px; font-size: 12px; letter-spacing: .04em; text-align: left; color: ${CHOCOLATE};
          cursor: pointer; transition: background .25s ease, color .25s ease, padding-left .25s ease;
          opacity: 0; animation: jf-item .35s ease both;
        }
        .jf-opt::before {
          content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: ${GOLD};
          transform: scaleY(0); transition: transform .25s ease;
        }
        .jf-opt:hover, .jf-opt.focus { background: ${BURGUNDY}; color: ${GOLD}; padding-left: 22px; }
        .jf-opt:hover::before, .jf-opt.focus::before { transform: scaleY(1); }
        .jf-opt.selected { color: ${BURGUNDY}; font-weight: 600; }
        .jf-opt.selected:hover, .jf-opt.selected.focus { color: ${GOLD}; }

        .jf-gem { display: inline-block; width: 6px; height: 6px; background: ${GOLD}; transform: rotate(45deg); animation: jf-pulse 2.6s ease-in-out infinite; }

        @keyframes jf-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes jf-draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes jf-open { from { opacity: 0; transform: translateY(-8px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes jf-item { from { opacity: 0; transform: translateX(8px); } to { opacity: 1; transform: none; } }
        @keyframes jf-pulse { 0%, 100% { transform: rotate(45deg) scale(1); opacity: .7; } 50% { transform: rotate(45deg) scale(1.4); opacity: 1; } }

        @media (prefers-reduced-motion: reduce) {
          .jf-bar, .jf-bar::after, .jf-menu, .jf-opt, .jf-gem { animation: none !important; }
          .jf-opt { opacity: 1; }
        }
      `}</style>

      {/* Left: decorative label */}
      <div className="hidden sm:flex items-center gap-2.5">
        <span className="jf-gem" aria-hidden="true" />
        <span
          className="text-[11px] tracking-[0.28em] uppercase"
          style={{ color: BURGUNDY, fontFamily: FONT }}
        >
          The Collection
        </span>
      </div>

      {/* Right: sort dropdown */}
      <div ref={wrapRef} className="relative flex items-center gap-3 shrink-0 ml-auto" onKeyDown={onKeyDown}>
        <span
          className="text-[11px] font-normal tracking-[1.5px] uppercase"
          style={{ color: CHOCOLATE_FAINT }}
        >
          Sort
        </span>

        <button
          type="button"
          className="jf-trigger inline-flex items-center gap-2 pr-1 py-1 text-[12px] tracking-wide"
          style={{ color: CHOCOLATE, fontFamily: FONT, borderBottom: `1px solid ${CHAMPAGNE}` }}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-busy={isPending}
          data-pending={isPending}
          aria-label={`Sort products, currently ${current.label}`}
          onClick={() => {
            setOpen((o) => !o);
            setFocusIdx(Math.max(0, OPTIONS.findIndex((o) => o.value === sort)));
          }}
        >
          <span>{current.label}</span>
          <ChevronDown size={12} strokeWidth={1.5} className="jf-chev" style={{ color: GOLD }} />
        </button>

        {open && (
          <ul className="jf-menu" role="listbox" aria-label="Sort options">
            {OPTIONS.map((o, i) => {
              const selected = o.value === sort;
              return (
                <li key={o.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`jf-opt ${selected ? 'selected' : ''} ${focusIdx === i ? 'focus' : ''}`}
                    style={{ fontFamily: FONT, animationDelay: `${i * 45}ms` }}
                    onMouseEnter={() => setFocusIdx(i)}
                    onClick={() => choose(o.value)}
                  >
                    <span>{o.label}</span>
                    {selected && <Check size={13} strokeWidth={2} />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}