import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, ShoppingBag, User } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';
import { createOrder } from '../../services/api.js';
import { formatRupiah, isValidIndonesianPhone } from '../../utils/formatters.js';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotalAmount, totalItems, clearCart, showToast } = useCart();
  const { customer, isAuthenticated } = useCustomerAuth();

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    city: '',
    postal_code: '',
    shipping_address: '',
    notes: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Checkout — Gerai Muslim';
  }, []);

  useEffect(() => {
    if (!customer) return;
    setForm((prev) => ({
      ...prev,
      customer_name: prev.customer_name || customer.name || '',
      customer_phone: prev.customer_phone || customer.phone || '',
      customer_email: prev.customer_email || customer.email || '',
      city: prev.city || customer.default_city || '',
      postal_code: prev.postal_code || customer.default_postal_code || '',
      shipping_address: prev.shipping_address || customer.default_address || '',
    }));
  }, [customer]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="mb-6 text-2xl font-extrabold text-slate-900">Checkout</h1>
        <EmptyState
          icon={ShoppingBag}
          title="Checkout tidak dapat dilakukan dengan keranjang kosong"
          description="Tambahkan minimal satu produk ke keranjang sebelum mengisi data pengiriman."
          action={
            <Link
              to="/catalog"
              className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Pilih Produk di Katalog
            </Link>
          }
        />
      </div>
    );
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  const validateClient = () => {
    const errors = {};
    if (!form.customer_name.trim()) {
      errors.customer_name = 'Nama penerima wajib diisi';
    }
    if (!form.customer_phone.trim()) {
      errors.customer_phone = 'Nomor HP wajib diisi';
    } else if (!isValidIndonesianPhone(form.customer_phone)) {
      errors.customer_phone = 'Nomor HP hanya boleh berisi angka yang valid (9–15 digit, tanpa huruf)';
    }
    if (form.customer_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email.trim())) {
      errors.customer_email = 'Format email tidak valid';
    }
    if (!form.city.trim()) {
      errors.city = 'Kota / Kabupaten wajib diisi';
    }
    if (!form.shipping_address.trim()) {
      errors.shipping_address = 'Alamat lengkap pengiriman wajib diisi';
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setSubmitError('Mohon periksa kembali kolom yang masih bermasalah.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        ...form,
        items: items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      };

      const order = await createOrder(payload);
      clearCart();
      showToast(`Pesanan ${order.order_code} berhasil dibuat`, 'success');
      navigate(`/order/${encodeURIComponent(order.order_code)}`);
    } catch (error) {
      setSubmitError(error.message || 'Gagal memproses checkout');
      if (Array.isArray(error.errors) && error.errors.length > 0) {
        const mapped = {};
        error.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Checkout &amp; Data Pengiriman</h1>
      <p className="mt-1 text-sm text-slate-600">
        Lengkapi data pengiriman Anda. Pembayaran diverifikasi otomatis melalui Payment Gateway tanpa perlu isi form transfer manual.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-base font-extrabold text-slate-900">Informasi Penerima</h2>

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
              <User className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                Masuk sebagai <strong>{customer?.name}</strong> ({customer?.email}). Pesanan ini akan
                tersimpan otomatis di halaman <strong>Akun Saya</strong>.
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-slate-700">
              <span className="flex items-center gap-2">
                <User className="h-4 w-4 shrink-0 text-emerald-700" />
                Ingin riwayat pesanan tersimpan otomatis di akun Anda?
              </span>
              <Link
                to="/login"
                state={{ from: '/checkout' }}
                className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                Masuk / Daftar
              </Link>
            </div>
          )}

          {submitError && <AlertBanner type="error" message={submitError} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customer_name" className="block text-xs font-bold text-slate-700">
                Nama Lengkap Penerima <span className="text-rose-600">*</span>
              </label>
              <input
                id="customer_name"
                type="text"
                value={form.customer_name}
                onChange={(e) => handleChange('customer_name', e.target.value)}
                placeholder="Contoh: Bunda Aisyah"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                  fieldErrors.customer_name
                    ? 'border-rose-400 bg-rose-50/40'
                    : 'border-stone-300 focus:border-emerald-600'
                }`}
              />
              {fieldErrors.customer_name && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.customer_name}</p>
              )}
            </div>

            <div>
              <label htmlFor="customer_phone" className="block text-xs font-bold text-slate-700">
                Nomor HP / WhatsApp <span className="text-rose-600">*</span>
              </label>
              <input
                id="customer_phone"
                type="tel"
                value={form.customer_phone}
                onChange={(e) => handleChange('customer_phone', e.target.value)}
                placeholder="Contoh: 081234567890"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                  fieldErrors.customer_phone
                    ? 'border-rose-400 bg-rose-50/40'
                    : 'border-stone-300 focus:border-emerald-600'
                }`}
              />
              {fieldErrors.customer_phone && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.customer_phone}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="customer_email" className="block text-xs font-bold text-slate-700">
                Email (Opsional)
              </label>
              <input
                id="customer_email"
                type="email"
                value={form.customer_email}
                onChange={(e) => handleChange('customer_email', e.target.value)}
                placeholder="nama@email.com"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                  fieldErrors.customer_email
                    ? 'border-rose-400 bg-rose-50/40'
                    : 'border-stone-300 focus:border-emerald-600'
                }`}
              />
              {fieldErrors.customer_email && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.customer_email}</p>
              )}
            </div>

            <div>
              <label htmlFor="postal_code" className="block text-xs font-bold text-slate-700">
                Kode Pos
              </label>
              <input
                id="postal_code"
                type="text"
                value={form.postal_code}
                onChange={(e) => handleChange('postal_code', e.target.value)}
                placeholder="16426"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="city" className="block text-xs font-bold text-slate-700">
              Kota / Kabupaten <span className="text-rose-600">*</span>
            </label>
            <input
              id="city"
              type="text"
              value={form.city}
              onChange={(e) => handleChange('city', e.target.value)}
              placeholder="Contoh: Kota Depok, Jawa Barat"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                fieldErrors.city
                  ? 'border-rose-400 bg-rose-50/40'
                  : 'border-stone-300 focus:border-emerald-600'
              }`}
            />
            {fieldErrors.city && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.city}</p>
            )}
          </div>

          <div>
            <label htmlFor="shipping_address" className="block text-xs font-bold text-slate-700">
              Alamat Lengkap Pengiriman <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="shipping_address"
              rows="3"
              value={form.shipping_address}
              onChange={(e) => handleChange('shipping_address', e.target.value)}
              placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan..."
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                fieldErrors.shipping_address
                  ? 'border-rose-400 bg-rose-50/40'
                  : 'border-stone-300 focus:border-emerald-600'
              }`}
            />
            {fieldErrors.shipping_address && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.shipping_address}</p>
            )}
          </div>

          <div>
            <label htmlFor="notes" className="block text-xs font-bold text-slate-700">
              Catatan Pesanan (Opsional)
            </label>
            <input
              id="notes"
              type="text"
              value={form.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Contoh: Bungkus kado / titip pesan untuk admin"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                <p className="font-bold">Pembayaran Otomatis (Payment Gateway Sandbox)</p>
                <p className="mt-0.5 text-emerald-800">
                  Anda tidak perlu mengisi formulir konfirmasi transfer manual. Status pesanan akan
                  otomatis berubah menjadi <strong>Dibayar</strong> setelah simulasi pembayaran berhasil.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
          >
            <CreditCard className="h-4 w-4" />
            {submitting ? 'Membuat Pesanan...' : `Buat Pesanan (${formatRupiah(subtotalAmount)})`}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-slate-900">
              Ringkasan Pesanan ({totalItems} item)
            </h2>
            <ul className="mt-4 divide-y divide-stone-100">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} &times; {formatRupiah(item.price)}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-slate-900">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-stone-200 pt-4">
              <div className="flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Tagihan</span>
                <span className="text-emerald-800">{formatRupiah(subtotalAmount)}</span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-emerald-700" />
                Total dihitung dan divalidasi ulang secara aman di server.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
