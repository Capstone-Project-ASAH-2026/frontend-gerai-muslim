import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from '../../services/adminApi.js';

const EMPTY_FORM = { name: '', slug: '', description: '', sort_order: '0', is_active: true };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      setCategories(await fetchAdminCategories());
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat kategori');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Kelola Kategori — Admin Gerai Muslim';
    loadCategories();
  }, []);

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      sort_order: String(cat.sort_order ?? 0),
      is_active: Boolean(cat.is_active),
    });
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleReset = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setErrorMsg('Nama kategori wajib diisi.');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        description: form.description.trim(),
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      };
      if (editingId) {
        await updateAdminCategory(editingId, payload);
        setSuccessMsg('Kategori berhasil diperbarui.');
      } else {
        await createAdminCategory(payload);
        setSuccessMsg('Kategori baru berhasil ditambahkan.');
      }
      handleReset();
      await loadCategories();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan kategori');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
    setErrorMsg('');
    try {
      await deleteAdminCategory(cat.id);
      setSuccessMsg(`Kategori "${cat.name}" berhasil dihapus.`);
      await loadCategories();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus kategori');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gm-forest">
          Taksonomi Katalog
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-gm-ink sm:text-3xl">
          Manajemen Kategori
        </h1>
        <p className="mt-1 text-sm text-gm-ink-muted">
          Kelola kategori utama toko agar katalog tetap terstruktur, bersih, dan bebas duplikasi.
        </p>
      </div>

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}
      {successMsg && <AlertBanner type="success" message={successMsg} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-gm-border bg-white p-5 shadow-xs lg:col-span-4 h-fit"
        >
          <h2 className="text-base font-extrabold text-slate-900">
            {editingId ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-700">Nama Kategori *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Tauhid & Aqidah"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Slug URL (Opsional)</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="Otomatis dari nama kategori"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Deskripsi Singkat</label>
            <textarea
              rows="2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">Urutan</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Aktif
              </label>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gm-forest px-4 py-2.5 text-xs font-bold text-white transition hover:bg-gm-forest-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {saving ? 'Menyimpan...' : editingId ? 'Perbarui' : 'Simpan'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-stone-300 px-3 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-gm-border bg-white shadow-xs lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-slate-600">
                <tr className="border-b border-stone-200">
                  <th className="px-4 py-3 font-bold">Urutan</th>
                  <th className="px-4 py-3 font-bold">Kategori</th>
                  <th className="px-4 py-3 font-bold">Produk</th>
                  <th className="px-4 py-3 text-right font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="px-4 py-6 text-center text-slate-500">
                      Memuat kategori...
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="px-4 py-3 font-bold text-slate-600">{cat.sort_order}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{cat.name}</p>
                        <p className="text-[11px] text-slate-500">/{cat.slug}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{cat.product_count} produk</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEdit(cat)}
                            className="rounded-lg border border-stone-200 p-1.5 text-slate-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(cat)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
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
        </div>
      </div>
    </div>
  );
}
