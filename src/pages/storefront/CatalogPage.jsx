import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ProductCard from '../../components/storefront/ProductCard.jsx';
import { fetchCategories, fetchProductFilters, fetchProducts } from '../../services/api.js';
import { AGE_RANGES } from '../../utils/formatters.js';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const age = searchParams.get('age') || '';
  const publisher = searchParams.get('publisher') || '';
  const status = searchParams.get('status') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(q);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    setSearchInput(q);
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [q, minPrice, maxPrice]);

  useEffect(() => {
    document.title = 'Katalog Buku & Edukasi — Gerai Muslim';
    let mounted = true;
    Promise.all([fetchCategories(), fetchProductFilters()])
      .then(([cats, filterMeta]) => {
        if (!mounted) return;
        setCategories(cats);
        setPublishers(filterMeta.publishers || []);
      })
      .catch(() => {
        // Error utama ditampilkan pada fetchProducts
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setErrorMsg('');

    fetchProducts({ q, category, age, publisher, status, minPrice, maxPrice, sort, page, limit: 12 })
      .then((res) => {
        if (!mounted) return;
        setProducts(res.data || []);
        setMeta(res.meta || { page: 1, limit: 12, total: 0, totalPages: 1 });
      })
      .catch((err) => {
        if (!mounted) return;
        setProducts([]);
        setErrorMsg(err.message || 'Gagal memuat daftar produk');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [q, category, age, publisher, status, minPrice, maxPrice, sort, page]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === '' || val === null || val === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (!('page' in updates)) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setMinInput('');
    setMaxInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    updateParam({ q: searchInput.trim() });
  };

  const handlePriceApply = (event) => {
    event.preventDefault();
    updateParam({ minPrice: minInput.trim(), maxPrice: maxInput.trim() });
    setMobileFilterOpen(false);
  };

  const hasActiveFilter = Boolean(q || category || age || publisher || status || minPrice || maxPrice);

  const activeCategoryName = categories.find((c) => c.slug === category)?.name || category;

  let pageTitle = 'Katalog Buku & Edukasi';
  if (age) {
    pageTitle = `Rak Usia ${age}`;
  } else if (status === 'preorder') {
    pageTitle = 'Program Pre-Order';
  } else if (status === 'sale') {
    pageTitle = 'Buku Diskon & Promo';
  } else if (publisher) {
    pageTitle = `Terbitan ${publisher}`;
  } else if (category) {
    pageTitle = activeCategoryName;
  } else if (q) {
    pageTitle = `Hasil Pencarian "${q}"`;
  }

  const activeChips = [
    q ? { key: 'q', label: `Cari: "${q}"`, clear: () => { setSearchInput(''); updateParam({ q: '' }); } } : null,
    age ? { key: 'age', label: `Usia: ${age}`, clear: () => updateParam({ age: '' }) } : null,
    category ? { key: 'category', label: `Kategori: ${activeCategoryName}`, clear: () => updateParam({ category: '' }) } : null,
    publisher ? { key: 'publisher', label: `Penerbit: ${publisher}`, clear: () => updateParam({ publisher: '' }) } : null,
    status
      ? {
          key: 'status',
          label: `Status: ${status === 'preorder' ? 'Pre-Order' : status === 'sale' ? 'Promo' : 'Ready Stock'}`,
          clear: () => updateParam({ status: '' }),
        }
      : null,
    minPrice || maxPrice
      ? {
          key: 'price',
          label: `Harga: ${minPrice || '0'} – ${maxPrice || '∞'}`,
          clear: () => { setMinInput(''); setMaxInput(''); updateParam({ minPrice: '', maxPrice: '' }); },
        }
      : null,
  ].filter(Boolean);

  const filterContent = (
    <div className="space-y-5">
      <div>
        <label htmlFor="filter-category" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
          Kategori
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => updateParam({ category: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
        >
          <option value="">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name} ({cat.product_count})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-age" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
          Usia Anak
        </label>
        <select
          id="filter-age"
          value={age}
          onChange={(e) => updateParam({ age: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
        >
          <option value="">Semua Usia</option>
          {AGE_RANGES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label} — {item.subtitle}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-publisher" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
          Penerbit
        </label>
        <select
          id="filter-publisher"
          value={publisher}
          onChange={(e) => updateParam({ publisher: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
        >
          <option value="">Semua Penerbit</option>
          {publishers.map((pub) => (
            <option key={pub} value={pub}>
              {pub}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">Status Ketersediaan</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[
            { value: '', label: 'Semua' },
            { value: 'ready', label: 'Ready Stock' },
            { value: 'preorder', label: 'Pre-Order' },
            { value: 'sale', label: 'Diskon' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateParam({ status: opt.value })}
              className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
                status === opt.value
                  ? 'border-gm-forest bg-gm-forest text-white'
                  : 'border-gm-border bg-gm-surface text-gm-ink-muted hover:border-gm-border-strong hover:text-gm-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handlePriceApply} className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">Rentang Harga (Rp)</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            placeholder="Min"
            className="w-full rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-xs text-gm-ink focus:border-gm-forest focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            placeholder="Maks"
            className="w-full rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-xs text-gm-ink focus:border-gm-forest focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-gm-ink px-3 py-2 text-xs font-semibold text-white transition hover:bg-gm-forest cursor-pointer"
        >
          Terapkan Harga
        </button>
      </form>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-xs font-semibold text-gm-ink hover:bg-gm-linen cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filter
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-gm-border pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
            Koleksi Gerai Muslim
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">{pageTitle}</h1>
          <p className="mt-1 text-sm text-gm-ink-muted">
            {loading
              ? 'Memuat daftar buku...'
              : `Menampilkan ${products.length} dari ${meta.total} judul tersedia`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 sm:flex-initial">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gm-ink-subtle" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari judul atau penerbit..."
                className="w-full rounded-l-lg border border-gm-border-strong bg-gm-surface py-2 pl-9 pr-3 text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-r-lg bg-gm-forest px-4 py-2 text-sm font-semibold text-white hover:bg-gm-forest-hover cursor-pointer"
            >
              Cari
            </button>
          </form>

          <select
            aria-label="Urutkan produk"
            value={sort}
            onChange={(e) => updateParam({ sort: e.target.value })}
            className="rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-sm font-medium text-gm-ink focus:border-gm-forest focus:outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Harga: Terendah</option>
            <option value="price_desc">Harga: Tertinggi</option>
            <option value="name_asc">Judul: A–Z</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-surface px-3.5 py-2 text-sm font-semibold text-gm-ink lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-gm-forest" />
            Filter
          </button>
        </div>
      </div>

      {/* Pintasan Usia Anak di Mobile */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
        <button
          type="button"
          onClick={() => updateParam({ age: '' })}
          className={`shrink-0 rounded-sm border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            !age
              ? 'border-gm-forest bg-gm-forest text-white'
              : 'border-gm-border bg-gm-surface text-gm-ink-muted'
          }`}
        >
          Semua Usia
        </button>
        {AGE_RANGES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => updateParam({ age: item.value })}
            className={`shrink-0 rounded-sm border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              age === item.value
                ? 'border-gm-forest bg-gm-forest text-white'
                : 'border-gm-border bg-gm-surface text-gm-ink-muted'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-32 rounded-lg border border-gm-border bg-gm-paper p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-gm-border pb-3">
              <Filter className="h-4 w-4 text-gm-forest" />
              <h2 className="text-sm font-semibold text-gm-ink">Saring Koleksi</h2>
            </div>
            {filterContent}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {activeChips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-gm-border pb-4">
              <span className="text-xs font-medium text-gm-ink-subtle">Filter aktif:</span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-gm-border-strong bg-gm-linen px-2.5 py-1 text-xs font-medium text-gm-ink transition hover:border-gm-terracotta hover:text-gm-terracotta cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetFilters}
                className="ml-1 text-xs font-semibold text-gm-forest hover:underline cursor-pointer"
              >
                Hapus semua
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="mb-6">
              <AlertBanner type="error" title="Gagal memuat katalog" message={errorMsg} />
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="aspect-[4/5] animate-pulse rounded-lg bg-gm-linen" />
                  <div className="h-4 w-3/4 animate-pulse rounded-sm bg-gm-linen" />
                  <div className="h-4 w-1/2 animate-pulse rounded-sm bg-gm-linen" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="Produk tidak ditemukan"
              description={
                q
                  ? `Belum ada judul yang cocok dengan kata kunci "${q}" dan filter yang dipilih.`
                  : 'Tidak ada produk yang sesuai dengan kombinasi filter saat ini.'
              }
              action={
                hasActiveFilter ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-lg bg-gm-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-gm-forest-hover cursor-pointer"
                  >
                    Tampilkan Semua Judul
                  </button>
                ) : null
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {meta.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3 border-t border-gm-border pt-6">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam({ page: page - 1 })}
                    className="rounded-lg border border-gm-border-strong bg-gm-surface px-4 py-2 text-sm font-semibold text-gm-ink hover:bg-gm-linen disabled:opacity-40 cursor-pointer"
                  >
                    Sebelumnya
                  </button>
                  <span className="tabular-nums text-sm font-medium text-gm-ink-muted">
                    Halaman {meta.page} dari {meta.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= meta.totalPages}
                    onClick={() => updateParam({ page: page + 1 })}
                    className="rounded-lg border border-gm-border-strong bg-gm-surface px-4 py-2 text-sm font-semibold text-gm-ink hover:bg-gm-linen disabled:opacity-40 cursor-pointer"
                  >
                    Berikutnya
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-gm-ink/50"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-gm-paper p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-gm-border pb-3">
              <h2 className="font-serif text-lg font-semibold text-gm-ink">Saring Koleksi</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Tutup filter"
                className="rounded-lg p-1 text-gm-ink-muted hover:bg-gm-linen cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}
    </div>
  );
}
