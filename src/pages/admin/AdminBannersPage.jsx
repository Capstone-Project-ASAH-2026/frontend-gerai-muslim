import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import {
  createAdminBanner,
  deleteAdminBanner,
  fetchAdminBanners,
  updateAdminBanner,
} from '../../services/adminApi.js';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  target_url: '/catalog',
  image_url: '',
  sort_order: '1',
  is_active: true,
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadBanners = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      setBanners(await fetchAdminBanners());
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat banner');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Kelola Banner Promo — Admin Gerai Muslim';
    loadBanners();
  }, []);

  const handleEdit = (banner) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      target_url: banner.target_url || '/catalog',
      image_url: banner.image_url || '',
      sort_order: String(banner.sort_order ?? 1),
      is_active: Boolean(banner.is_active),
    });
    setImageFile(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setErrorMsg('Judul banner wajib diisi.');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, typeof v === 'boolean' ? String(v) : String(v)));
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        await updateAdminBanner(editingId, fd);
        setSuccessMsg('Banner promo berhasil diperbarui.');
      } else {
        await createAdminBanner(fd);
        setSuccessMsg('Banner promo baru berhasil ditambahkan.');
      }

      setEditingId(null);
      setForm(EMPTY_FORM);
      setImageFile(null);
      await loadBanners();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan banner');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (banner) => {
    if (!window.confirm(`Hapus banner "${banner.title}"?`)) return;
    try {
      await deleteAdminBanner(banner.id);
      setSuccessMsg(`Banner "${banner.title}" berhasil dihapus.`);
      await loadBanners();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus banner');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manajemen Banner Promo</h1>
        <p className="mt-1 text-sm text-slate-600">
          Atur banner utama di halaman beranda toko untuk menonjolkan promo dan program Pre-Order.
        </p>
      </div>

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}
      {successMsg && <AlertBanner type="success" message={successMsg} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5 h-fit"
        >
          <h2 className="text-base font-extrabold text-slate-900">
            {editingId ? 'Ubah Banner Promo' : 'Tambah Banner Promo'}
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-700">Judul Banner *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Subjudul</label>
            <textarea
              rows="2"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">Target Tautan</label>
              <input
                type="text"
                value={form.target_url}
                onChange={(e) => setForm({ ...form, target_url: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Urutan</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Upload Gambar Banner (Opsional)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-xs text-slate-600"
            />
            <input
              type="text"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="Atau URL gambar banner..."
              className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Banner Aktif
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {saving ? 'Menyimpan...' : editingId ? 'Perbarui' : 'Simpan'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="rounded-xl border border-stone-300 px-3 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-stone-200" />
          ) : (
            banners.map((banner) => (
              <div
                key={banner.id}
                className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      #{banner.sort_order}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        banner.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-slate-600'
                      }`}
                    >
                      {banner.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">{banner.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{banner.subtitle}</p>
                  <p className="mt-1 text-[11px] text-emerald-700">Target: {banner.target_url}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEdit(banner)}
                    className="rounded-lg border border-stone-200 p-2 text-slate-700 hover:bg-stone-100 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(banner)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
