'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import toast from 'react-hot-toast';
import { useCart, cartKey } from '@/components/CartContext';
import { formatINR } from '@/lib/utils';
import { INDIAN_STATES } from '@/lib/indianStates';

// Luxury theme: Royal Burgundy / Luxury Gold / Ivory / Dark Chocolate / Champagne
const BURGUNDY = '#650018';
const BURGUNDY_DARK = '#4A0012';
const BURGUNDY_DISABLED = '#B795A0'; // muted burgundy for disabled buttons
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const INK = '#2B1717';
const INK_SOFT = '#7A6763';
const CHAMPAGNE = '#E8D8B5';
const WASH = '#F1E8D3';
const FIELD_BG = '#FFFFFF';
const RUST = '#B0503A';          // kept as-is: errors need to read as warnings
const RUST_WASH = '#FBEAE6';
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

const inputClass =
  'mbck-input w-full text-sm outline-none transition-colors px-3.5 py-2.5';
const inputStyle = { border: `1px solid ${CHAMPAGNE}`, borderRadius: '3px', color: INK, background: FIELD_BG };

const sectionHeadClass = 'text-[11px] font-medium uppercase tracking-[0.18em] mb-4';

// Plain CSS animations (no extra packages). They switch off for people who
// have "reduce motion" enabled on their device.
const ANIMATIONS = `
@keyframes mbck-fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes mbck-slide-down { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: none; } }
@keyframes mbck-line-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes mbck-err { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
@keyframes mbck-pop { 0% { transform: scale(1); } 40% { transform: scale(1.1); color: ${GOLD}; } 100% { transform: scale(1); } }
@keyframes mbck-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
@keyframes mbck-shine { from { transform: translateX(-120%) skewX(-20deg); } to { transform: translateX(260%) skewX(-20deg); } }

.mbck-fade-up { animation: mbck-fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
.mbck-slide-down { animation: mbck-slide-down 0.4s ease both; }
.mbck-line { transform-origin: left; animation: mbck-line-grow 0.8s 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.mbck-err { animation: mbck-err 0.25s ease both; }
.mbck-pop { display: inline-block; animation: mbck-pop 0.4s ease; }
.mbck-pulse { animation: mbck-pulse 1.2s ease-in-out infinite; }

.mbck-input { transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.mbck-input:not([aria-invalid="true"]):focus { border-color: ${GOLD} !important; box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.22); }
.mbck-input[aria-invalid="true"]:focus { box-shadow: 0 0 0 3px rgba(176, 80, 58, 0.18); }

.mbck-btn { transition: transform 0.15s ease, background-color 0.2s ease, color 0.2s ease; }
.mbck-btn:not(:disabled):hover { background-color: ${CHAMPAGNE}; }
.mbck-btn:not(:disabled):active { transform: scale(0.96); }

.mbck-pay { transition: border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease; }
.mbck-pay:hover { border-color: ${GOLD}; }

.mbck-cta {
  position: relative;
  overflow: hidden;
  transition: transform 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
}
.mbck-cta:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(101, 0, 24, 0.28); background-color: ${BURGUNDY_DARK}; }
.mbck-cta:not(:disabled):active { transform: translateY(0) scale(0.99); }
.mbck-cta::after {
  content: '';
  position: absolute;
  top: 0; bottom: 0; left: 0;
  width: 35%;
  background: linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.4), transparent);
  transform: translateX(-120%) skewX(-20deg);
}
.mbck-cta:not(:disabled):hover::after { animation: mbck-shine 0.9s ease; }

@media (prefers-reduced-motion: reduce) {
  .mbck-fade-up, .mbck-slide-down, .mbck-line, .mbck-err, .mbck-pop, .mbck-pulse,
  .mbck-input, .mbck-btn, .mbck-pay, .mbck-cta, .mbck-cta::after { animation: none !important; transition: none !important; }
}
`;

