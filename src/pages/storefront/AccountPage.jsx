import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  LogOut,
  Package,
  Save,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';
import { fetchCustomerOrders } from '../../services/customerApi.js';
import { formatDateTime, formatRupiah, isValidIndonesianPhone } from '../../utils/formatters.js';

const STATUS_BADGE = {
  'Menunggu pembayaran': 'bg-gm-ochre-soft text-gm-ochre',
  Dibayar: 'bg-gm-forest-soft text-gm-forest',
  Diproses: 'bg-gm-linen text-gm-ink',
  Dikirim: 'bg-gm-forest-soft text-gm-forest border border-gm-forest/20',
  Selesai: 'bg-gm-forest text-white',
  Gagal: 'bg-gm-terracotta-soft text-gm-terracotta',
  Kedaluwarsa: 'bg-gm-linen text-gm-ink-muted',
  Dibatalkan: 'bg-gm-terracotta-soft text-gm-terracotta',
};

export default function AccountPage() {
  const navigate = useNavigate();
  const {
    customer,
    checking,
    authNotice,
    isAuthenticated,
    updateProfile,
    requestAccountDeletion,
    clearAuthNotice,
    logout,
  } = useCustomerAuth();

  const [activeTab, setActiveTab] = useState('orders');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    default_city: '',
    default_postal_code: '',
    default_address: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    document.title = 'Akun Saya — Gerai Muslim';
  }, []);

  useEffect(() => {
    if (!checking && !isAuthenticated) {
      navigate('/login', { replace: true, state: { from: '/account' } });
    }
  }, [checking, isAuthenticated, navigate]);

  useEffect(() => {
    if (customer) {
      setProfileForm({
        name: customer.name || '',
        phone: customer.phone || '',
        default_city: customer.default_city || '',
        default_postal_code: customer.default_postal_code || '',
        default_address: customer.default_address || '',
      });
    }
  }, [customer]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let mounted = true;
    setLoadingOrders(true);
    setOrdersError('');

    fetchCustomerOrders()
      .then((data) => {
        if (mounted) setOrders(data);
      })
      .catch((err) => {
        if (mounted) setOrdersError(err.message || 'Gagal memuat riwayat pesanan Anda.');
      })
      .finally(() => {
        if (mounted) setLoadingOrders(false);
      });

    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileFeedback({ type: '', message: '' });

    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      setProfileFeedback({ type: 'error', message: 'Nama lengkap wajib diisi minimal 2 karakter.' });
      return;
    }
    if (profileForm.phone.trim() && !isValidIndonesianPhone(profileForm.phone)) {
      setProfileFeedback({
        type: 'error',
        message: 'Nomor HP hanya boleh berisi angka yang valid (9–15 digit).',
      });
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim() || null,
        default_city: profileForm.default_city.trim() || null,
        default_postal_code: profileForm.default_postal_code.trim() || null,
        default_address: profileForm.default_address.trim() || null,
      });
      setProfileFeedback({ type: 'success', message: 'Profil dan alamat pengiriman berhasil disimpan.' });
    } catch (err) {
      setProfileFeedback({ type: 'error', message: err.message || 'Gagal menyimpan profil.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const openDeleteModal = () => {
    setDeletePassword('');
    setDeleteConfirmText('');
    setDeleteError('');
    setDeleteModalOpen(true);
  };

  const handleConfirmAccountDeletion = async (event) => {
    event.preventDefault();
    setDeleteError('');

    if (deleteConfirmText.trim().toUpperCase() !== 'HAPUS') {
      setDeleteError('Ketik kata HAPUS pada kolom konfirmasi untuk melanjutkan.');
      return;
    }

    if (customer?.auth_provider !== 'google' && !deletePassword) {
      setDeleteError('Masukkan kata sandi Anda saat ini untuk verifikasi.');
      return;
    }

    setDeletingAccount(true);
    try {
      const result = await requestAccountDeletion({
        password: deletePassword,
        confirmationText: deleteConfirmText.trim(),
      });
      setDeleteModalOpen(false);
      navigate('/login', {
        replace: true,
        state: {
          deletionNotice:
            'Pengajuan penghapusan akun berhasil dicatat. Akun Anda akan dihapus permanen setelah 30 hari apabila tidak ada login ulang.',
          deletionScheduledAt: result?.deletion_scheduled_at || null,
        },
      });
    } catch (err) {
      setDeleteError(err.message || 'Gagal mengajukan penghapusan akun.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const estimatedDeletionDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));

  if (checking || !customer) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-40 animate-pulse rounded-lg bg-gm-linen" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 rounded-lg border border-gm-border bg-gm-surface p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {customer.avatar_url && !avatarFailed ? (
            <img
              src={customer.avatar_url}
              alt={customer.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-13 w-13 rounded-lg border border-gm-border object-cover shrink-0"
            />
          ) : (
            <div className="flex h-13 w-13 items-center justify-center rounded-lg bg-gm-forest font-serif text-xl font-semibold text-white shrink-0">
              {customer.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-serif text-xl font-semibold text-gm-ink">{customer.name}</h1>
            <p className="text-sm text-gm-ink-muted">{customer.email}</p>
            {customer.phone && <p className="text-xs text-gm-ink-subtle">{customer.phone}</p>}
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gm-terracotta/30 bg-gm-terracotta-soft px-4 py-2 text-sm font-semibold text-gm-terracotta transition hover:bg-gm-terracotta hover:text-white cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>

      {authNotice && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-gm-forest/30 bg-gm-forest-soft px-4 py-3 text-xs font-medium text-gm-forest">
          <span>{authNotice}</span>
          <button
            type="button"
            onClick={clearAuthNotice}
            aria-label="Tutup pemberitahuan"
            className="rounded p-1 text-gm-forest hover:bg-gm-forest/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {(!customer.phone || !customer.default_address) && activeTab !== 'profile' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gm-ochre/30 bg-gm-ochre-soft px-4 py-3 text-xs text-gm-ink">
          <p className="leading-relaxed">
            Lengkapi <strong>Nomor HP</strong> dan <strong>Alamat Pengiriman Default</strong> agar formulir checkout terisi otomatis saat berbelanja.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="shrink-0 rounded-lg bg-gm-forest px-3 py-1.5 font-semibold text-white transition hover:bg-gm-forest-hover cursor-pointer"
          >
            Lengkapi Profil
          </button>
        </div>
      )}

      <div className="mt-6 flex gap-4 border-b border-gm-border">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 border-b-2 px-2 py-3 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'orders'
              ? 'border-gm-forest text-gm-forest'
              : 'border-transparent text-gm-ink-muted hover:text-gm-ink'
          }`}
        >
          <Package className="h-4 w-4" />
          Pesanan Saya ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 border-b-2 px-2 py-3 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'profile'
              ? 'border-gm-forest text-gm-forest'
              : 'border-transparent text-gm-ink-muted hover:text-gm-ink'
          }`}
        >
          <User className="h-4 w-4" />
          Profil &amp; Alamat
        </button>
      </div>

      {activeTab === 'orders' && (
        <div className="mt-6 space-y-4">
          {ordersError && <AlertBanner type="error" message={ordersError} />}

          {loadingOrders ? (
            <div className="space-y-3">
              <div className="h-28 animate-pulse rounded-lg bg-gm-linen" />
              <div className="h-28 animate-pulse rounded-lg bg-gm-linen" />
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Belum ada riwayat pesanan"
              description="Pesanan yang Anda buat saat masuk akun akan tersimpan otomatis di halaman ini."
              action={
                <Link
                  to="/catalog"
                  className="rounded-lg bg-gm-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-gm-forest-hover"
                >
                  Mulai Belanja Buku
                </Link>
              }
            />
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-lg border border-gm-border bg-gm-surface p-5 transition hover:border-gm-border-strong"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gm-border pb-3">
                  <div>
                    <p className="font-mono text-sm font-semibold text-gm-ink">{order.order_code}</p>
                    <p className="text-xs text-gm-ink-subtle">{formatDateTime(order.created_at)}</p>
                  </div>
                  <span
                    className={`rounded-sm px-2.5 py-1 text-xs font-semibold ${
                      STATUS_BADGE[order.status] || 'bg-gm-linen text-gm-ink'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <ul className="mt-3 space-y-1.5 text-sm text-gm-ink-muted">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-gm-ink">
                        {item.product_name_snapshot}{' '}
                        <span className="tabular-nums text-xs text-gm-ink-subtle">&times; {item.quantity}</span>
                      </span>
                      <span className="tabular-nums shrink-0 font-semibold text-gm-ink">
                        {formatRupiah(item.line_total)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gm-border pt-3">
                  <div className="text-sm">
                    <span className="text-gm-ink-subtle">Total: </span>
                    <span className="tabular-nums font-bold text-gm-forest">
                      {formatRupiah(order.total_amount)}
                    </span>
                    {order.tracking_number && (
                      <span className="ml-3 inline-flex items-center gap-1 rounded-sm bg-gm-linen px-2 py-0.5 font-mono text-xs font-medium text-gm-ink">
                        <Truck className="h-3.5 w-3.5 text-gm-forest" />
                        Resi: {order.tracking_number}
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/order/${encodeURIComponent(order.order_code)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2 text-xs font-semibold text-gm-ink transition hover:border-gm-forest hover:text-gm-forest"
                  >
                    Lihat Detail &amp; Bayar
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 rounded-lg border border-gm-border bg-gm-surface p-6"
          >
            <div>
              <h2 className="font-serif text-lg font-semibold text-gm-ink">
                Informasi Profil &amp; Alamat Default
              </h2>
              <p className="mt-0.5 text-xs text-gm-ink-muted">
                Data ini akan otomatis mengisi formulir pengiriman saat Anda melakukan checkout.
              </p>
            </div>

            {profileFeedback.message && (
              <AlertBanner type={profileFeedback.type} message={profileFeedback.message} />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="acc-name" className="block text-xs font-semibold text-gm-ink">
                  Nama Lengkap <span className="text-gm-terracotta">*</span>
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:border-gm-forest focus:bg-gm-surface focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="acc-phone" className="block text-xs font-semibold text-gm-ink">
                  Nomor HP / WhatsApp
                </label>
                <input
                  id="acc-phone"
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="081234567890"
                  className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:border-gm-forest focus:bg-gm-surface focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="acc-city" className="block text-xs font-semibold text-gm-ink">
                  Kota / Kabupaten
                </label>
                <input
                  id="acc-city"
                  type="text"
                  value={profileForm.default_city}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, default_city: e.target.value }))}
                  placeholder="Contoh: Kota Depok, Jawa Barat"
                  className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:border-gm-forest focus:bg-gm-surface focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="acc-postal" className="block text-xs font-semibold text-gm-ink">
                  Kode Pos
                </label>
                <input
                  id="acc-postal"
                  type="text"
                  value={profileForm.default_postal_code}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, default_postal_code: e.target.value }))
                  }
                  placeholder="16426"
                  className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:border-gm-forest focus:bg-gm-surface focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="acc-address" className="block text-xs font-semibold text-gm-ink">
                Alamat Pengiriman Default
              </label>
              <textarea
                id="acc-address"
                rows="3"
                value={profileForm.default_address}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, default_address: e.target.value }))
                }
                placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan..."
                className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:border-gm-forest focus:bg-gm-surface focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gm-forest-hover disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>

          {/* Kartu Hapus Akun (Masa Tunggu 30 Hari) */}
          <section className="rounded-lg border border-gm-terracotta/30 bg-gm-terracotta-soft/40 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2 className="flex items-center gap-2 font-serif text-base font-semibold text-gm-terracotta">
                  <AlertTriangle className="h-4 w-4" />
                  Hapus Akun
                </h2>
                <p className="text-xs leading-relaxed text-gm-ink-muted">
                  Pengajuan hapus akun memiliki <strong>masa tunggu 30 hari</strong>. Jika Anda masuk (login) kembali sebelum 30 hari berakhir, penghapusan otomatis dibatalkan dan akun langsung pulih.
                </p>
              </div>
              <button
                type="button"
                onClick={openDeleteModal}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-gm-terracotta/40 bg-white px-4 py-2 text-xs font-semibold text-gm-terracotta transition hover:bg-gm-terracotta hover:text-white cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Ajukan Hapus Akun
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Modal Konfirmasi Pengajuan Hapus Akun 30 Hari */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gm-border bg-gm-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-gm-border pb-3">
              <div>
                <h3 className="font-serif text-lg font-semibold text-gm-terracotta">
                  Konfirmasi Hapus Akun
                </h3>
                <p className="mt-0.5 text-xs text-gm-ink-muted">
                  Jadwal hapus permanen: <strong>{estimatedDeletionDate}</strong> (30 hari)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="rounded-lg p-1 text-gm-ink-subtle hover:bg-gm-linen cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmAccountDeletion} className="mt-4 space-y-4">
              <div className="rounded-lg border border-gm-ochre/30 bg-gm-ochre-soft p-3 text-xs leading-relaxed text-gm-ink">
                Selama <strong>30 hari</strong> ke depan akun Anda dinonaktifkan sementara. Cukup <strong>login kembali</strong> sebelum tanggal <strong>{estimatedDeletionDate}</strong> jika ingin membatalkan penghapusan.
              </div>

              {deleteError && <AlertBanner type="error" message={deleteError} />}

              {customer.auth_provider !== 'google' && (
                <div>
                  <label htmlFor="del-password" className="block text-xs font-semibold text-gm-ink">
                    Kata Sandi Saat Ini <span className="text-gm-terracotta">*</span>
                  </label>
                  <input
                    id="del-password"
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Masukkan kata sandi Anda"
                    className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2 text-sm text-gm-ink focus:border-gm-terracotta focus:bg-gm-surface focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="del-confirm" className="block text-xs font-semibold text-gm-ink">
                  Ketik <span className="font-mono text-gm-terracotta">HAPUS</span> untuk konfirmasi{' '}
                  <span className="text-gm-terracotta">*</span>
                </label>
                <input
                  id="del-confirm"
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="HAPUS"
                  className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2 text-sm text-gm-ink focus:border-gm-terracotta focus:bg-gm-surface focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  className="rounded-lg border border-gm-border-strong bg-white px-4 py-2 text-xs font-semibold text-gm-ink hover:bg-gm-linen cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={deletingAccount}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gm-terracotta px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingAccount ? 'Memproses...' : 'Ya, Jadwalkan Hapus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
