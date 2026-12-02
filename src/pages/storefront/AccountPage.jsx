import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  LogOut,
  Package,
  Save,
  ShoppingBag,
  Truck,
  User,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';
import { fetchCustomerOrders } from '../../services/customerApi.js';
import { formatDateTime, formatRupiah, isValidIndonesianPhone } from '../../utils/formatters.js';

const STATUS_BADGE = {
  'Menunggu pembayaran': 'bg-amber-100 text-amber-800',
  Dibayar: 'bg-emerald-100 text-emerald-800',
  Diproses: 'bg-sky-100 text-sky-800',
  Dikirim: 'bg-indigo-100 text-indigo-800',
  Selesai: 'bg-emerald-700 text-white',
  Gagal: 'bg-rose-100 text-rose-800',
  Kedaluwarsa: 'bg-stone-200 text-stone-700',
  Dibatalkan: 'bg-rose-100 text-rose-800',
};

export default function AccountPage() {
  const navigate = useNavigate();
  const { customer, checking, isAuthenticated, updateProfile, logout } = useCustomerAuth();

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState('');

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

  if (checking || !customer) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-40 animate-pulse rounded-2xl bg-stone-200/70" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-xl font-extrabold text-white">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">{customer.name}</h1>
            <p className="text-sm text-slate-600">{customer.email}</p>
            {customer.phone && <p className="text-xs text-slate-500">{customer.phone}</p>}
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>

      <div className="mt-6 flex gap-2 border-b border-stone-200">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition cursor-pointer ${
            activeTab === 'orders'
              ? 'border-emerald-700 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="h-4 w-4" />
          Pesanan Saya ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition cursor-pointer ${
            activeTab === 'profile'
              ? 'border-emerald-700 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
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
              <div className="h-28 animate-pulse rounded-2xl bg-stone-200/70" />
              <div className="h-28 animate-pulse rounded-2xl bg-stone-200/70" />
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Belum ada riwayat pesanan"
              description="Pesanan yang Anda buat saat masuk akun akan tersimpan otomatis di halaman ini."
              action={
                <Link
                  to="/catalog"
                  className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
                >
                  Mulai Belanja Buku
                </Link>
              }
            />
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-emerald-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{order.order_code}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(order.created_at)}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      STATUS_BADGE[order.status] || 'bg-stone-100 text-slate-700'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {item.product_name_snapshot}{' '}
                        <span className="text-xs text-slate-500">&times; {item.quantity}</span>
                      </span>
                      <span className="shrink-0 font-semibold text-slate-900">
                        {formatRupiah(item.line_total)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
                  <div className="text-sm">
                    <span className="text-slate-500">Total: </span>
                    <span className="font-extrabold text-emerald-800">
                      {formatRupiah(order.total_amount)}
                    </span>
                    {order.tracking_number && (
                      <span className="ml-3 inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        <Truck className="h-3.5 w-3.5" />
                        Resi: {order.tracking_number}
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/order/${encodeURIComponent(order.order_code)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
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
        <form
          onSubmit={handleSaveProfile}
          className="mt-6 space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
        >
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Informasi Profil &amp; Alamat Default</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Data ini akan otomatis mengisi formulir pengiriman saat Anda melakukan checkout.
            </p>
          </div>

          {profileFeedback.message && (
            <AlertBanner type={profileFeedback.type} message={profileFeedback.message} />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="acc-name" className="block text-xs font-bold text-slate-700">
                Nama Lengkap <span className="text-rose-600">*</span>
              </label>
              <input
                id="acc-name"
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="acc-phone" className="block text-xs font-bold text-slate-700">
                Nomor HP / WhatsApp
              </label>
              <input
                id="acc-phone"
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="081234567890"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="acc-city" className="block text-xs font-bold text-slate-700">
                Kota / Kabupaten
              </label>
              <input
                id="acc-city"
                type="text"
                value={profileForm.default_city}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, default_city: e.target.value }))}
                placeholder="Contoh: Kota Depok, Jawa Barat"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="acc-postal" className="block text-xs font-bold text-slate-700">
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
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="acc-address" className="block text-xs font-bold text-slate-700">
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
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
      )}
    </div>
  );
}
