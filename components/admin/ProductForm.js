'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Plus, Trash2, Upload, Loader2, X } from 'lucide-react';
import { INDIAN_STATES } from '@/lib/indianStates';

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CARD = '#FFFCF5';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const WASH = '#F1E7CE';
const MUTED = '#7A6258';
const DISABLED_BG = '#EFE6D0';

const PURITY_SUGGESTIONS = [
  '925 Sterling Silver',
  '24K Gold',
  '22K Gold',
  '18K Gold',
  '14K Gold',
  'Gold Plated',
  'Rose Gold Plated',
  'Rhodium Plated',
  'Oxidised',
];

function emptySize() {
  // price '' = "use the variant price"
  return { size: '', stock: 0, sku: '', price: '' };
}

function emptyVariant() {
  return {
    color: '',
    colorHex: '#D4AF37',
    images: [''],
    price: '',
    compareAtPrice: '',
    purity: '',
    netWeight: '',
    sizes: [emptySize()],
  };
}

function normalizeSizeChart(value) {
  if (Array.isArray(value)) return value;
  if (value) return [value]; // backward-compat with the old single-string field
  return [];
}

// Existing products may have missing optional fields — show them as blank inputs.
function normalizeVariants(variants) {
  return (variants || []).map((v) => ({
    ...v,
    purity: v.purity ?? '',
    netWeight: v.netWeight > 0 ? v.netWeight : '',
    sizes: (v.sizes || []).map((s) => ({ ...s, price: s.price ?? '' })),
  }));
}

const css = `
  .pf-rise { opacity:0; transform:translateY(12px); animation: pfRise .6s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d,0s); }
  .pf-pop { animation: pfPop .45s cubic-bezier(.2,.7,.2,1); }
  .pf-glint { animation: pfGlint 3.4s ease-in-out infinite; transform-box: fill-box; transform-origin:center; }

  .pf-card { background:${CARD}; border:1px solid ${CHAMPAGNE}; border-top:2px solid ${GOLD}; padding:20px; margin-bottom:16px; }
  .pf-head { font-family: var(--font-display), serif; font-size:22px; font-weight:600; color:${CHOCOLATE}; display:flex; align-items:center; gap:8px; }
  .pf-label { font-size:12px; font-weight:500; color:${MUTED}; }
  .pf-hint { font-size:12px; color:${MUTED}; font-weight:300; }

  .pf-input { width:100%; margin-top:4px; padding:9px 12px; font-size:14px; color:${CHOCOLATE}; background:${IVORY}; border:1px solid ${CHAMPAGNE}; outline:none; transition: border-color .25s ease, box-shadow .25s ease, background .25s ease; }
  .pf-input:hover { border-color:${GOLD}; }
  .pf-input:focus { border-color:${BURGUNDY}; background:#fff; box-shadow:0 0 0 3px rgba(212,175,55,.35); }
  .pf-input:disabled { background:${DISABLED_BG}; color:${MUTED}; cursor:not-allowed; }
  .pf-flat { margin-top:0; }

  .pf-btn-outline { display:inline-flex; align-items:center; gap:4px; padding:7px 14px; font-size:14px; font-weight:500; color:${BURGUNDY}; background:transparent; border:1px solid ${BURGUNDY}; cursor:pointer; transition: background .3s ease, color .3s ease; }
  .pf-btn-outline:hover { background:${BURGUNDY}; color:${CHAMPAGNE}; }
  .pf-link { font-size:12px; font-weight:500; color:${BURGUNDY}; cursor:pointer; transition: color .2s ease; }
  .pf-link:hover { color:${GOLD}; }
  .pf-icon { color:${MUTED}; cursor:pointer; flex-shrink:0; transition: color .2s ease, transform .2s ease; }
  .pf-icon:hover { color:${BURGUNDY}; transform:scale(1.15); }

  .pf-check { display:flex; align-items:center; gap:6px; font-size:14px; color:${CHOCOLATE}; cursor:pointer; }
  .pf-check input { accent-color:${BURGUNDY}; width:15px; height:15px; }

  .pf-slot { position:relative; overflow:hidden; width:48px; height:48px; flex-shrink:0; display:flex; align-items:center; justify-content:center; cursor:pointer; background:${WASH}; border:1.5px dashed ${GOLD}; color:${BURGUNDY}; transition: background .3s ease, border-color .3s ease, transform .3s ease; }
  .pf-slot:hover { background:${CHAMPAGNE}; border-color:${BURGUNDY}; transform:scale(1.04); }

  .pf-submit { position:relative; overflow:hidden; padding:12px 32px; font-size:14px; font-weight:500; letter-spacing:.02em; color:${CHAMPAGNE}; background:${BURGUNDY}; border:1px solid ${GOLD}; cursor:pointer; transition: transform .25s ease, box-shadow .3s ease, opacity .2s; }
  .pf-submit:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 12px 24px -14px rgba(101,0,24,.7); }
  .pf-submit:disabled { cursor:not-allowed; opacity:.6; }
  .pf-submit::after { content:''; position:absolute; top:0; bottom:0; left:-60%; width:40%; pointer-events:none; background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent); transform:skewX(-20deg); animation: pfSheen 5s ease-in-out 2s infinite; }
  .pf-bar { position:sticky; bottom:0; z-index:20; margin:0 -16px; padding:14px 16px; background:rgba(248,243,233,.92); backdrop-filter:blur(6px); border-top:1px solid ${GOLD}; }
  :where(.pf input, .pf select, .pf textarea, .pf button):focus-visible { outline:2px solid ${GOLD}; outline-offset:2px; }

  @keyframes pfRise { to { opacity:1; transform:none; } }
  @keyframes pfPop { from { opacity:0; transform:translateY(10px) scale(.98); } to { opacity:1; transform:none; } }
  @keyframes pfGlint { 0%,100% { opacity:.25; transform:scale(.5) rotate(0); } 50% { opacity:1; transform:scale(1) rotate(45deg); } }
  @keyframes pfSheen { 0%,70% { left:-60%; } 100% { left:140%; } }

  @media (prefers-reduced-motion: reduce) {
    .pf-rise, .pf-pop { animation:none; opacity:1; transform:none; }
    .pf-glint, .pf-submit::after { animation:none; }
    .pf-input, .pf-btn-outline, .pf-link, .pf-icon, .pf-slot, .pf-submit { transition:none; }
  }
`;

