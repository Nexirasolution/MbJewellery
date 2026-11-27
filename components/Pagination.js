import Link from 'next/link';

// Luxury Jewellery palette
const BURGUNDY = '#650018'; // primary
const GOLD = '#D4AF37'; // accents / borders
const PAPER = '#F8F3E9'; // ivory
const INK = '#2B1717'; // dark chocolate text
const INK_FAINT = 'rgba(43, 23, 23, 0.6)';
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

function getPageNumbers(current, total) {
  const delta = 1;
  const range = [];
  const pages = [];

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      range.push(i);
    }
  }

  let prev;
  for (const i of range) {
    if (prev !== undefined && i - prev > 1) pages.push('...');
    pages.push(i);
    prev = i;
  }
  return pages;
}

// Server component: all animation is plain CSS, no client JS needed.
const CSS = `
  .pg-nav { animation: pg-rise .8s cubic-bezier(.2,.7,.2,1) both; }

  .pg-item {
    position: relative; overflow: hidden; font-family: ${FONT_SERIF}; font-size: 13px; font-weight: 500;
    min-width: 38px; height: 38px; display: inline-flex; align-items: center; justify-content: center;
    border-radius: 9999px; color: ${INK}; background: transparent; border: 1px solid ${GOLD};
    opacity: 0; animation: pg-in .5s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: calc(var(--i, 0) * 45ms + 150ms);
    transition: color .35s ease, transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s ease;
  }
  /* Burgundy fill rises from the bottom on hover */
  .pg-item::before {
    content: ''; position: absolute; inset: 0; background: ${BURGUNDY}; border-radius: inherit;
    transform: translateY(101%); transition: transform .35s cubic-bezier(.2,.7,.2,1);
  }
  .pg-item > span { position: relative; z-index: 1; }
  a.pg-item:hover, a.pg-item:focus-visible { color: ${GOLD}; transform: translateY(-3px); box-shadow: 0 10px 18px -10px rgba(101,0,24,.7); outline: none; }
  a.pg-item:hover::before, a.pg-item:focus-visible::before { transform: translateY(0); }

  /* Current page: burgundy with gold text and a soft pulsing ring */
  .pg-item.active { background: ${BURGUNDY}; color: ${GOLD}; border-color: ${GOLD}; box-shadow: 0 0 0 3px ${PAPER}, 0 0 0 4px ${GOLD}; }
  .pg-item.active::after {
    content: ''; position: absolute; inset: -1px; border-radius: inherit; animation: pg-ring 2.6s ease-out infinite; pointer-events: none;
  }

  .pg-disabled { opacity: .35 !important; cursor: not-allowed; animation: none; }
  .pg-disabled::before { display: none; }

  .pg-gap { display: inline-block; width: 7px; height: 7px; background: ${GOLD}; transform: rotate(45deg); margin: 0 4px;
    opacity: 0; animation: pg-in .5s ease forwards, pg-pulse 2.6s 1s ease-in-out infinite; animation-delay: calc(var(--i, 0) * 45ms + 150ms), 1s; }

  .pg-count { margin-top: 14px; text-align: center; font-family: ${FONT_SERIF}; font-size: 11px; letter-spacing: .24em; text-transform: uppercase; color: ${INK_FAINT}; }
  .pg-count b { color: ${BURGUNDY}; font-weight: 600; }

  @keyframes pg-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @keyframes pg-in { from { opacity: 0; transform: translateY(8px) scale(.9); } to { opacity: 1; transform: none; } }
  @keyframes pg-ring { 0% { box-shadow: 0 0 0 0 rgba(212,175,55,.65); } 70%, 100% { box-shadow: 0 0 0 10px rgba(212,175,55,0); } }
  @keyframes pg-pulse { 0%, 100% { transform: rotate(45deg) scale(1); opacity: .7; } 50% { transform: rotate(45deg) scale(1.4); opacity: 1; } }

  @media (prefers-reduced-motion: reduce) {
    .pg-nav, .pg-item, .pg-gap, .pg-item.active::after { animation: none !important; opacity: 1; }
    .pg-item, .pg-item::before { transition: none; }
  }
`;

export default function Pagination({ currentPage, totalPages, basePath }) {
  if (totalPages <= 1) return null;

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  // Index used to stagger the entrance animation
  let idx = 0;
  const nextI = () => ({ '--i': idx++ });

  return (
    <div className="mt-12">
      <style>{CSS}</style>

      <nav aria-label="Product pagination" className="pg-nav flex items-center justify-center gap-2.5 flex-wrap">
        {/* Prev */}
        {currentPage > 1 ? (
          <Link
            href={`${basePath}?page=${currentPage - 1}`}
            className="pg-item"
            style={nextI()}
            aria-label="Previous page"
          >
            <span>‹</span>
          </Link>
        ) : (
          <span className="pg-item pg-disabled" style={nextI()} aria-hidden="true">
            <span>‹</span>
          </span>
        )}

        {/* Page numbers */}
        {pageNumbers.map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} className="pg-gap" style={nextI()} aria-hidden="true" />
          ) : (
            <Link
              key={p}
              href={`${basePath}?page=${p}`}
              className={`pg-item ${p === currentPage ? 'active' : ''}`}
              style={nextI()}
              aria-current={p === currentPage ? 'page' : undefined}
            >
              <span>{p}</span>
            </Link>
          )
        )}

        {/* Next */}
        {currentPage < totalPages ? (
          <Link
            href={`${basePath}?page=${currentPage + 1}`}
            className="pg-item"
            style={nextI()}
            aria-label="Next page"
          >
            <span>›</span>
          </Link>
        ) : (
          <span className="pg-item pg-disabled" style={nextI()} aria-hidden="true">
            <span>›</span>
          </span>
        )}
      </nav>

      <p className="pg-count">
        Page <b>{currentPage}</b> of {totalPages}
      </p>
    </div>
  );
}