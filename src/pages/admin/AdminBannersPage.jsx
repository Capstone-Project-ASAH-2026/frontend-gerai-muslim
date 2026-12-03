import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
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

function getNextSortOrder(list) {
  if (!Array.isArray(list) || list.length === 0) return '1';
  const maxOrder = list.reduce((max, item) => Math.max(max, Number(item.sort_order) || 0), 0);
  return String(maxOrder + 1);
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const fileInputRef = useRef(null);

  const filePreviewUrl = useMemo(() => {
    if (!imageFile) return '';
    return URL.createObjectURL(imageFile);
  }, [imageFile]);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    };
  }, [filePreviewUrl]);

  const loadBanners = useCallback(async ({ resetSortOrder = false } = {}) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchAdminBanners();
      setBanners(list);
      if (resetSortOrder) {
        setForm((prev) => ({ ...prev, sort_order: getNextSortOrder(list) }));
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat banner');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Kelola Banner Promo — Admin Gerai Muslim';
    loadBanners({ resetSortOrder: true });
  }, [loadBanners]);

  const resetForm = (list = banners) => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: getNextSortOrder(list) });
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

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
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setErrorMsg('');
    setSuccessMsg('');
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
        setSuccessMsg('Banner promo berhasil diperbarui dan langsung tampil di Beranda toko.');
      } else {
        await createAdminBanner(fd);
        setSuccessMsg('Banner promo baru berhasil ditambahkan ke Beranda toko.');
      }

      const freshList = await fetchAdminBanners();
      setBanners(freshList);
      resetForm(freshList);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan banner');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= banners.length || reordering) return;

    setReordering(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const reordered = [...banners];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);

      // Normalisasi sort_order 1..N agar tidak ada nomor kembar
      await Promise.all(
        reordered.map((item, idx) => {
          const nextOrder = idx + 1;
          if (Number(item.sort_order) === nextOrder) return Promise.resolve();
          const fd = new FormData();
          fd.append('sort_order', String(nextOrder));
          return updateAdminBanner(item.id, fd);
        })
      );

      const freshList = await fetchAdminBanners();
      setBanners(freshList);
      if (!editingId) {
        setForm((prev) => ({ ...prev, sort_order: getNextSortOrder(freshList) }));
      }
      setSuccessMsg(`Urutan banner "${moved.title}" berhasil diperbarui ke posisi #${targetIndex + 1}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengubah urutan banner');
    } finally {
      setReordering(false);
    }
  };

  const handleDelete = async (banner) => {
    if (!window.confirm(`Hapus banner "${banner.title}"?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await deleteAdminBanner(banner.id);
      setSuccessMsg(`Banner "${banner.title}" berhasil dihapus.`);
      const freshList = await fetchAdminBanners();
      setBanners(freshList);
      if (editingId === banner.id) {
        resetForm(freshList);
      } else if (!editingId) {
        setForm((prev) => ({ ...prev, sort_order: getNextSortOrder(freshList) }));
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus banner');
    }
  };

  const activePreviewUrl = filePreviewUrl || form.image_url;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gm-forest">
          Etalase Beranda
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-gm-ink sm:text-3xl">
          Manajemen Banner Promo
        </h1>
        <p className="mt-1 text-sm text-gm-ink-muted">
          Banner aktif beserta fotonya akan tampil di <strong>Slider Banner Promo</strong> paling atas halaman Beranda toko sesuai urutan <strong>#1, #2, #3</strong>. Gunakan tombol panah <strong>&uarr; / &darr;</strong> untuk mengatur posisi tanpa bentrok.
        </p>
      </div>

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}
      {successMsg && <AlertBanner type="success" message={successMsg} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-2xl border border-gm-border bg-white p-5 shadow-xs lg:col-span-5"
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
              placeholder="Contoh: Diskon Spesial Buku Sirah Anak"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Subjudul</label>
            <textarea
              rows="2"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="Keterangan singkat promo atau jadwal Pre-Order..."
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
                placeholder="/catalog"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Urutan Tampil</label>
              <input
                type="number"
                min="1"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Upload Gambar Banner
            </label>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Ukuran ideal: <strong>1600 &times; 500 px</strong> (rasio <strong>16:5</strong>), format JPG/PNG/WebP maks. 2 MB. Disarankan objek di kanan dan sisi kiri agak tenang agar teks judul mudah dibaca.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="mt-1.5 block w-full text-xs text-slate-600"
            />
            <input
              type="text"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="Atau URL gambar banner..."
              className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            {activePreviewUrl && (
              <div className="mt-2.5 aspect-[16/5] overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                <img
                  src={activePreviewUrl}
                  alt="Pratinjau gambar banner"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Banner Aktif (Tampil di Beranda)
          </label>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {saving ? 'Menyimpan...' : editingId ? 'Perbarui' : 'Simpan'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm()}
                className="cursor-pointer rounded-xl border border-stone-300 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-stone-100"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-stone-200" />
          ) : banners.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-slate-500">
              Belum ada banner promo. Tambahkan banner pertama di formulir sebelah kiri.
            </div>
          ) : (
            banners.map((banner, idx) => (
              <div
                key={banner.id}
                className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="aspect-[16/5] w-full shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 sm:w-44">
                  {banner.image_url ? (
                    <img
                      src={banner.image_url}
                      alt={banner.title}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      Urutan #{banner.sort_order}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        banner.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-slate-600'
                      }`}
                    >
                      {banner.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 line-clamp-1 text-sm font-bold text-slate-900">{banner.title}</h3>
                  {banner.subtitle && (
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{banner.subtitle}</p>
                  )}
                  <p className="mt-1 truncate text-[11px] text-emerald-700">Target: {banner.target_url}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0 || reordering}
                    onClick={() => handleMove(idx, -1)}
                    title="Naikkan urutan"
                    aria-label={`Naikkan urutan ${banner.title}`}
                    className="cursor-pointer rounded-lg border border-stone-200 p-2 text-slate-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === banners.length - 1 || reordering}
                    onClick={() => handleMove(idx, 1)}
                    title="Turunkan urutan"
                    aria-label={`Turunkan urutan ${banner.title}`}
                    className="cursor-pointer rounded-lg border border-stone-200 p-2 text-slate-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(banner)}
                    title="Ubah banner"
                    aria-label={`Ubah ${banner.title}`}
                    className="cursor-pointer rounded-lg border border-stone-200 p-2 text-slate-700 hover:bg-stone-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(banner)}
                    title="Hapus banner"
                    aria-label={`Hapus ${banner.title}`}
                    className="cursor-pointer rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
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
