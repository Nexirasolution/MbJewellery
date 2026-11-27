'use client';

import { useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Package, Phone, Truck, Star, X, Loader2, ImagePlus, CheckCircle2, Gem } from 'lucide-react';
import { formatINR } from '@/lib/utils';

/* ───────────── Fonts ───────────── */
const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap' });

/* ───────────── Theme: Royal Burgundy & Luxury Gold ───────────── */
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const GOLD_DARK = '#8A6A22';   // readable gold text on light tints
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const CHAMPAGNE_WASH = '#F1E7CE';
const MUTED = '#7A6258';
const ERROR = '#B3261E';       // kept distinct from burgundy so warnings read as warnings

const STATUS_STYLES = {
  placed:    { color: MUTED,      background: '#EFE6D3', border: '#E0D2B4' },
  confirmed: { color: GOLD_DARK,  background: CHAMPAGNE_WASH, border: GOLD },
  packed:    { color: GOLD_DARK,  background: CHAMPAGNE_WASH, border: GOLD },
  shipped:   { color: BURGUNDY,   background: CHAMPAGNE, border: BURGUNDY },
  delivered: { color: '#2F5D3A',  background: '#E2EDDF', border: '#9BBE98' },
  cancelled: { color: ERROR,      background: '#FBE9E7', border: '#E8B4AF' },
  returned:  { color: MUTED,      background: '#EFE6D3', border: '#E0D2B4' },
};

/* ───────────── Animations ───────────── */
const css = `
  .jw-rise { opacity: 0; transform: translateY(16px); animation: jwRise .8s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-line { transform: scaleX(0); transform-origin: left; animation: jwLine 1s ease-out var(--d, .6s) forwards; }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-open { animation: jwOpen .45s cubic-bezier(.2,.7,.2,1) both; transform-origin: top; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }

  .jw-input { transition: border-color .3s ease, box-shadow .3s ease; }
  .jw-input:focus { border-color: ${GOLD}; box-shadow: 0 0 0 3px rgba(212,175,55,.25); outline: none; }

  .jw-order { position: relative; transition: transform .35s ease, box-shadow .35s ease; }
  .jw-order:hover { transform: translateY(-3px); box-shadow: 0 14px 28px -18px rgba(101,0,24,.55); }
  .jw-order::before {
    content: ''; position: absolute; left: 0; top: 0; height: 2px; width: 100%;
    background: linear-gradient(90deg, ${GOLD}, #F4E3A1, ${GOLD});
    transform: scaleX(0); transform-origin: left; transition: transform .6s cubic-bezier(.2,.7,.2,1);
  }
  .jw-order:hover::before { transform: scaleX(1); }

  .jw-star { transition: transform .2s cubic-bezier(.2,1.6,.4,1); }
  .jw-star:hover { transform: scale(1.25) rotate(-8deg); }
  .jw-star:active { transform: scale(.9); }

  .jw-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .3s ease, opacity .2s ease; }
  .jw-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px -12px rgba(101,0,24,.65); }
  .jw-btn:active:not(:disabled) { transform: translateY(0); }
  .jw-btn::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; pointer-events: none;
    background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent);
    transform: skewX(-20deg);
  }
  .jw-btn:hover:not(:disabled)::after { animation: jwSheen .8s ease-out; }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwOpen    { from { opacity: 0; transform: translateY(-8px) scaleY(.92); } to { opacity: 1; transform: none; } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { from { left: -60%; } to { left: 140%; } }
  @keyframes jwPulse   { 0%,100% { opacity: .35; transform: scale(.92); } 50% { opacity: 1; transform: scale(1.06); } }

  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-line, .jw-open { animation: none; opacity: 1; transform: none; }
    .jw-twinkle, .jw-shimmer-text { animation: none; }
    .jw-order, .jw-order::before, .jw-star, .jw-btn, .jw-input { transition: none; }
    .jw-btn:hover::after { animation: none; }
  }
`;