// ---------- Validation ----------
const validators = {
  name: (v) => {
    const s = v.trim();
    if (!s) return 'Full name is required';
    if (s.length < 3) return 'Enter your full name';
    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(s)) return 'Name can only contain letters';
    return '';
  },
  phone: (v) => {
    if (!v) return 'Phone number is required';
    if (!/^\d+$/.test(v)) return 'Digits only';
    if (v.length !== 10) return 'Phone number must be exactly 10 digits';
    if (!/^[6-9]/.test(v)) return 'Enter a valid Indian mobile number (starts with 6–9)';
    if (/^(\d)\1{9}$/.test(v)) return 'Enter a valid phone number';
    return '';
  },
  email: (v) => {
    if (!v.trim()) return ''; // optional
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address';
  },
  line1: (v) => {
    const s = v.trim();
    if (!s) return 'Address is required';
    if (s.length < 5) return 'Address is too short';
    if (!/[A-Za-z0-9]/.test(s)) return 'Enter a valid address';
    return '';
  },
  city: (v) => {
    const s = v.trim();
    if (!s) return 'City is required';
    if (s.length < 2) return 'Enter a valid city';
    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(s)) return 'City can only contain letters';
    return '';
  },
  state: (v) => (v ? '' : 'Select your state'),
  pincode: (v) => {
    if (!v) return 'Pincode is required';
    if (!/^[1-9]\d{5}$/.test(v)) return 'Pincode must be exactly 6 digits';
    return '';
  },
};

