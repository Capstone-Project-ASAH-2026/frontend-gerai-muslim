import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminCategories,
  fetchAdminProducts,
  updateAdminProduct,
} from '../../services/adminApi.js';
import { AGE_RANGES, formatRupiah } from '../../utils/formatters.js';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const PAGE_SIZE_OPTIONS = [10, 20, 50];

function getVisiblePageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      result.push('...');
    }
    result.push(sorted[i]);
  }
  return result;
}

const INITIAL_FORM = {
  name: '',
  category_id: '',
  sku: '',
  publisher: '',
  age_range: '4-6 Tahun',
  book_format: 'Softcover',
  price: '',
  discount_price: '',
  stock: '0',
  weight_gram: '300',
  is_preorder: false,
  preorder_estimate: '',
  description: '',
  image_url: '',
  is_featured: false,
  is_active: true,
};

export default function AdminProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (q = '') => {
    setLoading(true);
    setPageError('');
    try {
      const [prods, cats] = await Promise.all([
        fetchAdminProducts({ q }),
        fetchAdminCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setPageError(err.message || 'Gagal memuat daftar produk');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Kelola Produk — Admin Gerai Muslim';
    loadData('');
  }, [loadData]);

  const openCreateModal = useCallback(() => {
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setImageFile(null);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  }, [categories]);

  useEffect(() => {
    if (searchParams.get('action') === 'create') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, openCreateModal]);

  useEffect(() => {
    if (modalOpen && !editingId && !form.category_id && categories[0]?.id) {
      setForm((prev) => ({ ...prev, category_id: String(categories[0].id) }));
    }
  }, [modalOpen, editingId, form.category_id, categories]);

  const openEditModal = (prod) => {
    setEditingId(prod.id);
    setForm({
      name: prod.name || '',
      category_id: prod.category_id ? String(prod.category_id) : '',
      sku: prod.sku || '',
      publisher: prod.publisher || '',
      age_range: prod.age_range || '4-6 Tahun',
      book_format: prod.book_format || '',
      price: String(prod.price ?? ''),
      discount_price: prod.discount_price !== null && prod.discount_price !== undefined ? String(prod.discount_price) : '',
      stock: String(prod.stock ?? 0),
      weight_gram: String(prod.weight_gram ?? 300),
      is_preorder: Boolean(prod.is_preorder),
      preorder_estimate: prod.preorder_estimate || '',
      description: prod.description || '',
      image_url: prod.image_url || '',
      is_featured: Boolean(prod.is_featured),
      is_active: Boolean(prod.is_active),
    });
    setImageFile(null);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setImageFile(null);
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageFile(null);
      setFieldErrors((prev) => ({
        ...prev,
        image: 'Format file harus berupa gambar JPG, PNG, atau WebP',
      }));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setImageFile(null);
      setFieldErrors((prev) => ({
        ...prev,
        image: 'Ukuran file gambar melebihi batas maksimal 2 MB',
      }));
      return;
    }
    setFieldErrors((prev) => ({ ...prev, image: '' }));
    setImageFile(file);
  };

  const validateClient = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Nama produk wajib diisi';
    if (!form.publisher.trim()) errs.publisher = 'Nama penerbit wajib diisi';
    if (!form.age_range.trim()) errs.age_range = 'Rentang usia wajib dipilih';
    if (!form.description.trim()) errs.description = 'Deskripsi produk wajib diisi';

    if (!/^\d+$/.test(String(form.price).trim()) || Number(form.price) <= 0) {
      errs.price = 'Harga produk harus berupa angka lebih dari 0';
    }

    if (String(form.discount_price).trim() !== '') {
      if (!/^\d+$/.test(String(form.discount_price).trim()) || Number(form.discount_price) <= 0) {
        errs.discount_price = 'Harga diskon harus berupa angka lebih dari 0';
      } else if (!errs.price && Number(form.discount_price) >= Number(form.price)) {
        errs.discount_price = 'Harga diskon harus lebih kecil dari harga normal';
      }
    }

    if (!/^\d+$/.test(String(form.stock).trim()) || Number(form.stock) < 0) {
      errs.stock = 'Stok harus berupa bilangan bulat 0 atau lebih (tanpa huruf/negatif)';
    }

    return errs;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errs = validateClient();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setFormError('Periksa kembali isian produk yang belum valid.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        fd.append(key, typeof value === 'boolean' ? String(value) : String(value ?? ''));
      });
      if (imageFile) {
        fd.append('image', imageFile);
      }

      if (editingId) {
        await updateAdminProduct(editingId, fd);
        setSuccessMsg('Produk berhasil diperbarui dan langsung sinkron ke katalog.');
      } else {
        await createAdminProduct(fd);
        setSuccessMsg('Produk baru berhasil ditambahkan ke katalog.');
      }

      setModalOpen(false);
      await loadData(search);
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan data produk');
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (prod) => {
    const confirmed = window.confirm(`Hapus produk "${prod.name}" dari katalog?`);
    if (!confirmed) return;

    setPageError('');
    try {
      await deleteAdminProduct(prod.id);
      setSuccessMsg(`Produk "${prod.name}" berhasil dihapus.`);
      await loadData(search);
    } catch (err) {
      setPageError(err.message || 'Gagal menghapus produk');
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = search.trim();
    setActiveQuery(trimmed);
    setCurrentPage(1);
    loadData(trimmed);
  };

  const handleResetFilters = () => {
    setSearch('');
    setActiveQuery('');
    setCategoryFilter('');
    setStockFilter('all');
    setCurrentPage(1);
    loadData('');
  };

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      if (categoryFilter && String(prod.category_id || '') !== categoryFilter) {
        return false;
      }
      if (stockFilter === 'low') {
        return Number(prod.stock) <= 5;
      }
      if (stockFilter === 'out') {
        return Number(prod.stock) <= 0;
      }
      if (stockFilter === 'preorder') {
        return Boolean(prod.is_preorder);
      }
      return true;
    });
  }, [products, categoryFilter, stockFilter]);

  const totalItems = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + pageSize);
  const visiblePages = useMemo(
    () => getVisiblePageNumbers(safePage, totalPages),
    [safePage, totalPages]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, stockFilter, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === safePage) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilter = Boolean(activeQuery || categoryFilter || stockFilter !== 'all');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gm-forest">
            Katalog &amp; Inventaris
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-gm-ink sm:text-3xl">
            Manajemen Produk &amp; Stok
          </h1>
          <p className="mt-1 text-sm text-gm-ink-muted">
            Tambah, ubah, atur stok, label Pre-Order, dan foto produk yang langsung tayang di website.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gm-forest px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-gm-forest-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Produk
        </button>
      </div>

      {pageError && <AlertBanner type="error" message={pageError} />}
      {successMsg && <AlertBanner type="success" message={successMsg} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="flex min-w-[260px] flex-1 max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk, SKU, atau penerbit..."
              className="w-full rounded-xl border border-gm-border-strong bg-white py-2 pl-9 pr-3 text-sm focus:border-gm-forest focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            Cari
          </button>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-xl border border-gm-border-strong bg-white px-3 py-2 text-xs font-semibold text-gm-ink hover:bg-gm-linen cursor-pointer"
            >
              Reset
            </button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori produk"
            className="rounded-xl border border-gm-border-strong bg-white px-3 py-2 text-xs font-semibold text-gm-ink focus:border-gm-forest focus:outline-none"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            aria-label="Filter stok atau status produk"
            className="rounded-xl border border-gm-border-strong bg-white px-3 py-2 text-xs font-semibold text-gm-ink focus:border-gm-forest focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="low">Stok Menipis (&le; 5)</option>
            <option value="out">Stok Habis (0)</option>
            <option value="preorder">Pre-Order</option>
          </select>

          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label="Jumlah baris per halaman"
            className="rounded-xl border border-gm-border-strong bg-white px-3 py-2 text-xs font-semibold text-gm-ink focus:border-gm-forest focus:outline-none"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} per halaman
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gm-border bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-slate-600">
              <tr className="border-b border-stone-200">
                <th className="px-4 py-3 font-bold">Produk</th>
                <th className="px-4 py-3 font-bold">Kategori &amp; Usia</th>
                <th className="px-4 py-3 font-bold">Harga</th>
                <th className="px-4 py-3 font-bold">Stok / Status</th>
                <th className="px-4 py-3 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    Memuat data produk...
                  </td>
                </tr>
              ) : paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    Belum ada produk sesuai filter.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image_url || 'https://placehold.co/80x80/ecfdf5/065f46?text=GM'}
                          alt={prod.name}
                          className="h-11 w-11 rounded-lg object-cover border border-stone-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 line-clamp-1">{prod.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {prod.sku} · {prod.publisher}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">{prod.category_name || '-'}</p>
                      <p className="text-[11px] text-emerald-700 font-medium">{prod.age_range}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-emerald-800">
                        {formatRupiah(prod.discount_price ?? prod.price)}
                      </p>
                      {prod.discount_price && (
                        <p className="text-[11px] text-slate-400 line-through">
                          {formatRupiah(prod.price)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${
                            prod.stock <= 0
                              ? 'bg-rose-100 text-rose-700'
                              : prod.stock <= 5
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          Stok: {prod.stock}
                        </span>
                        {prod.is_preorder && (
                          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                            PO
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(prod)}
                          className="rounded-lg border border-stone-200 p-1.5 text-slate-700 hover:bg-stone-100 cursor-pointer"
                          title="Ubah produk"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(prod)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Hapus produk"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && totalItems > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gm-border bg-gm-paper/60 px-4 py-3 text-xs">
            <p className="text-gm-ink-muted tabular-nums">
              Menampilkan <strong className="text-gm-ink">{startIdx + 1}</strong>&ndash;
              <strong className="text-gm-ink">{Math.min(startIdx + pageSize, totalItems)}</strong> dari{' '}
              <strong className="text-gm-ink">{totalItems}</strong> produk
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-gm-border-strong bg-white px-2.5 py-1.5 font-semibold text-gm-ink transition hover:bg-gm-linen disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </button>

              {visiblePages.map((page, idx) =>
                page === '...' ? (
                  <span key={`ellipsis-${idx}`} className="px-1.5 text-gm-ink-subtle">
                    &hellip;
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    className={`min-w-8 rounded-lg border px-2.5 py-1.5 font-bold tabular-nums transition cursor-pointer ${
                      page === safePage
                        ? 'border-gm-forest bg-gm-forest text-white'
                        : 'border-gm-border-strong bg-white text-gm-ink hover:bg-gm-linen'
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-gm-border-strong bg-white px-2.5 py-1.5 font-semibold text-gm-ink transition hover:bg-gm-linen disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                Berikutnya
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Tambah/Edit Produk */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Ubah Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              {formError && <AlertBanner type="error" message={formError} />}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">Nama Produk *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  {fieldErrors.name && <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Kategori</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Rentang Usia *</label>
                  <select
                    value={form.age_range}
                    onChange={(e) => setForm({ ...form, age_range: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  >
                    {AGE_RANGES.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.value}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.age_range && <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.age_range}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Penerbit *</label>
                  <input
                    type="text"
                    value={form.publisher}
                    onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                    placeholder="Contoh: Ahlan, Namla, Pinisi"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  {fieldErrors.publisher && <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.publisher}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Format Buku / Produk</label>
                  <input
                    type="text"
                    value={form.book_format}
                    onChange={(e) => setForm({ ...form, book_format: e.target.value })}
                    placeholder="Board Book / Hardcover / Softcover / Mainan"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Harga Normal (Rp) *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="85000"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  {fieldErrors.price && <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.price}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Harga Diskon (Opsional)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.discount_price}
                    onChange={(e) => setForm({ ...form, discount_price: e.target.value })}
                    placeholder="Kosongkan jika tidak diskon"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  {fieldErrors.discount_price && (
                    <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.discount_price}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Stok *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  {fieldErrors.stock && <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.stock}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Berat (gram)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.weight_gram}
                    onChange={(e) => setForm({ ...form, weight_gram: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-wrap gap-5 rounded-xl bg-stone-50 p-3">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_preorder}
                      onChange={(e) => setForm({ ...form, is_preorder: e.target.checked })}
                    />
                    Tandai sebagai Pre-Order (PO)
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    />
                    Tampilkan di Produk Pilihan Beranda
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    />
                    Aktif di Katalog
                  </label>
                </div>

                {form.is_preorder && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700">Estimasi Pengiriman Pre-Order</label>
                    <input
                      type="text"
                      value={form.preorder_estimate}
                      onChange={(e) => setForm({ ...form, preorder_estimate: e.target.value })}
                      placeholder="Contoh: Estimasi kirim 14 hari kerja"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Foto Produk (JPG/PNG/WebP, maks. 2 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-bold file:text-emerald-800"
                  />
                  {fieldErrors.image && <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.image}</p>}
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="Atau tempel URL gambar..."
                    className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">Deskripsi Produk *</label>
                  <textarea
                    rows="4"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  {fieldErrors.description && (
                    <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.description}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