function Sparkle({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.6s' }) {
  return (
    <div className="flex items-center gap-3 my-5" aria-hidden="true">
      <span className="jw-line h-px w-14 sm:w-24" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
      <span className="w-2 h-2 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px w-14 sm:w-24" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, transparent)`, transformOrigin: 'right' }} />
    </div>
  );
}

/* ───────────── Review form ───────────── */
function ReviewForm({ order, item, phone, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleImageUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        const url = data.url || data.secure_url;
        if (url) urls.push(url);
      }
      setImages((prev) => [...prev, ...urls]);
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/orders/${order._id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, productId: item.product, rating, comment, images })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Thanks for your review!');
        onDone();
      } else {
        toast.error(data.error || 'Could not submit review');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="jw-open p-4 mt-3"
      style={{ background: CHAMPAGNE_WASH, border: `1px solid ${GOLD}`, outline: `1px solid ${CHAMPAGNE}`, outlineOffset: '3px' }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`${serif.className} text-lg font-medium leading-tight`} style={{ color: CHOCOLATE }}>
          Rate {item.name}
        </span>
        <button onClick={onDone} type="button" aria-label="Close review form">
          <X size={15} strokeWidth={1.5} style={{ color: MUTED }} />
        </button>
      </div>

      <div className="flex gap-1.5 mb-3" role="radiogroup" aria-label="Rating">
        {Array.from({ length: 5 }).map((_, i) => (
          <button key={i} type="button" className="jw-star" onClick={() => setRating(i + 1)} aria-label={`${i + 1} star${i ? 's' : ''}`}>
            <Star
              size={22}
              strokeWidth={1.5}
              style={{ color: GOLD, fill: i < rating ? GOLD : 'transparent' }}
            />
          </button>
        ))}
      </div>

      <textarea
        rows={2}
        placeholder="How was the piece?"
        className="jw-input w-full text-sm mb-3 px-3 py-2.5"
        style={{ border: `1px solid ${CHAMPAGNE}`, color: CHOCOLATE, background: '#fff' }}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {images.map((url, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={url} alt="" className="w-12 h-12 object-cover" style={{ border: `1px solid ${GOLD}` }} />
        ))}
        <label
          className="w-12 h-12 flex items-center justify-center cursor-pointer transition-colors hover:bg-white"
          style={{ border: `1px dashed ${GOLD}`, color: MUTED }}
        >
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} strokeWidth={1.5} />}
          <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
        </label>
      </div>

      <button
        onClick={submit}
        disabled={submitting}
        className="jw-btn text-xs font-medium px-5 py-2.5 disabled:opacity-50"
        style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}` }}
      >
        {submitting ? 'Submitting…' : 'Submit Review'}
      </button>
    </div>
  );
}

