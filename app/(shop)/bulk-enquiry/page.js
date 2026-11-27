'use client';

import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';

// Luxury theme: Royal Burgundy / Luxury Gold / Ivory / Dark Chocolate / Champagne
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const INK = '#2B1717';
const INK_SOFT = '#7A6763';
const CHAMPAGNE = '#E8D8B5';
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917330991987';

const FALLBACK_PRODUCTS = ['Necklaces', 'Earrings', 'Bangles', 'Rings', 'Other'];

const inputClass =
  'w-full px-4 py-3 text-sm bg-transparent outline-none transition-colors focus:border-[#650018]';

const inputStyle = { color: INK, border: `1px solid ${CHAMPAGNE}`, borderRadius: '2px' };

// Defined OUTSIDE the page component so it isn't re-created on every render
// (re-creating it caused inputs to lose focus after each keystroke).
function Field({ error, children }) {
  return (
    <div>
      {children}
      {error && (
        <p className="text-[11px] mt-1" style={{ color: '#B00020' }}>
          {error}
        </p>
      )}
    </div>
  );
}

export default function BulkEnquiryPage() {
  const [productTypes, setProductTypes] = useState(FALLBACK_PRODUCTS);
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    pincode: '',
    phone: '',
    product: '',
    quantity: '',
    message: '',
    agree: false,
  });
  const [errors, setErrors] = useState({});

  // Use the store's own categories as product types, if available
  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => {
        const names = (d.topLevel || []).map((c) => c.name).filter(Boolean);
        if (names.length) setProductTypes([...names, 'Other']);
      })
      .catch(() => {});
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email';
    if (!form.address.trim()) e.address = 'Please enter your address';
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = 'Enter a 6-digit pincode';
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, '').slice(-10)))
      e.phone = 'Enter a valid 10-digit phone number';
    if (!form.product) e.product = 'Select a product type';
    if (!form.quantity || Number(form.quantity) < 1) e.quantity = 'Enter the quantity required';
    if (!form.agree) e.agree = 'Please accept the Terms & Conditions';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;

    const lines = [
      '*MB Jewellery - Bulk Order Enquiry*',
      '',
      `*Name:* ${form.name.trim()}`,
      `*Email:* ${form.email.trim()}`,
      `*Phone:* ${form.phone.trim()}`,
      `*Address:* ${form.address.trim()}`,
      `*Pincode:* ${form.pincode.trim()}`,
      `*Product Type:* ${form.product}`,
      `*Quantity Required:* ${form.quantity}`,
    ];
    if (form.message.trim()) lines.push('', `*Message:* ${form.message.trim()}`);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <main style={{ background: IVORY }}>
      <div className="max-w-xl mx-auto px-4 py-10 sm:py-14">
        <p
          className="text-center text-[12px] uppercase mb-3"
          style={{ color: BURGUNDY, letterSpacing: '0.28em' }}
        >
          MB Jewellery
        </p>
        <h1
          className="text-[28px] sm:text-[36px] text-center leading-tight mb-4"
          style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}
        >
          Bulk Order Enquiry
        </h1>

        {/* Diamond ornament */}
        <div className="flex items-center justify-center gap-3 mb-6" aria-hidden="true">
          <span className="h-px w-12" style={{ background: GOLD }} />
          <svg width="10" height="10" viewBox="0 0 12 12" fill={GOLD}>
            <path d="M6 0l6 6-6 6-6-6z" />
          </svg>
          <span className="h-px w-12" style={{ background: GOLD }} />
        </div>

        <p className="text-center text-sm leading-relaxed mb-8" style={{ color: INK_SOFT }}>
          Planning a function, a gift order or stocking your own store? Fill in your details and
          we&apos;ll get back to you on WhatsApp.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="space-y-4 p-5 sm:p-8"
          style={{
            background: '#FFFFFF',
            border: `1px solid ${CHAMPAGNE}`,
            borderTop: `3px solid ${GOLD}`,
          }}
        >
          <Field error={errors.name}>
            <input
              className={inputClass}
              style={inputStyle}
              placeholder="Name*"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </Field>

          <Field error={errors.email}>
            <input
              type="email"
              className={inputClass}
              style={inputStyle}
              placeholder="Email*"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
          </Field>

          <Field error={errors.address}>
            <input
              className={inputClass}
              style={inputStyle}
              placeholder="Full Address*"
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
            />
          </Field>

          <Field error={errors.pincode}>
            <input
              inputMode="numeric"
              maxLength={6}
              className={inputClass}
              style={inputStyle}
              placeholder="Pincode*"
              value={form.pincode}
              onChange={(e) => update('pincode', e.target.value.replace(/\D/g, ''))}
            />
          </Field>

          <Field error={errors.phone}>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={13}
              className={inputClass}
              style={inputStyle}
              placeholder="Phone Number*"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value.replace(/[^\d+\s]/g, ''))}
            />
          </Field>

          <Field error={errors.product}>
            <select
              className={inputClass}
              style={{ ...inputStyle, color: form.product ? INK : INK_SOFT }}
              value={form.product}
              onChange={(e) => update('product', e.target.value)}
            >
              <option value="">Product Type*</option>
              {productTypes.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>

          <Field error={errors.quantity}>
            <input
              type="number"
              min="1"
              inputMode="numeric"
              className={inputClass}
              style={inputStyle}
              placeholder="Quantity Required*"
              value={form.quantity}
              onChange={(e) => update('quantity', e.target.value)}
            />
          </Field>

          <textarea
            rows={5}
            className={inputClass}
            style={inputStyle}
            placeholder="Message (designs, occasion, budget, delivery date)"
            value={form.message}
            onChange={(e) => update('message', e.target.value)}
          />

          <Field error={errors.agree}>
            <label className="flex items-start gap-2.5 text-[13px] cursor-pointer" style={{ color: INK }}>
              <input
                type="checkbox"
                className="mt-0.5 w-4 h-4 accent-[#650018] shrink-0"
                checked={form.agree}
                onChange={(e) => update('agree', e.target.checked)}
              />
              <span>I agree to the Terms &amp; Conditions and Privacy Policy.*</span>
            </label>
          </Field>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3.5 text-sm font-medium tracking-[1.5px] uppercase transition-opacity hover:opacity-90"
            style={{ background: BURGUNDY, color: GOLD, borderBottom: `2px solid ${GOLD}`, borderRadius: '2px' }}
          >
            <MessageCircle size={16} strokeWidth={1.75} />
            Submit
          </button>
        </form>
      </div>
    </main>
  );
}