// Strips non-digits, drops +91 / 91 / 0 prefix if pasted, caps at 10 digits
function cleanPhone(raw) {
  let d = raw.replace(/\D/g, '');
  if (d.length > 10 && d.startsWith('91')) d = d.slice(2);
  if (d.length > 10 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

function FormInput({ placeholder, type = 'text', value, onChange, onBlur, autoComplete, inputMode, maxLength, error }) {
  return (
    <div>
      <input
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        className={inputClass}
        style={{ ...inputStyle, borderColor: error ? RUST : CHAMPAGNE }}
      />
      {error && <p className="mbck-err text-[11px] mt-1" style={{ color: RUST }}>{error}</p>}
    </div>
  );
}

export default function CheckoutPage() {
  const { items, subtotal, totalPieces, clearCart, updateQty, removeItem, setItemStock } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    line1: '', line2: '', city: '', state: '', pincode: '', landmark: ''
  });
  const [touched, setTouched] = useState({});

  // Coupon: `coupon` is what the user types, `appliedCoupon` is only set
  // after the server confirms the code is valid.
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [discount, setDiscount] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [checkingStock, setCheckingStock] = useState(false);

  const [shipping, setShipping] = useState(null);
  const [freeShippingAbove, setFreeShippingAbove] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [deliverable, setDeliverable] = useState(true);

  const discountedSubtotal = subtotal - discount;
  const total = shipping !== null ? Math.round(discountedSubtotal + shipping) : null;

  // Validation state
  const errors = useMemo(() => {
    const e = {};
    Object.keys(validators).forEach((k) => { e[k] = validators[k](form[k] || ''); });
    return e;
  }, [form]);

  const isFormValid = Object.values(errors).every((m) => !m);

  const touch = (field) => setTouched((t) => ({ ...t, [field]: true }));
  const err = (field) => (touched[field] ? errors[field] : '');

  // Physical pieces across the cart (fallback weight only).
  const totalQty = totalPieces;

  // Lines sent to the shipping API. The server looks up each product's / combo's
  // weight from the database, so only identifiers + quantities are sent.
  const shippingItems = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        comboId: i.comboId,
        isCombo: i.isCombo || false,
        qty: i.qty,
        packDetails: i.packDetails,
      })),
    [items]
  );

  const fetchShipping = useCallback(async () => {
    setShippingLoading(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subtotal: discountedSubtotal,
          totalQty,
          state: form.state,
          items: shippingItems
        })
      });
      const data = await res.json();
      if (res.ok) {
        setShipping(data.shippingCost);
        setFreeShippingAbove(data.freeShippingAbove);
        setDeliverable(data.deliverable !== false);
      } else {
        toast.error(data.error || 'Could not calculate shipping');
      }
    } catch {
      toast.error('Could not calculate shipping');
    } finally {
      setShippingLoading(false);
    }
  }, [discountedSubtotal, totalQty, form.state, shippingItems]);

  useEffect(() => { fetchShipping(); }, [fetchShipping]);

  function update(field, value) {
    if (field === 'phone') value = cleanPhone(value);
    if (field === 'pincode') value = value.replace(/\D/g, '').slice(0, 6);
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function applyCoupon(codeArg) {
    const code = (typeof codeArg === 'string' ? codeArg : coupon).trim();
    if (!code) { toast.error('Enter a coupon code'); return; }

    setApplyingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal })
      });
      const data = await res.json();
      if (data.valid) {
        setDiscount(data.discount);
        setAppliedCoupon(code.toUpperCase());
        setCoupon(code.toUpperCase());
        toast.success(data.message);
      } else {
        setDiscount(0);
        setAppliedCoupon('');
        toast.error(data.message || 'Invalid coupon');
      }
    } catch {
      toast.error('Could not apply coupon, please try again');
    } finally {
      setApplyingCoupon(false);
    }
  }

  function removeCoupon() {
    setDiscount(0);
    setAppliedCoupon('');
    setCoupon('');
  }

  // If the cart changes after a coupon is applied, re-check it so the
  // discount never goes stale (min order value, percent amount, etc.).
  useEffect(() => {
    if (appliedCoupon) applyCoupon(appliedCoupon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  async function validateStockBeforeOrder() {
    setCheckingStock(true);
    try {
      const res = await fetch('/api/cart/validate-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            size: i.size,
            qty: i.qty,
            name: i.name,
            isCombo: i.isCombo || false,
            comboId: i.comboId,
            packKey: i.packKey,
            packDetails: i.packDetails,
            sleeveType: i.sleeveType,
            zipType: i.zipType,
            pantOption: i.pantOption,
            shawlOption: i.shawlOption,
          })),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Could not verify stock, please try again');
        return false;
      }

      if (data.valid) return true;

      data.issues.forEach((issue) => {
        const key = cartKey(issue);
        if (issue.reason === 'unavailable' || issue.reason === 'out_of_stock') {
          toast.error(`${issue.name || 'An item'} is out of stock and was removed from your cart`);
          removeItem(key);
        } else if (issue.reason === 'insufficient_stock') {
          toast.error(`Only ${issue.availableStock} left of ${issue.name || 'an item'} — quantity adjusted`);
          updateQty(key, issue.availableStock);
          setItemStock(key, issue.availableStock);
        }
      });

      return false;
    } catch {
      toast.error('Could not verify stock, please try again');
      return false;
    } finally {
      setCheckingStock(false);
    }
  }

  async function placeOrder() {
    if (!isFormValid) {
      setTouched({ name: true, phone: true, email: true, line1: true, city: true, state: true, pincode: true });
      const firstError = Object.values(errors).find(Boolean);
      toast.error(firstError || 'Please fix the highlighted fields');
      return;
    }
    if (!deliverable) { toast.error(`Sorry, we don't deliver to ${form.state} yet`); return; }
    if (items.length === 0) { toast.error('Your cart is empty'); return; }
    if (shipping === null) { toast.error('Shipping is still being calculated, please wait'); return; }

    setSubmitting(true);

    const stockOk = await validateStockBeforeOrder();
    if (!stockOk) {
      setSubmitting(false);
      return;
    }

    const orderItems = items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      size: i.size,
      sleeveType: i.sleeveType || '',
      zipType: i.zipType || '',
      pantOption: i.pantOption,
      shawlOption: i.shawlOption,
      qty: i.qty,
      isCombo: i.isCombo || false,
      comboId: i.comboId,
      // Color-pack: server uses packSize + colors to verify pieces, stock and price.
      ...(i.packDetails ? { packDetails: i.packDetails } : {}),
    }));

    // Send trimmed values to the server
    const cleanForm = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      line1: form.line1.trim(),
      line2: form.line2.trim(),
      city: form.city.trim(),
      landmark: form.landmark.trim(),
    };

    try {
      if (paymentMethod === 'razorpay') {
        // Server recomputes the total (shipping from DB-derived weights
        // and the delivery state) and stashes the order payload so the
        // webhook can create the order even if this tab closes early.
        // `expectedTotal` is only a safety check: on mismatch the server
        // answers 409 and the Razorpay popup never opens.
        const orderRes = await fetch('/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItems,
            customer: { name: cleanForm.name, phone: cleanForm.phone, email: cleanForm.email },
            shippingAddress: cleanForm,
            couponCode: appliedCoupon,
            expectedTotal: total
          })
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          toast.error(orderData.error || 'Payment gateway error');
          if (orderRes.status === 409) fetchShipping();
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.order.amount,
          currency: 'INR',
          name: 'MB Jewellery',
          order_id: orderData.order.id,
          prefill: { name: cleanForm.name, contact: cleanForm.phone, email: cleanForm.email },
          theme: { color: BURGUNDY },
          handler: async function (response) {
            // Fast path — if this fails or never runs, the webhook creates
            // the same order server-side. /api/orders is idempotent on
            // razorpayOrderId, so this is always safe to call.
            const finalRes = await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                items: orderItems,
                customer: { name: cleanForm.name, phone: cleanForm.phone, email: cleanForm.email },
                shippingAddress: cleanForm,
                couponCode: appliedCoupon,
                paymentMethod: 'razorpay',
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              })
            });
            const finalData = await finalRes.json();
            if (finalRes.ok) {
              clearCart();
              router.push(`/order-success/${finalData.order._id}`);
            } else {
              toast.error(
                `Payment received — confirming your order. If it doesn't appear shortly, contact support with payment ID ${response.razorpay_payment_id}.`,
                { duration: 8000 }
              );
              clearCart();
              router.push('/');
            }
            setSubmitting(false);
          },
          modal: { ondismiss: () => setSubmitting(false) }
        });
        rzp.open();
      } else {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItems,
            customer: { name: cleanForm.name, phone: cleanForm.phone, email: cleanForm.email },
            shippingAddress: cleanForm,
            couponCode: appliedCoupon,
            paymentMethod: 'cod'
          })
        });
        const data = await res.json();
        if (res.ok) { clearCart(); router.push(`/order-success/${data.order._id}`); }
        else { toast.error(data.error || 'Could not place order'); }
        setSubmitting(false);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  const placeOrderDisabled =
    submitting || shippingLoading || checkingStock || applyingCoupon ||
    shipping === null || !deliverable || !isFormValid;

  // Only show the "add ₹X more for free shipping" banner when a free-shipping
  // threshold applies (> 0, already resolved for the chosen state) and the
  // customer hasn't reached it.
  const amountToFreeShipping =
    freeShippingAbove !== null && freeShippingAbove > 0
      ? freeShippingAbove - discountedSubtotal
      : 0;
  const showFreeShippingBanner =
    deliverable && shipping !== null && shipping > 0 && amountToFreeShipping > 0;

  const applyDisabled = applyingCoupon || !coupon.trim();

  return (
    <div style={{ background: IVORY }}>
      <style>{ANIMATIONS}</style>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 sm:py-14">
        <h1 className="mbck-fade-up text-[26px] sm:text-[32px]" style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}>
          Checkout
        </h1>
        <div className="mbck-line h-[2px] w-14 mt-3 mb-7" style={{ background: GOLD }} />

        {showFreeShippingBanner && (
          <div
            className="mbck-slide-down text-xs py-2.5 px-4 mb-6"
            style={{ background: WASH, color: INK_SOFT, borderRadius: '3px', borderLeft: `3px solid ${GOLD}` }}
          >
            Add <strong style={{ color: BURGUNDY }}>{formatINR(amountToFreeShipping)}</strong> more to get{' '}
            <strong style={{ color: BURGUNDY }}>free shipping</strong>
          </div>
        )}

        {!deliverable && form.state && (
          <div
            className="mbck-slide-down text-xs py-2.5 px-4 mb-6"
            style={{ background: RUST_WASH, color: RUST, borderRadius: '3px' }}
          >
            Sorry, we don&apos;t deliver to <strong>{form.state}</strong> yet. Please choose another state.
          </div>
        )}

        <div className="flex flex-col gap-8 sm:grid sm:grid-cols-2 sm:gap-12">

          <div className="mbck-fade-up" style={{ animationDelay: '0.1s' }}>
            <p className={sectionHeadClass} style={{ color: BURGUNDY }}>Shipping Details</p>
            <div className="space-y-3">
              <FormInput
                placeholder="Full Name *"
                autoComplete="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                onBlur={() => touch('name')}
                error={err('name')}
              />
              <FormInput
                placeholder="Phone Number (10 digits) *"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                onBlur={() => touch('phone')}
                error={err('phone')}
              />
              <FormInput
                placeholder="Email (optional)"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                onBlur={() => touch('email')}
                error={err('email')}
              />
              <FormInput
                placeholder="Address Line 1 *"
                autoComplete="address-line1"
                value={form.line1}
                onChange={(e) => update('line1', e.target.value)}
                onBlur={() => touch('line1')}
                error={err('line1')}
              />
              <FormInput
                placeholder="Address Line 2"
                autoComplete="address-line2"
                value={form.line2}
                onChange={(e) => update('line2', e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  placeholder="City *"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                  onBlur={() => touch('city')}
                  error={err('city')}
                />
                <div>
                  <select
                    autoComplete="address-level1"
                    value={form.state}
                    onChange={(e) => update('state', e.target.value)}
                    onBlur={() => touch('state')}
                    aria-invalid={Boolean(err('state'))}
                    className={inputClass}
                    style={{
                      ...inputStyle,
                      borderColor: err('state') ? RUST : CHAMPAGNE,
                      color: form.state ? INK : INK_SOFT,
                    }}
                  >
                    <option value="">State *</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {err('state') && (
                    <p className="mbck-err text-[11px] mt-1" style={{ color: RUST }}>{err('state')}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  placeholder="Pincode (6 digits) *"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  value={form.pincode}
                  onChange={(e) => update('pincode', e.target.value)}
                  onBlur={() => touch('pincode')}
                  error={err('pincode')}
                />
                <FormInput
                  placeholder="Landmark"
                  value={form.landmark}
                  onChange={(e) => update('landmark', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-8">

            <div className="mbck-fade-up" style={{ animationDelay: '0.2s' }}>
              <p className={sectionHeadClass} style={{ color: BURGUNDY }}>Order Summary</p>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {items.map((i, idx) => (
                  <div
                    key={idx}
                    className="mbck-fade-up flex justify-between text-sm py-1 gap-2"
                    style={{ color: INK_SOFT, animationDelay: `${0.25 + Math.min(idx, 6) * 0.06}s` }}
                  >
                    <span className="truncate">
                      {i.name}
                      {[i.color, i.packDetails ? '' : i.size].filter(Boolean).length > 0
                        ? ` (${[i.color, i.packDetails ? '' : i.size].filter(Boolean).join('/')})`
                        : ''}
                      {' '}×{i.qty}
                      {i.isCombo && i.pieces > 1 ? ` · ${i.qty * i.pieces} pcs` : ''}
                    </span>
                    <span className="shrink-0" style={{ color: INK }}>{formatINR(i.price * i.qty)}</span>
                  </div>
                ))}
              </div>

              {/* Coupon: user types the code, then applies it */}
              <div className="mt-4">
                <div className="flex gap-2">
                  <input
                    placeholder="Coupon code"
                    value={coupon}
                    disabled={Boolean(appliedCoupon) || applyingCoupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && !appliedCoupon && applyCoupon()}
                    autoCapitalize="characters"
                    className={`${inputClass} flex-1 uppercase`}
                    style={{ ...inputStyle, opacity: appliedCoupon ? 0.7 : 1 }}
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="mbck-btn px-4 text-sm shrink-0"
                      style={{ border: `1px solid ${CHAMPAGNE}`, color: INK_SOFT, background: FIELD_BG, borderRadius: '3px' }}
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => applyCoupon()}
                      disabled={applyDisabled}
                      className="mbck-btn px-4 text-sm shrink-0 disabled:cursor-not-allowed"
                      style={{
                        border: `1px solid ${applyDisabled ? BURGUNDY_DISABLED : BURGUNDY}`,
                        color: applyDisabled ? BURGUNDY_DISABLED : BURGUNDY,
                        background: FIELD_BG,
                        borderRadius: '3px',
                      }}
                    >
                      {applyingCoupon ? 'Applying…' : 'Apply'}
                    </button>
                  )}
                </div>
                {appliedCoupon && (
                  <p key={appliedCoupon} className="mbck-pop text-xs mt-1.5" style={{ color: BURGUNDY }}>
                    {appliedCoupon} applied. You saved {formatINR(discount)}
                  </p>
                )}
              </div>

              <div style={{ height: '1px', background: CHAMPAGNE }} className="my-4" />

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between" style={{ color: INK_SOFT }}>
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="mbck-slide-down flex justify-between" style={{ color: BURGUNDY }}>
                    <span>Discount{appliedCoupon ? ` (${appliedCoupon})` : ''}</span>
                    <span>−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between" style={{ color: INK_SOFT }}>
                  <span>Shipping</span>
                  <span>
                    {!deliverable
                      ? <span style={{ color: RUST }}>Not available for {form.state}</span>
                      : shippingLoading
                        ? <span className="mbck-pulse" style={{ color: INK_SOFT }}>Calculating…</span>
                        : shipping === 0
                          ? <span style={{ color: BURGUNDY }}>Free</span>
                          : shipping !== null
                            ? formatINR(shipping)
                            : <span style={{ color: INK_SOFT, opacity: 0.6 }}>—</span>
                    }
                  </span>
                </div>
              </div>

              <div className="flex justify-between mt-3 pt-3 text-base" style={{ borderTop: `1px solid ${CHAMPAGNE}` }}>
                <span style={{ color: INK }}>Total</span>
                <span key={`tot-${total}-${deliverable}`} className="mbck-pop text-lg" style={{ color: BURGUNDY, fontFamily: FONT_SERIF }}>
                  {deliverable && total !== null ? formatINR(total) : '—'}
                </span>
              </div>
            </div>

            <div className="mbck-fade-up" style={{ animationDelay: '0.3s' }}>
              <p className={sectionHeadClass} style={{ color: BURGUNDY }}>Payment Method</p>
              <label
                className="mbck-pay flex items-center gap-3 text-sm cursor-pointer px-4 py-3"
                style={{
                  color: INK,
                  background: FIELD_BG,
                  borderRadius: '3px',
                  border: `1px solid ${paymentMethod === 'razorpay' ? GOLD : CHAMPAGNE}`,
                  boxShadow: paymentMethod === 'razorpay' ? '0 0 0 3px rgba(212, 175, 55, 0.15)' : 'none',
                }}
              >
                <input
                  type="radio"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="w-4 h-4"
                  style={{ accentColor: BURGUNDY }}
                />
                Pay Online (Cards / UPI / Netbanking)
              </label>
            </div>

            <button
              onClick={placeOrder}
              disabled={placeOrderDisabled}
              className={`mbck-cta mbck-fade-up w-full py-3.5 text-sm font-medium tracking-[1px] disabled:cursor-not-allowed ${
                submitting || checkingStock ? 'mbck-pulse' : ''
              }`}
              style={{
                background: placeOrderDisabled ? BURGUNDY_DISABLED : BURGUNDY,
                color: placeOrderDisabled ? IVORY : GOLD,
                borderRadius: '3px',
                borderBottom: `2px solid ${placeOrderDisabled ? BURGUNDY_DISABLED : GOLD}`,
                animationDelay: '0.4s',
              }}
            >
              {submitting
                ? (checkingStock ? 'Checking stock…' : 'Placing Order…')
                : !isFormValid
                  ? 'Complete shipping details'
                  : !deliverable
                    ? 'Not deliverable to this state'
                    : shippingLoading
                      ? 'Calculating shipping…'
                      : total !== null
                        ? `Place Order — ${formatINR(total)}`
                        : 'Place Order'
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}