/* ───────────── Page ───────────── */
export default function OrdersPage() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reviewedMap, setReviewedMap] = useState({});
  const [openReview, setOpenReview] = useState(null);

  async function fetchReviewedMap(orderList) {
    const map = {};
    await Promise.all(
      orderList
        .filter((o) => o.status === 'delivered')
        .map(async (o) => {
          const res = await fetch(`/api/reviews?orderId=${o._id}`);
          const data = await res.json();
          map[o._id] = new Set(data.reviewedProductIds || []);
        })
    );
    setReviewedMap(map);
  }

  async function handleLookup(e) {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '').slice(-10);
    if (cleaned.length !== 10) {
      setError('Enter a valid 10-digit phone number');
      return;
    }
    setError('');
    setLoading(true);
    setOrders(null);
    try {
      const res = await fetch('/api/orders/by-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleaned })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        return;
      }
      setOrders(data.orders || []);
      fetchReviewedMap(data.orders || []);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function markReviewed(orderId, productId) {
    setReviewedMap((prev) => {
      const next = { ...prev };
      next[orderId] = new Set([...(next[orderId] || []), productId]);
      return next;
    });
    setOpenReview(null);
  }

  return (
    <div className={`${sans.className} min-h-[60vh]`} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      {/* Header band */}
      <header
        className="relative text-center px-5 pt-12 pb-10 sm:pt-16 sm:pb-12 overflow-hidden"
        style={{ background: BURGUNDY, borderBottom: `2px solid ${GOLD}` }}
      >
        <span className="absolute top-7 left-[14%] hidden sm:block" aria-hidden="true"><Sparkle size={14} /></span>
        <span className="absolute top-14 right-[16%] hidden sm:block" aria-hidden="true"><Sparkle size={20} delay=".9s" /></span>
        <span className="absolute bottom-8 right-[28%] hidden sm:block" aria-hidden="true"><Sparkle size={10} delay="1.8s" /></span>

        <p className={`${serif.className} jw-rise italic text-lg`} style={{ color: CHAMPAGNE, '--d': '.2s' }}>
          Your jewellery, tracked
        </p>
        <h1
          className={`${serif.className} jw-rise text-[40px] sm:text-[56px] leading-[1.02] font-medium mt-1`}
          style={{ color: '#fff', '--d': '.35s' }}
        >
          My <span className="jw-shimmer-text font-semibold">Orders</span>
        </h1>
        <p className="jw-rise text-sm font-light mt-3 max-w-sm mx-auto" style={{ color: CHAMPAGNE, '--d': '.55s' }}>
          Enter the phone number you used at checkout to view your orders.
        </p>
      </header>

      <div className="max-w-xl mx-auto px-5 py-9 sm:py-12">
        {/* Lookup */}
        <form
          onSubmit={handleLookup}
          className="jw-rise flex flex-col sm:flex-row gap-2.5 p-4"
          style={{ background: '#fff', border: `1px solid ${GOLD}`, outline: `1px solid ${CHAMPAGNE}`, outlineOffset: '4px', '--d': '.7s' }}
        >
          <div className="flex-1 relative">
            <Phone size={15} strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: GOLD_DARK }} />
            <input
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit phone number"
              maxLength={10}
              className="jw-input w-full pl-10 pr-3.5 py-3 text-sm"
              style={{ border: `1px solid ${CHAMPAGNE}`, color: CHOCOLATE, background: IVORY }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="jw-btn text-sm font-medium px-6 py-3 shrink-0 disabled:opacity-60"
            style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}` }}
          >
            {loading ? 'Searching…' : 'Find Orders'}
          </button>
        </form>

        {error && (
          <p className="jw-rise text-sm mt-4" style={{ color: ERROR }} role="alert">
            {error}
          </p>
        )}

        {/* Searching */}
        {loading && (
          <div className="text-center py-14">
            <Gem size={28} className="mx-auto mb-3" style={{ color: GOLD, animation: 'jwPulse 1.6s ease-in-out infinite' }} strokeWidth={1.25} />
            <p className="text-sm font-light" style={{ color: MUTED }}>Looking up your orders…</p>
          </div>
        )}

        {/* Empty */}
        {orders !== null && orders.length === 0 && !error && (
          <div className="jw-rise text-center py-14">
            <Package size={30} strokeWidth={1.25} className="mx-auto mb-3" style={{ color: GOLD }} />
            <p className={`${serif.className} text-2xl`} style={{ color: CHOCOLATE }}>No orders found</p>
            <p className="text-sm mt-1 font-light" style={{ color: MUTED }}>Check the number and try again.</p>
          </div>
        )}

        {/* Orders */}
        {orders?.length > 0 && <Ornament delay=".2s" />}

        <div className="space-y-6">
          {orders?.map((o, idx) => {
            const statusStyle = STATUS_STYLES[o.status] || STATUS_STYLES.placed;
            return (
              <div
                key={o._id}
                className="jw-order jw-rise"
                style={{ background: '#fff', border: `1px solid ${CHAMPAGNE}`, '--d': `${0.15 + Math.min(idx, 6) * 0.12}s` }}
              >
                {/* Order header */}
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ background: CHAMPAGNE_WASH, borderBottom: `1px solid ${CHAMPAGNE}` }}
                >
                  <span className={`${serif.className} text-lg font-semibold`} style={{ color: BURGUNDY }}>
                    #{o.orderNumber}
                  </span>
                  <span
                    className="text-[11px] font-medium px-3 py-1 capitalize"
                    style={{ color: statusStyle.color, background: statusStyle.background, border: `1px solid ${statusStyle.border}` }}
                  >
                    {o.status}
                  </span>
                </div>

                <div className="p-4">
                  <div className="space-y-4 mb-4">
                    {o.items.map((it, i) => {
                      const reviewKey = `${o._id}-${it.product}`;
                      const alreadyReviewed = reviewedMap[o._id]?.has(String(it.product));
                      const canReview = o.status === 'delivered' && it.product && !it.isCombo;
                      const variantLabel = [it.sleeveType, it.zipType, it.pantOption?.name, it.shawlOption?.name]
                        .filter(Boolean)
                        .join(' · ');

                      return (
                        <div key={i}>
                          <div className="flex items-center gap-3">
                            <div
                              className="w-14 h-14 overflow-hidden shrink-0 relative"
                              style={{ background: CHAMPAGNE_WASH, border: `1px solid ${GOLD}`, padding: '2px' }}
                            >
                              <div className="relative w-full h-full">
                                {it.image && <Image src={it.image} alt={it.name} fill className="object-cover" />}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`${serif.className} text-lg font-medium leading-tight truncate`} style={{ color: CHOCOLATE }}>
                                {it.name}
                              </p>
                              <p className="text-xs mt-0.5 font-light" style={{ color: MUTED }}>
                                Qty {it.qty}{variantLabel ? ` · ${variantLabel}` : ''}
                              </p>
                            </div>
                            {canReview && (
                              alreadyReviewed ? (
                                <span className="flex items-center gap-1 text-xs shrink-0 font-medium" style={{ color: '#2F5D3A' }}>
                                  <CheckCircle2 size={13} strokeWidth={1.5} /> Reviewed
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setOpenReview(openReview === reviewKey ? null : reviewKey)}
                                  className="jw-star flex items-center gap-1.5 text-xs font-medium shrink-0 px-3 py-1.5"
                                  style={{ color: BURGUNDY, border: `1px solid ${GOLD}`, background: IVORY }}
                                >
                                  <Star size={13} strokeWidth={1.5} style={{ color: GOLD, fill: GOLD }} /> Rate
                                </button>
                              )
                            )}
                          </div>
                          {openReview === reviewKey && (
                            <ReviewForm
                              order={o}
                              item={it}
                              phone={phone.replace(/\D/g, '').slice(-10)}
                              onDone={() => markReviewed(o._id, it.product)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Total row */}
                  <div className="flex items-center justify-between pt-4" style={{ borderTop: `1px dashed ${GOLD}` }}>
                    <span className="text-sm font-light" style={{ color: MUTED }}>
                      {o.items.length} item{o.items.length > 1 ? 's' : ''}
                    </span>
                    <span className={`${serif.className} text-2xl font-semibold`} style={{ color: BURGUNDY }}>
                      {formatINR(o.total)}
                    </span>
                  </div>

                  {o.courier?.trackingId && (
                    <div
                      className="flex items-center gap-2 text-xs mt-3 px-3 py-2"
                      style={{ color: CHOCOLATE, background: CHAMPAGNE_WASH, border: `1px solid ${CHAMPAGNE}` }}
                    >
                      <Truck size={13} strokeWidth={1.5} style={{ color: BURGUNDY }} />
                      <span>{o.courier.partner} · <span className="font-mono">{o.courier.trackingId}</span></span>
                    </div>
                  )}

                  <p className="text-[11px] mt-3 font-light" style={{ color: MUTED }}>
                    Ordered on{' '}
                    {new Date(o.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}