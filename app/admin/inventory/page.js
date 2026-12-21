'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Save, Search, X, ChevronDown, ChevronRight } from 'lucide-react';

const OTHER_ID = 'other';

const catId = (c) => c?._id || c || null;
const parentId = (c) => c?.parent?._id || c?.parent || null;
const editKey = (productId, variantId, size) => `${productId}-${variantId}-${size}`;
// Best available image for a variant, falling back to the product image
const variantImage = (product, variant) => variant?.images?.[0] || product?.images?.[0] || null;

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [edits, setEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [collapsed, setCollapsed] = useState({});
  const [zoomImage, setZoomImage] = useState(null); // { src, alt } | null

  // showSpinner is false after saving, so the table doesn't flash or lose scroll position
  async function load(showSpinner = true) {
    if (showSpinner) setLoading(true);
    try {
      // limit=all: every product. t: skips any cached copy so stock is fresh.
      const res = await fetch(`/api/products?limit=all&includeInactive=true&t=${Date.now()}`, {
        cache: 'no-store'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load products');
      setProducts(data.products || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    fetch('/api/categories?includeInactive=true', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => toast.error('Failed to load categories'));
  }, []);

  useEffect(() => {
    if (!zoomImage) return;
    const onKey = (e) => e.key === 'Escape' && setZoomImage(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomImage]);

  function setStock(key, value) {
    setEdits((e) => ({ ...e, [key]: value }));
  }

  async function saveRow(product, variant, sizeObj) {
    const key = editKey(product._id, variant._id, sizeObj.size);
    const newStock = edits[key];
    if (newStock === undefined) return;

    const updatedVariants = product.variants.map((v) =>
      v._id === variant._id
        ? { ...v, sizes: v.sizes.map((s) => (s.size === sizeObj.size ? { ...s, stock: Number(newStock) } : s)) }
        : v
    );
    const res = await fetch(`/api/products/${product._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variants: updatedVariants })
    });
    if (!res.ok) return toast.error('Failed to update stock');

    toast.success('Stock updated');
    await load(false);
    setEdits((e) => {
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c._id, c])), [categories]);

  // Category id followed by all of its ancestors (any depth)
  function categoryChain(id) {
    const chain = [];
    let current = catMap[id];
    while (current && !chain.includes(current._id)) {
      chain.push(current._id);
      current = catMap[parentId(current)];
    }
    return chain;
  }

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name?.toLowerCase().includes(q) && !p.sku?.toLowerCase().includes(q)) return false;
      if (categoryFilter === 'all') return true;
      return categoryChain(catId(p.category)).includes(categoryFilter);
    });
  }, [products, search, categoryFilter, catMap]);

  const roots = categories.filter((c) => !parentId(c));

  // Every filtered product lands in exactly one group, so none can disappear
  const grouped = useMemo(() => {
    const groups = {};
    filteredProducts.forEach((p) => {
      const cid = catId(p.category);
      const chain = categoryChain(cid);
      const top = catMap[chain[chain.length - 1]];
      const rootId = top && !parentId(top) ? top._id : OTHER_ID;
      const group = (groups[rootId] ||= { id: rootId, name: top && rootId !== OTHER_ID ? top.name : 'Other / No category', subs: {} });

      const subId = cid || OTHER_ID;
      const subName = cid === rootId
        ? `Directly in ${group.name}`
        : catMap[cid]?.name || p.category?.name || 'No category';
      (group.subs[subId] ||= { id: subId, name: subName, products: [] }).products.push(p);
    });

    return [...categories.filter((c) => !parentId(c)).map((c) => c._id), OTHER_ID]
      .filter((id) => groups[id])
      .map((id) => ({ ...groups[id], subs: Object.values(groups[id].subs) }));
  }, [categories, filteredProducts, catMap]);

  function stockValue(p, v, s) {
    const key = editKey(p._id, v._id, s.size);
    return edits[key] !== undefined ? edits[key] : s.stock;
  }

  function totalStock(list) {
    let total = 0;
    list.forEach((p) =>
      p.variants?.forEach((v) =>
        v.sizes?.forEach((s) => { total += Number(stockValue(p, v, s)) || 0; })
      )
    );
    return total;
  }

  function productLink(p) {
    return (
      <>
        <Link
          href={`/product/${p.slug || p._id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-brand-magenta hover:underline"
        >
          {p.name}
        </Link>
        {p.isActive === false && <span className="ml-1 text-xs text-brand-ink/40">(inactive)</span>}
      </>
    );
  }

  // A plain function, not a component: a nested component would remount on every
  // keystroke and the stock input would lose focus.
  function renderStockTable(list) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm mb-2">
          <thead>
            <tr className="text-left border-b border-brand-ink/10 text-brand-ink/40 text-xs">
              {['Image', 'Product', 'Product SKU', 'Color', 'Size', 'Size SKU', 'Stock', ''].map((h) => (
                <th key={h} className="p-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.flatMap((p) => {
              const rows = (p.variants || []).flatMap((v) =>
                (v.sizes || []).map((s) => {
                  const key = editKey(p._id, v._id, s.size);
                  const value = stockValue(p, v, s);
                  const img = variantImage(p, v);
                  const alt = `${p.name} - ${v.color}`;
                  return (
                    <tr key={key} className="border-b border-brand-ink/5">
                      <td className="p-2">
                        {img ? (
                          <button
                            type="button"
                            onClick={() => setZoomImage({ src: img, alt })}
                            className="block w-12 h-12 rounded-lg overflow-hidden border border-brand-ink/10 hover:opacity-80 transition-opacity"
                            title="Click to zoom"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img} alt={alt} className="w-full h-full object-cover" />
                          </button>
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-brand-ink/5 flex items-center justify-center text-[10px] text-brand-ink/30">
                            No image
                          </div>
                        )}
                      </td>
                      <td className="p-2">{productLink(p)}</td>
                      <td className="p-2 text-xs text-brand-ink/50">{p.sku || '—'}</td>
                      <td className="p-2">{v.color}</td>
                      <td className="p-2">{s.size}</td>
                      <td className="p-2 text-xs text-brand-ink/50">{s.sku || '—'}</td>
                      <td className="p-2">
                        <input
                          type="number"
                          min="0"
                          className={`w-20 border rounded-lg px-2 py-1 text-sm ${Number(value) <= 5 ? 'border-brand-magenta text-brand-magenta' : ''}`}
                          value={value ?? ''}
                          onChange={(e) => setStock(key, e.target.value)}
                        />
                      </td>
                      <td className="p-2">
                        <button type="button" onClick={() => saveRow(p, v, s)} className="text-brand-magenta" aria-label="Save">
                          <Save size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              );
              if (rows.length) return rows;
              return [
                <tr key={p._id} className="border-b border-brand-ink/5">
                  <td className="p-2">—</td>
                  <td className="p-2">{productLink(p)}</td>
                  <td className="p-2 text-xs text-brand-ink/50">{p.sku || '—'}</td>
                  <td className="p-2 text-xs text-brand-ink/40" colSpan={5}>No variants or sizes added</td>
                </tr>
              ];
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-brand-magenta mb-5">Inventory</h1>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-ink/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-brand-ink/10 outline-none"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-ink/40">
              <X size={14} />
            </button>
          )}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-brand-ink/10 outline-none"
        >
          <option value="all">All Categories</option>
          {roots.map((parent) => (
            <optgroup key={parent._id} label={parent.name}>
              <option value={parent._id}>{parent.name} (all)</option>
              {categories
                .filter((c) => c._id !== parent._id && categoryChain(c._id).includes(parent._id))
                .map((child) => (
                  <option key={child._id} value={child._id}>— {child.name}</option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      {!loading && (
        <div className="flex flex-wrap gap-2 mb-6">
          <div className="px-3 py-2 rounded-lg text-xs border border-brand-ink/10 bg-white font-semibold">
            All — {products.length} products
          </div>
          {roots.map((parent) => (
            <div key={parent._id} className="px-3 py-2 rounded-lg text-xs border border-brand-ink/10 bg-white">
              <span className="font-semibold text-brand-magenta">{parent.name}</span>
              <span className="text-brand-ink/50">
                {' '}— {products.filter((p) => categoryChain(catId(p.category)).includes(parent._id)).length} products
              </span>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-brand-ink/50">Loading...</p>
      ) : grouped.length === 0 ? (
        <p className="text-center text-brand-ink/40 py-10">No products match your filters.</p>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => {
            const isCollapsed = collapsed[group.id];
            const groupProducts = group.subs.flatMap((s) => s.products);
            return (
              <div key={group.id} className="card-soft">
                <button
                  onClick={() => setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))}
                  className="w-full flex items-center justify-between p-3"
                >
                  <span className="flex items-center gap-2 font-display font-bold text-brand-magenta">
                    {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                    {group.name}
                  </span>
                  <span className="text-xs text-brand-ink/50">
                    {groupProducts.length} products &middot; {totalStock(groupProducts)} units in stock
                  </span>
                </button>

                {!isCollapsed && (
                  <div className="px-3 pb-3">
                    {group.subs.map((sub) => (
                      <div key={sub.id} className="mb-4">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold text-brand-ink/70">{sub.name}</p>
                          <p className="text-xs text-brand-ink/40">
                            {sub.products.length} products &middot; {totalStock(sub.products)} units in stock
                          </p>
                        </div>
                        {renderStockTable(sub.products)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {zoomImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
          onClick={() => setZoomImage(null)}
        >
          <button
            onClick={() => setZoomImage(null)}
            className="absolute top-4 right-4 text-white/80 hover:text-white"
            aria-label="Close"
          >
            <X size={28} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zoomImage.src}
            alt={zoomImage.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-full rounded-lg shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}