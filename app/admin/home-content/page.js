'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Upload, Loader2, X, ArrowUp, ArrowDown } from 'lucide-react';
import { LIMITS } from '@/lib/homeDefaults';

const inputCls = 'w-full px-3 py-2 text-sm rounded-lg border border-brand-ink/10 outline-none focus:border-brand-magenta/50';

function move(list, from, to) {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ImagePicker({ value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const ref = useRef();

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
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="relative w-20 h-28 shrink-0 rounded-md overflow-hidden border border-dashed border-brand-ink/20 bg-brand-ink/5">
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={uploading}
        className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-brand-ink/40 text-[10px]"
        aria-label="Upload collection image"
      >
        {value ? (
          <img src={value} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : uploading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <>
            <Upload size={16} />
            Image
          </>
        )}
      </button>
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center text-white"
          aria-label="Remove image"
        >
          <X size={12} />
        </button>
      )}
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

function RowControls({ index, length, onMove, onRemove }) {
  return (
    <div className="flex sm:flex-col gap-1 shrink-0">
      <button type="button" onClick={() => onMove(index, index - 1)} disabled={index === 0} className="p-1 text-brand-ink/50 hover:text-brand-magenta disabled:opacity-30" aria-label="Move up">
        <ArrowUp size={15} />
      </button>
      <button type="button" onClick={() => onMove(index, index + 1)} disabled={index === length - 1} className="p-1 text-brand-ink/50 hover:text-brand-magenta disabled:opacity-30" aria-label="Move down">
        <ArrowDown size={15} />
      </button>
      <button type="button" onClick={() => onRemove(index)} className="p-1 text-brand-ink/50 hover:text-red-600" aria-label="Remove">
        <Trash2 size={15} />
      </button>
    </div>
  );
}

export default function HomeContentPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDefault, setIsDefault] = useState(false);
  const [collections, setCollections] = useState([]);
  const [priceTags, setPriceTags] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [newOccasion, setNewOccasion] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/home-content').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
    ])
      .then(([home, cats]) => {
        setCollections(home.content?.collections || []);
        setPriceTags(home.content?.priceTags || []);
        setOccasions(home.content?.occasions || []);
        setIsDefault(!!home.isDefault);
        setCategories(cats.categories || []);
      })
      .catch(() => toast.error('Failed to load home content'))
      .finally(() => setLoading(false));
  }, []);

  // ── collections ──
  const updateCollection = (i, key, value) =>
    setCollections((list) => list.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)));
  const addCollection = () =>
    setCollections((list) => [...list, { name: '', line: '', href: '/products', image: '', isActive: true }]);

  // ── price tags ──
  const updateTag = (i, key, value) =>
    setPriceTags((list) => list.map((t, idx) => (idx === i ? { ...t, [key]: value } : t)));
  const addTag = () =>
    setPriceTags((list) => [...list, { label: 'Under', mode: 'under', price: '', isActive: true }]);

  // ── occasions ──
  function addOccasion() {
    const name = newOccasion.trim();
    if (!name) return;
    if (occasions.some((o) => o.toLowerCase() === name.toLowerCase())) return toast.error('Already added');
    if (occasions.length >= LIMITS.occasions) return toast.error(`Up to ${LIMITS.occasions} occasions`);
    setOccasions((list) => [...list, name]);
    setNewOccasion('');
  }

  async function save() {
    if (collections.some((c) => !c.name.trim())) return toast.error('Every collection needs a name');
    if (priceTags.some((t) => !(Number(t.price) > 0))) return toast.error('Every price tag needs a price above 0');

    setSaving(true);
    try {
      const res = await fetch('/api/home-content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collections,
          priceTags: priceTags.map((t) => ({ ...t, price: Number(t.price) })),
          occasions,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setCollections(data.content.collections);
      setPriceTags(data.content.priceTags);
      setOccasions(data.content.occasions);
      setIsDefault(false);
      toast.success('Home page updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-brand-ink/50">
        <Loader2 size={16} className="animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-10 pb-24">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-magenta mb-1">Home page content</h1>
        <p className="text-sm text-brand-ink/50">
          Edit the "Discover Collections" and "Find Your Favourites" sections. Order here is the order on the site.
        </p>
        {isDefault && (
          <p className="text-xs mt-2 px-3 py-2 rounded-lg bg-brand-gold/10 text-brand-ink/70">
            Showing the starter content. Save once to start managing it from here.
          </p>
        )}
      </div>

      {/* ───── Collections ───── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Discover Collections</h2>
          <button
            type="button"
            onClick={addCollection}
            disabled={collections.length >= LIMITS.collections}
            className="flex items-center gap-1 text-sm border rounded-lg px-3 py-1.5 hover:border-brand-magenta disabled:opacity-40"
          >
            <Plus size={14} /> Add collection
          </button>
        </div>
        <p className="text-xs text-brand-ink/40 mb-3">
          Leave the image empty to show the burgundy diamond card. Portrait images (3:4) look best.
        </p>

        <div className="space-y-3">
          {collections.map((c, i) => (
            <div key={i} className="flex flex-col sm:flex-row gap-3 p-3 border border-brand-ink/10 rounded-lg bg-white" style={{ opacity: c.isActive ? 1 : 0.6 }}>
              <ImagePicker value={c.image} onChange={(url) => updateCollection(i, 'image', url)} />

              <div className="flex-1 grid gap-2">
                <input className={inputCls} placeholder="Name (e.g. Bridal Collection)" value={c.name} onChange={(e) => updateCollection(i, 'name', e.target.value)} />
                <input className={inputCls} placeholder="Short line (e.g. For the day that matters most)" value={c.line} onChange={(e) => updateCollection(i, 'line', e.target.value)} />
                <div className="grid sm:grid-cols-2 gap-2">
                  <input className={inputCls} placeholder="Link (e.g. /products?q=bridal)" value={c.href} onChange={(e) => updateCollection(i, 'href', e.target.value)} />
                  <select
                    className={inputCls}
                    value=""
                    onChange={(e) => e.target.value && updateCollection(i, 'href', e.target.value)}
                    aria-label="Quick link"
                  >
                    <option value="">Quick link…</option>
                    <option value="/products">All products</option>
                    <option value="/combos">All combos</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={`/category/${cat.slug}`}>Category: {cat.name}</option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-1.5 text-xs cursor-pointer w-fit">
                  <input type="checkbox" className="w-4 h-4" checked={c.isActive} onChange={(e) => updateCollection(i, 'isActive', e.target.checked)} />
                  Show on home page
                </label>
              </div>

              <RowControls
                index={i}
                length={collections.length}
                onMove={(from, to) => setCollections((l) => move(l, from, to))}
                onRemove={(idx) => setCollections((l) => l.filter((_, k) => k !== idx))}
              />
            </div>
          ))}
          {collections.length === 0 && (
            <p className="text-sm text-brand-ink/40">No collections. The section is hidden on the home page.</p>
          )}
        </div>
      </section>

      {/* ───── Price tags ───── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Price tags</h2>
          <button
            type="button"
            onClick={addTag}
            disabled={priceTags.length >= LIMITS.priceTags}
            className="flex items-center gap-1 text-sm border rounded-lg px-3 py-1.5 hover:border-brand-magenta disabled:opacity-40"
          >
            <Plus size={14} /> Add price tag
          </button>
        </div>
        <p className="text-xs text-brand-ink/40 mb-3">
          "Under" links to products at or below the price; "From" links to products at or above it.
        </p>

        <div className="space-y-3">
          {priceTags.map((t, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 p-3 border border-brand-ink/10 rounded-lg bg-white" style={{ opacity: t.isActive ? 1 : 0.6 }}>
              <select className={`${inputCls} w-28`} value={t.mode} onChange={(e) => updateTag(i, 'mode', e.target.value)} aria-label="Type">
                <option value="under">Under</option>
                <option value="from">From</option>
              </select>
              <input className={`${inputCls} w-36`} placeholder="Label (e.g. Under)" value={t.label} onChange={(e) => updateTag(i, 'label', e.target.value)} />
              <input type="number" min="1" className={`${inputCls} w-32`} placeholder="Price ₹" value={t.price} onChange={(e) => updateTag(i, 'price', e.target.value)} />
              <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                <input type="checkbox" className="w-4 h-4" checked={t.isActive} onChange={(e) => updateTag(i, 'isActive', e.target.checked)} />
                Show
              </label>
              <div className="ml-auto">
                <RowControls
                  index={i}
                  length={priceTags.length}
                  onMove={(from, to) => setPriceTags((l) => move(l, from, to))}
                  onRemove={(idx) => setPriceTags((l) => l.filter((_, k) => k !== idx))}
                />
              </div>
            </div>
          ))}
          {priceTags.length === 0 && <p className="text-sm text-brand-ink/40">No price tags.</p>}
        </div>
      </section>

      {/* ───── Occasions ───── */}
      <section>
        <h2 className="font-semibold mb-1">Occasions</h2>
        <p className="text-xs text-brand-ink/40 mb-3">
          Each chip searches the shop for that word, so add occasions you also use in product tags or names.
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          {occasions.map((o, i) => (
            <span key={o} className="flex items-center gap-1 text-sm bg-white border border-brand-ink/10 rounded-full pl-3 pr-1.5 py-1">
              {o}
              <button type="button" onClick={() => setOccasions((l) => l.filter((_, k) => k !== i))} aria-label={`Remove ${o}`} className="p-0.5 text-brand-ink/40 hover:text-red-600">
                <X size={13} />
              </button>
            </span>
          ))}
          {occasions.length === 0 && <p className="text-sm text-brand-ink/40">No occasions.</p>}
        </div>
        <div className="flex gap-2 max-w-sm">
          <input
            className={inputCls}
            placeholder="e.g. Anniversary"
            value={newOccasion}
            onChange={(e) => setNewOccasion(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addOccasion(); } }}
          />
          <button type="button" onClick={addOccasion} className="flex items-center gap-1 text-sm border rounded-lg px-3 hover:border-brand-magenta">
            <Plus size={14} /> Add
          </button>
        </div>
      </section>

      <div className="fixed bottom-0 left-0 right-0 sm:left-auto sm:right-6 sm:bottom-6 p-3 sm:p-0 bg-white sm:bg-transparent border-t sm:border-0 border-brand-ink/10">
        <button onClick={save} disabled={saving} className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 text-sm disabled:opacity-60">
          {saving && <Loader2 size={16} className="animate-spin" />}
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}