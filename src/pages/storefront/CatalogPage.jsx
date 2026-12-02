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
    document.title = 'Katalog Produk — Gerai Muslim';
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

  const filterContent = (
    <div className="space-y-5">
      <div>
        <label htmlFor="filter-category" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Kategori
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => updateParam({ category: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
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
        <label htmlFor="filter-age" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Rentang Usia Anak
        </label>
        <select
          id="filter-age"
          value={age}
          onChange={(e) => updateParam({ age: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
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
        <label htmlFor="filter-publisher" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Penerbit
        </label>
        <select
          id="filter-publisher"
          value={publisher}
          onChange={(e) => updateParam({ publisher: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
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
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Status Produk</p>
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
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                  : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handlePriceApply} className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Rentang Harga (Rp)</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            placeholder="Min"
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            placeholder="Maks"
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800 cursor-pointer"
        >
          Terapkan Harga
        </button>
      </form>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Semua Filter
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Katalog Produk</h1>
          <p className="mt-1 text-sm text-slate-600">
            {loading
              ? 'Memuat katalog...'
              : `Menampilkan ${products.length} dari ${meta.total} produk tersedia`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 sm:flex-initial">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari buku atau mainan..."
                className="w-full rounded-l-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-r-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Cari
            </button>
          </form>

          <select
            aria-label="Urutkan produk"
            value={sort}
            onChange={(e) => updateParam({ sort: e.target.value })}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium focus:border-emerald-600 focus:outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Harga: Terendah</option>
            <option value="price_desc">Harga: Tertinggi</option>
            <option value="name_asc">Nama: A–Z</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-emerald-700" />
            Filter
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2 border-b border-stone-100 pb-3">
              <Filter className="h-4 w-4 text-emerald-700" />
              <h2 className="text-sm font-extrabold text-slate-900">Filter Katalog</h2>
            </div>
            {filterContent}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {errorMsg && (
            <div className="mb-6">
              <AlertBanner type="error" title="Gagal memuat katalog" message={errorMsg} />
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 animate-pulse rounded-2xl bg-stone-200" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="Produk tidak ditemukan"
              description={
                q
                  ? `Tidak ada produk yang cocok dengan kata kunci "${q}" dan filter yang dipilih.`
                  : 'Tidak ada produk yang sesuai dengan kombinasi filter saat ini.'
              }
              action={
                hasActiveFilter ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    Tampilkan Semua Produk
                  </button>
                ) : null
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {meta.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam({ page: page - 1 })}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-sm font-medium text-slate-600">
                    Halaman {meta.page} dari {meta.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= meta.totalPages}
                    onClick={() => updateParam({ page: page + 1 })}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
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
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">Filter Katalog</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Tutup filter"
                className="rounded-lg p-1 text-slate-600 hover:bg-stone-100 cursor-pointer"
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