function Glint({ size = 11 }) {
  return (
    <svg className="pf-glint" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={GOLD} />
    </svg>
  );
}

function SectionHead({ children }) {
  return (
    <h2 className="pf-head">
      {children}
      <Glint />
    </h2>
  );
}

function ImageSlot({ value, onChange, onRemove, showRemove }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange(data.url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-2 mb-2">
      <div
        className="pf-slot"
        role="button"
        tabIndex={0}
        aria-label="Upload image"
        onClick={() => !uploading && fileRef.current?.click()}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !uploading) { e.preventDefault(); fileRef.current?.click(); } }}
      >
        {value ? (
          <img src={value} alt="" className="pf-pop w-full h-full object-cover" />
        ) : uploading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Upload size={14} />
        )}
        {uploading && value && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(248,243,233,0.75)' }}>
            <Loader2 size={14} className="animate-spin" />
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      <input
        placeholder="https://... or click thumbnail to upload"
        className="pf-input pf-flat flex-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      {showRemove && (
        <button type="button" onClick={onRemove} className="pf-icon" aria-label="Remove image">
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export default function ProductForm({ initial, productId }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(() => {
    const base = initial || {
      name: '', slug: '', sku: '', description: '', category: '', material: '', tags: [], weight: '',
      variants: [emptyVariant()],
      sizeChart: [],
      freeShipping: false,
      freeShippingStates: [],
      isBestSeller: false, isTopSeller: false, isActiveSeller: true, isFeatured: false, isActive: true,
      isReadyToShip: false,
    };
    return {
      ...base,
      // legacy products stored this as `fabric`
      material: base.material ?? base.fabric ?? '',
      weight: base.weight > 0 ? base.weight : '',
      variants: normalizeVariants(base.variants),
      sizeChart: normalizeSizeChart(base.sizeChart),
      freeShipping: !!base.freeShipping,
      freeShippingStates: base.freeShippingStates || [],
    };
  });
  const [saving, setSaving] = useState(false);
  // 'off' | 'all' (free in every state) | 'states' (free only in the ticked states)
  const [shipMode, setShipMode] = useState(() =>
    initial?.freeShipping ? 'all' : initial?.freeShippingStates?.length ? 'states' : 'off'
  );
  const [sizeChartUploading, setSizeChartUploading] = useState(false);
  const sizeChartFileRef = useRef();

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d.categories || []));
  }, []);

  function update(field, value) { setForm((f) => ({ ...f, [field]: value })); }

  function toggleArrayValue(field, value) {
    setForm((f) => {
      const current = f[field] || [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...f, [field]: next };
    });
  }

  function updateVariant(idx, field, value) {
    setForm((f) => { const v = [...f.variants]; v[idx] = { ...v[idx], [field]: value }; return { ...f, variants: v }; });
  }

  function updateVariantImage(vIdx, imgIdx, value) {
    setForm((f) => {
      const variants = [...f.variants];
      const images = [...variants[vIdx].images];
      images[imgIdx] = value;
      variants[vIdx] = { ...variants[vIdx], images };
      return { ...f, variants };
    });
  }

  function removeVariantImage(vIdx, imgIdx) {
    setForm((f) => {
      const variants = [...f.variants];
      const images = variants[vIdx].images.filter((_, i) => i !== imgIdx);
      variants[vIdx] = { ...variants[vIdx], images: images.length ? images : [''] };
      return { ...f, variants };
    });
  }

  function addVariantImage(vIdx) {
    setForm((f) => {
      const variants = [...f.variants];
      variants[vIdx] = { ...variants[vIdx], images: [...variants[vIdx].images, ''] };
      return { ...f, variants };
    });
  }

  function updateSize(vIdx, sIdx, field, value) {
    setForm((f) => {
      const variants = [...f.variants];
      const sizes = [...variants[vIdx].sizes];
      sizes[sIdx] = { ...sizes[sIdx], [field]: value };
      variants[vIdx] = { ...variants[vIdx], sizes };
      return { ...f, variants };
    });
  }

  function addSize(vIdx) {
    setForm((f) => {
      const variants = [...f.variants];
      variants[vIdx] = { ...variants[vIdx], sizes: [...variants[vIdx].sizes, emptySize()] };
      return { ...f, variants };
    });
  }

  function removeSize(vIdx, sIdx) {
    setForm((f) => {
      const variants = [...f.variants];
      variants[vIdx] = { ...variants[vIdx], sizes: variants[vIdx].sizes.filter((_, i) => i !== sIdx) };
      return { ...f, variants };
    });
  }

  function addVariant() { setForm((f) => ({ ...f, variants: [...f.variants, emptyVariant()] })); }
  function removeVariant(idx) { setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== idx) })); }

  // Size chart — supports multiple images. Selecting several files at once
  // uploads each in turn and appends every resulting URL to the array.
  async function handleSizeChartFilesChange(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setSizeChartUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');
        uploaded.push(data.url);
      }
      setForm((f) => ({ ...f, sizeChart: [...(f.sizeChart || []), ...uploaded] }));
      toast.success(`${uploaded.length} size chart image${uploaded.length > 1 ? 's' : ''} uploaded`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSizeChartUploading(false);
      e.target.value = '';
    }
  }

  function removeSizeChartImage(idx) {
    setForm((f) => ({ ...f, sizeChart: (f.sizeChart || []).filter((_, i) => i !== idx) }));
  }

  async function submit(e) {
    e.preventDefault();

    if (shipMode === 'states' && (form.freeShippingStates || []).length === 0) {
      toast.error('Select at least one state for free shipping, or choose another option');
      return;
    }

    setSaving(true);
    // Note: sku is intentionally omitted — it's auto-generated/managed server-side
    // based on the product's category (see /api/products and /api/products/[id]).
    const payload = {
      ...form,
      weight: Math.max(0, Number(form.weight) || 0), // shipping grams, manual entry
      sizeChart: form.sizeChart || [],
      // Free shipping: everywhere, or only in the selected states
      freeShipping: shipMode === 'all',
      freeShippingStates: shipMode === 'states' ? (form.freeShippingStates || []) : [],
      variants: form.variants.map((v) => ({
        ...v,
        price: Number(v.price),
        compareAtPrice: Number(v.compareAtPrice) || 0,
        purity: (v.purity || '').trim(),
        netWeight: Math.max(0, Number(v.netWeight) || 0),
        images: v.images.filter(Boolean),
        sizes: v.sizes.map((s) => ({
          ...s,
          stock: Number(s.stock),
          // blank = use the variant price
          price: s.price === '' || s.price == null ? null : Number(s.price),
        })),
      })),
    };
    delete payload.sku;
    delete payload.fabric; // legacy field name

    const url = productId ? `/api/products/${productId}` : '/api/products';
    const method = productId ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      toast.success(productId ? 'Product updated' : 'Product created');
      router.push('/admin/products');
    } else {
      toast.error(data.error || 'Something went wrong');
    }
  }

  return (
    <form onSubmit={submit} className="pf space-y-6" style={{ color: CHOCOLATE }}>
      <style>{css}</style>

      {/* Basic Info Card */}
      <div className="pf-card pf-rise">
        <SectionHead>Product details</SectionHead>
        <div style={{ height: '1px', background: CHAMPAGNE, margin: '12px 0 16px' }} />
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="pf-label">Product Name *</label>
            <input required className="pf-input" value={form.name} onChange={(e) => update('name', e.target.value)} />
          </div>
          <div>
            <label className="pf-label">SKU</label>
            <input
              disabled
              readOnly
              className="pf-input"
              value={form.sku || 'Auto-generated from category on save'}
              title="SKU is generated automatically from the product's category"
            />
          </div>
          <div>
            <label className="pf-label">Category *</label>
            <select required className="pf-input" value={form.category?._id || form.category} onChange={(e) => update('category', e.target.value)}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="pf-label">Material</label>
            <input placeholder="e.g. Brass, Sterling Silver, Alloy" className="pf-input" value={form.material} onChange={(e) => update('material', e.target.value)} />
          </div>
          <div>
            <label className="pf-label">Tags (comma separated)</label>
            <input
              className="pf-input"
              value={Array.isArray(form.tags) ? form.tags.join(', ') : ''}
              onChange={(e) => update('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
            />
          </div>
          <div>
            <label className="pf-label">Shipping weight (grams)</label>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="e.g. 45 (packed weight of one piece)"
              className="pf-input"
              value={form.weight ?? ''}
              onChange={(e) => update('weight', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="pf-label">Description</label>
            <textarea className="pf-input" style={{ resize: 'vertical' }} rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} />
          </div>

          {/* Size chart — one or more images. If left empty, the storefront
              falls back to this product's category size chart. */}
          <div className="sm:col-span-2">
            <label className="pf-label">
              Size Chart{' '}
              <span style={{ fontWeight: 300 }}>
                (optional. Ring / bangle sizing guide shown as a gallery on the product page; falls back to the category's size chart if left empty)
              </span>
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 mt-2">
              {(form.sizeChart || []).map((url, idx) => (
                <div key={idx} className="pf-pop relative aspect-square overflow-hidden" style={{ border: `1px solid ${GOLD}` }}>
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeSizeChartImage(idx)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(43,23,23,0.75)', color: IVORY }}
                    aria-label="Remove size chart image"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={sizeChartUploading}
                onClick={() => sizeChartFileRef.current?.click()}
                className="pf-slot aspect-square disabled:opacity-50"
                style={{ width: 'auto', height: 'auto', flexDirection: 'column', gap: '4px' }}
              >
                {sizeChartUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                <span style={{ fontSize: '10px' }}>{sizeChartUploading ? 'Uploading…' : 'Add'}</span>
              </button>
            </div>
            <input ref={sizeChartFileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleSizeChartFilesChange} />
          </div>

          {/* Free shipping: whole product, or only for selected states */}
          <div className="sm:col-span-2">
            <label className="pf-label">Free Shipping</label>
            <div className="flex flex-wrap gap-4 mt-2">
              {[
                ['off', 'Normal shipping'],
                ['all', 'Free in all states'],
                ['states', 'Free only in selected states'],
              ].map(([val, text]) => (
                <label key={val} className="pf-check">
                  <input type="radio" name="freeShippingMode" checked={shipMode === val} onChange={() => setShipMode(val)} />
                  {text}
                </label>
              ))}
            </div>

            {shipMode === 'states' && (
              <div className="pf-pop mt-3">
                <div className="flex gap-4 mb-2">
                  <button type="button" className="pf-link" onClick={() => update('freeShippingStates', [...INDIAN_STATES])}>Select all</button>
                  <button type="button" className="pf-link" style={{ color: MUTED }} onClick={() => update('freeShippingStates', [])}>Clear</button>
                  <span className="pf-hint">{(form.freeShippingStates || []).length} selected</span>
                </div>
                <div className="grid sm:grid-cols-3 gap-x-4 gap-y-1.5 p-3 overflow-y-auto" style={{ border: `1px solid ${CHAMPAGNE}`, background: IVORY, maxHeight: '180px' }}>
                  {INDIAN_STATES.map((st) => (
                    <label key={st} className="pf-check">
                      <input type="checkbox" checked={(form.freeShippingStates || []).includes(st)} onChange={() => toggleArrayValue('freeShippingStates', st)} />
                      {st}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <p className="pf-hint" style={{ fontSize: '11px', marginTop: '6px' }}>
              A free-shipping product adds no weight to the shipping charge. If every item in the cart ships free, shipping is ₹0.
            </p>
          </div>

          {/* Toggles */}
          <div className="sm:col-span-2 flex flex-wrap gap-4 pt-2" style={{ borderTop: `1px solid ${CHAMPAGNE}` }}>
            {[
              ['isBestSeller', 'Bestseller'],
              ['isTopSeller', 'Top Seller'],
              ['isActiveSeller', 'Active Seller'],
              ['isFeatured', 'Featured'],
              ['isActive', 'Active (visible on site)'],
              ['isReadyToShip', 'Ready to Ship'],
            ].map(([key, label]) => (
              <label key={key} className="pf-check" style={{ color: MUTED }}>
                <input type="checkbox" checked={!!form[key]} onChange={(e) => update(key, e.target.checked)} />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Variants Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <SectionHead>Variants</SectionHead>
          <button type="button" onClick={addVariant} className="pf-btn-outline">
            <Plus size={16} /> Add Variant
          </button>
        </div>

        <datalist id="purity-suggestions">
          {PURITY_SUGGESTIONS.map((p) => <option key={p} value={p} />)}
        </datalist>

        {form.variants.map((v, vIdx) => (
          <div key={vIdx} className="pf-card pf-pop">
            {/* Variant header */}
            <div className="flex justify-between items-center mb-3 pb-2" style={{ borderBottom: `1px solid ${CHAMPAGNE}` }}>
              <span className="flex items-center gap-2" style={{ fontWeight: 500, fontSize: '13px' }}>
                <span className="w-3.5 h-3.5 rounded-full" style={{ background: v.colorHex, border: `1px solid ${GOLD}` }} aria-hidden="true" />
                Variant {vIdx + 1}{v.color ? `: ${v.color}` : ''}
              </span>
              {form.variants.length > 1 && (
                <button type="button" onClick={() => removeVariant(vIdx)} className="pf-icon" aria-label="Remove variant">
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-4 gap-3 mb-3">
              <input placeholder="Finish (e.g. Gold, Rose Gold)" className="pf-input" value={v.color} onChange={(e) => updateVariant(vIdx, 'color', e.target.value)} />
              <input type="color" className="pf-input" style={{ padding: '4px', height: '40px' }} value={v.colorHex} onChange={(e) => updateVariant(vIdx, 'colorHex', e.target.value)} />
              <input placeholder="Default price ₹" type="number" className="pf-input" value={v.price} onChange={(e) => updateVariant(vIdx, 'price', e.target.value)} />
              <input placeholder="Compare-at price ₹" type="number" className="pf-input" value={v.compareAtPrice} onChange={(e) => updateVariant(vIdx, 'compareAtPrice', e.target.value)} />
            </div>

            <div className="grid sm:grid-cols-2 gap-3 mb-4">
              <div>
                <label className="pf-label">Purity / plating (optional)</label>
                <input
                  list="purity-suggestions"
                  placeholder="e.g. 925 Sterling Silver, 22K, Gold Plated"
                  className="pf-input"
                  value={v.purity}
                  onChange={(e) => updateVariant(vIdx, 'purity', e.target.value)}
                />
              </div>
              <div>
                <label className="pf-label">Net weight in grams (optional, shown on product page)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 12.5"
                  className="pf-input"
                  value={v.netWeight}
                  onChange={(e) => updateVariant(vIdx, 'netWeight', e.target.value)}
                />
              </div>
            </div>

            <p className="pf-label" style={{ marginBottom: '8px' }}>Images for this finish (click thumbnail to upload)</p>
            {v.images.map((img, imgIdx) => (
              <ImageSlot
                key={imgIdx}
                value={img}
                onChange={(url) => updateVariantImage(vIdx, imgIdx, url)}
                onRemove={() => removeVariantImage(vIdx, imgIdx)}
                showRemove={v.images.length > 1}
              />
            ))}
            <button type="button" onClick={() => addVariantImage(vIdx)} className="pf-link" style={{ marginBottom: '12px' }}>
              + Add another image
            </button>

            <p className="pf-label" style={{ marginBottom: '2px' }}>Sizes, Stock &amp; Price</p>
            <p className="pf-hint" style={{ fontSize: '11px', marginBottom: '8px' }}>
              Use "Free Size" for pieces without sizing (necklaces, earrings). Leave a size's price blank to use the default price above.
            </p>
            {v.sizes.map((s, sIdx) => (
              <div key={sIdx} className="flex flex-wrap gap-2 mb-2 items-center">
                <input placeholder="Size (e.g. 2.4, 16 in, Free Size)" className="pf-input pf-flat" style={{ width: '170px' }} value={s.size} onChange={(e) => updateSize(vIdx, sIdx, 'size', e.target.value)} />
                <input type="number" placeholder="Stock" className="pf-input pf-flat" style={{ width: '90px' }} value={s.stock} onChange={(e) => updateSize(vIdx, sIdx, 'stock', e.target.value)} />
                <input type="number" min="0" placeholder="Price ₹ (optional)" className="pf-input pf-flat" style={{ width: '140px' }} value={s.price ?? ''} onChange={(e) => updateSize(vIdx, sIdx, 'price', e.target.value)} />
                <input placeholder="SKU (optional)" className="pf-input pf-flat" style={{ flex: 1, minWidth: '120px', width: 'auto' }} value={s.sku} onChange={(e) => updateSize(vIdx, sIdx, 'sku', e.target.value)} />
                <button type="button" onClick={() => removeSize(vIdx, sIdx)} className="pf-icon" aria-label="Remove size">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => addSize(vIdx)} className="pf-link">+ Add size</button>
          </div>
        ))}
      </div>

      {/* Submit: sticks to the bottom so it is always in reach on a long form */}
      <div className="pf-bar">
        <button disabled={saving} className="pf-submit w-full sm:w-auto">
          {saving ? 'Saving…' : productId ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}