'use client';

import { memo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { getVariantTotalStock } from '@/lib/stock';
import { useWishlist } from '@/components/WhishlistContext'; // adjust path as needed

// Luxury Jewellery palette
//   Burgundy #650018 · Gold #D4AF37 · Ivory #F8F3E9 · Chocolate #2B1717 · Champagne #E8D8B5
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const INK = '#2B1717';
const INK_FAINT = 'rgba(43, 23, 23, 0.6)';
const WASH = '#EFE6D2'; // image placeholder (soft champagne tint)
const PAPER = '#F8F3E9';
const FONT_SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

// Small badge, tucked into the top-left corner of the image
const pillSmall = { padding: '3px 8px', borderRadius: '2px' };

// Every animation here is a Tailwind utility (hover transitions), so each card needs
// no <style> tag and nothing is repeated across a long product grid. The `motion-safe:`
// prefix means visitors with reduced motion get the colours but not the movement.
function ProductCard({ product, priority = false }) {
  const variant = product.variants?.[0];
  const image = variant?.images?.[0] || '/placeholder.png';
  const price = product.basePrice || variant?.price || 0;
  const compareAt = variant?.compareAtPrice || 0;
  const hasOffer = compareAt > price;
  const discountPct = hasOffer ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const totalStock = getVariantTotalStock(variant);
  const outOfStock = totalStock <= 0;
  const lowStock = !outOfStock && totalStock <= 5;

  const wishId = product.id ?? product._id ?? product.slug;
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(wishId);

  const handleWishlistClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(wishId);
    },
    [toggleWishlist, wishId]
  );

  const href = `/product/${product.slug}`;

  return (
    <div className="group relative" style={{ background: PAPER, fontFamily: FONT_SANS }}>
      {/* Image box: the wishlist button is anchored to this, so it sits at the bottom of the image.
          The button is a sibling of the Link (not inside it), which keeps the HTML valid. */}
      <div className="relative">
        <Link href={href} prefetch={false} className="block" tabIndex={-1} aria-hidden="true">
          <div
            className="relative aspect-[3/4] overflow-hidden"
            style={{ background: WASH, border: '1px solid #E8D8B5' }}
          >
            {/* Slow, soft zoom on hover */}
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              quality={75}
              priority={priority}
              className={`object-cover transition-transform duration-[900ms] ease-out ${
                outOfStock ? 'grayscale opacity-70' : 'motion-safe:group-hover:scale-110'
              }`}
            />

            {/* Gold inner frame that draws in on hover */}
            <div
              className="pointer-events-none absolute inset-2.5 border opacity-0 transition-all duration-500 motion-safe:scale-105 group-hover:opacity-100 motion-safe:group-hover:scale-100"
              style={{ borderColor: GOLD }}
              aria-hidden="true"
            />

            {/* Diamond glint that sweeps across on hover */}
            {!outOfStock && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div
                  className="absolute -top-[10%] -bottom-[10%] w-1/3 -left-1/2 skew-x-[-18deg] opacity-0 group-hover:opacity-100 motion-safe:transition-transform motion-safe:duration-[1100ms] motion-safe:ease-out motion-safe:group-hover:translate-x-[420%]"
                  style={{ background: 'linear-gradient(105deg, transparent, rgba(255,246,214,0.55), transparent)' }}
                />
              </div>
            )}

            {/* Status badge: small, top-left */}
            <div className="absolute top-2 left-2 z-10">
              {outOfStock ? (
                <span
                  className="text-[9px] font-semibold uppercase tracking-[0.14em] leading-none inline-block"
                  style={{ ...pillSmall, color: PAPER, background: 'rgba(43,23,23,0.72)' }}
                >
                  Out of stock
                </span>
              ) : lowStock ? (
                <span
                  className="text-[9px] font-semibold uppercase tracking-[0.14em] leading-none inline-block"
                  style={{ ...pillSmall, color: GOLD, background: BURGUNDY, border: `1px solid ${GOLD}` }}
                >
                  {totalStock} left
                </span>
              ) : discountPct > 0 ? (
                <span
                  className="text-[9px] font-semibold uppercase tracking-[0.14em] leading-none inline-block"
                  style={{ ...pillSmall, color: BURGUNDY, background: GOLD }}
                >
                  Sale
                </span>
              ) : null}
            </div>

            {/* "View details" ribbon slides up on hover (desktop only; touch has no hover) */}
            {!outOfStock && (
              <div
                className="hidden sm:flex absolute left-0 right-0 bottom-0 z-10 items-center justify-center gap-2 py-2.5 text-[11px] uppercase tracking-[0.28em] opacity-0 transition-all duration-500 motion-safe:translate-y-full group-hover:opacity-100 motion-safe:group-hover:translate-y-0"
                style={{ background: 'rgba(101,0,24,0.92)', color: GOLD, fontFamily: FONT_SERIF }}
                aria-hidden="true"
              >
                <span className="block w-1 h-1 rotate-45" style={{ background: GOLD }} />
                View details
                <span className="block w-1 h-1 rotate-45" style={{ background: GOLD }} />
              </div>
            )}
          </div>
        </Link>

        {/* Wishlist button: bottom-right of the image.
            No backdrop-filter: expensive to paint across a grid on cheap phones */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
          className={`absolute bottom-3 right-3 z-20 flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-300 active:scale-90 hover:scale-110 hover:bg-[#650018] hover:border-[#650018] ${
            wishlisted ? 'motion-safe:scale-110' : ''
          }`}
          style={{
            background: wishlisted ? BURGUNDY : 'rgba(248,243,233,0.94)',
            borderColor: GOLD,
          }}
        >
          <Heart
            className="w-4 h-4 transition-colors duration-300"
            strokeWidth={2}
            style={{ color: wishlisted ? GOLD : BURGUNDY }}
            fill={wishlisted ? GOLD : 'none'}
          />
        </button>
      </div>

      <Link href={href} prefetch={false} className="block">
        <div className="pt-3.5 text-center sm:text-left">
          {/* Name wraps to 2 lines max; fixed min height keeps grid rows aligned */}
          <h3
            className="text-sm sm:text-base font-medium leading-snug line-clamp-2 min-h-[2.5rem] transition-colors duration-300 group-hover:text-[#650018]"
            style={{ color: INK, fontFamily: FONT_SERIF }}
          >
            {product.name}
          </h3>

          {/* Gold rule that lengthens on hover */}
          <span
            className="block h-px w-8 mt-1 mx-auto sm:mx-0 transition-all duration-500 group-hover:w-16"
            style={{ background: GOLD }}
            aria-hidden="true"
          />

          {/* Price + offer */}
          <div className="mt-2 flex items-baseline justify-center sm:justify-start gap-x-3 gap-y-1 flex-wrap">
            <span className="font-bold text-lg sm:text-xl" style={{ color: BURGUNDY }}>
              {formatINR(price)}
            </span>

            {hasOffer && (
              <>
                <span className="text-sm sm:text-base line-through font-light" style={{ color: INK_FAINT }}>
                  {formatINR(compareAt)}
                </span>
                <span
                  className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5"
                  style={{ color: BURGUNDY, background: GOLD, borderRadius: '2px' }}
                >
                  {discountPct}% off
                </span>
              </>
            )}
          </div>

          {hasOffer && (
            <p className="mt-1 text-xs" style={{ color: INK_FAINT, fontFamily: FONT_SERIF, fontStyle: 'italic' }}>
              You save {formatINR(compareAt - price)}
            </p>
          )}
        </div>
      </Link>
    </div>
  );
}

export default memo(ProductCard);