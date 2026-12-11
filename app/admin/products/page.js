'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, X, UploadCloud, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatINR } from '@/lib/utils';

const PAGE_SIZES = [25, 50, 100];
const SORTS = ['newest', 'category', 'name', 'priceLow', 'priceHigh'];

// Page numbers with gaps, e.g. 1 … 4 5 6 … 12
function pageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push('gap-' + n);
    out.push(n);
  });
  return out;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest'); // newest | category | name | priceLow | priceHigh
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const restored = useRef(false);
  const tableTop = useRef(null);

  async function load() {
    setLoading(true);
    try {
      // limit=all returns every product (the old limit=100 hid anything past 100).
      // The timestamp skips the 30s CDN cache so deletes and edits show at once.
      const res = await fetch(`/api/products?limit=all&_=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }

  // Restore filters and page from the URL, so Back from the edit page lands on the same page
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setSearch(sp.get('q') || '');
    setCategoryFilter(sp.get('cat') || 'all');
    if (SORTS.includes(sp.get('sort'))) setSortBy(sp.get('sort'));
    const size = Number(sp.get('size'));
    if (PAGE_SIZES.includes(size)) setPageSize(size);
    setPage(Math.max(1, parseInt(sp.get('page'), 10) || 1));
    restored.current = true;

    load();
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  // Keep the URL in sync (no reload, no new history entry)
  useEffect(() => {
    if (!restored.current) return;
    const sp = new URLSearchParams();
    if (search.trim()) sp.set('q', search.trim());
    if (categoryFilter !== 'all') sp.set('cat', categoryFilter);
    if (sortBy !== 'newest') sp.set('sort', sortBy);
    if (pageSize !== 25) sp.set('size', String(pageSize));
    if (page > 1) sp.set('page', String(page));
    const qs = sp.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [search, categoryFilter, sortBy, pageSize, page]);

  async function remove(id) {
    if (!confirm('Delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Product deleted');
      load();
    } else toast.error('Failed to delete');
  }

  const filtered = useMemo(() => {
    let list = [...products];

    // Search by product name or SKU
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q)
      );
    }

    // Filter by category
    if (categoryFilter !== 'all') {
      list = list.filter((p) => (p.category?._id || p.category) === categoryFilter);
    }

    // Sort
    list.sort((a, b) => {
      switch (sortBy) {
        case 'category':
          return (a.category?.name || '').localeCompare(b.category?.name || '');
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'priceLow':
          return (a.basePrice || 0) - (b.basePrice || 0);
        case 'priceHigh':
          return (b.basePrice || 0) - (a.basePrice || 0);
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return list;
  }, [products, search, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages); // e.g. after deleting the last item on the last page
  const start = (currentPage - 1) * pageSize;
  const pageItems = filtered.slice(start, start + pageSize);

  // Changing a filter goes back to page 1
  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  function goTo(n) {
    setPage(Math.min(Math.max(1, n), totalPages));
    tableTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <Link href="/admin/products/bulk" className="btn-secondary flex items-center gap-1 text-sm">
          <UploadCloud size={16} /> Bulk Add
        </Link>
        <Link href="/admin/products/new" className="btn-primary flex items-center gap-1 text-sm">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      {/* Filters */}
      <div ref={tableTop} className="flex flex-wrap gap-3 mb-4 scroll-mt-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-ink/40" />
          <input
            value={search}
            onChange={(e) => changeFilter(setSearch)(e.target.value)}
            placeholder="Search by name or SKU..."
            className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-brand-ink/10 outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => changeFilter(setSearch)('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-ink/40"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => changeFilter(setCategoryFilter)(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-brand-ink/10 outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => changeFilter(setSortBy)(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-brand-ink/10 outline-none"
        >
          <option value="newest">Sort: Newest</option>
          <option value="category">Sort: Category (A–Z)</option>
          <option value="name">Sort: Name (A–Z)</option>
          <option value="priceLow">Sort: Price (Low to High)</option>
          <option value="priceHigh">Sort: Price (High to Low)</option>
        </select>

        <select
          value={pageSize}
          onChange={(e) => changeFilter(setPageSize)(Number(e.target.value))}
          className="px-3 py-2 text-sm rounded-lg border border-brand-ink/10 outline-none"
          aria-label="Products per page"
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>{n} per page</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-brand-ink/50">Loading...</p>
      ) : (
        <>
          <div className="card-soft overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-brand-ink/10 text-brand-ink/50">
                  <th className="p-3">Product</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Variants</th>
                  <th className="p-3">Status</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((p) => (
                  <tr key={p._id} className="border-b border-brand-ink/5">
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3 text-brand-ink/60">
                      {p.sku || <span className="text-brand-ink/30">—</span>}
                    </td>
                    <td className="p-3 text-brand-ink/60">{p.category?.name}</td>
                    <td className="p-3">{formatINR(p.basePrice)}</td>
                    <td className="p-3">{p.variants?.length}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${p.isActive ? 'bg-brand-green/15 text-brand-deepgreen' : 'bg-brand-ink/10 text-brand-ink/50'}`}>
                        {p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2 justify-end">
                        <Link href={`/admin/products/${p._id}/edit`} className="p-1.5 text-brand-magenta" aria-label={`Edit ${p.name}`}>
                          <Pencil size={16} />
                        </Link>
                        <button type="button" onClick={() => remove(p._id)} className="p-1.5 text-brand-magenta" aria-label={`Delete ${p.name}`}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-center text-brand-ink/40 py-10">
                {products.length === 0
                  ? 'No products yet. Add your first product!'
                  : 'No products match your filters.'}
              </p>
            )}
          </div>

          {/* Pagination */}
          {filtered.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-sm">
              <p className="text-brand-ink/50">
                Showing {start + 1}–{Math.min(start + pageSize, filtered.length)} of {filtered.length}
                {filtered.length !== products.length && ` (filtered from ${products.length})`}
              </p>

              {totalPages > 1 && (
                <nav className="flex items-center gap-1" aria-label="Pagination">
                  <button
                    type="button"
                    onClick={() => goTo(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-brand-ink/10 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {pageList(currentPage, totalPages).map((n) =>
                    typeof n === 'string' ? (
                      <span key={n} className="px-2 text-brand-ink/40">…</span>
                    ) : (
                      <button
                        key={n}
                        type="button"
                        onClick={() => goTo(n)}
                        aria-current={n === currentPage ? 'page' : undefined}
                        className={`min-w-[36px] px-2 py-1.5 rounded-lg border ${
                          n === currentPage
                            ? 'bg-brand-magenta text-white border-brand-magenta'
                            : 'border-brand-ink/10 hover:bg-brand-ink/5'
                        }`}
                      >
                        {n}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => goTo(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-brand-ink/10 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </nav>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}