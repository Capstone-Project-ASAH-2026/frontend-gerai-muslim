import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { fetchOrderByCode, simulateSandboxPayment } from '../../services/api.js';
import { formatDateTime, formatRupiah } from '../../utils/formatters.js';

const STEPS = ['Menunggu pembayaran', 'Dibayar', 'Diproses', 'Dikirim', 'Selesai'];

const STATUS_BADGE = {
  'Menunggu pembayaran': 'bg-amber-100 text-amber-800',
  Dibayar: 'bg-emerald-100 text-emerald-800',
  Diproses: 'bg-sky-100 text-sky-800',
  Dikirim: 'bg-indigo-100 text-indigo-800',
  Selesai: 'bg-emerald-700 text-white',
  Gagal: 'bg-rose-100 text-rose-800',
  Kedaluwarsa: 'bg-stone-200 text-slate-700',
  Dibatalkan: 'bg-rose-100 text-rose-800',
};

export default function OrderStatusPage() {
  const { orderCode } = useParams();
  const navigate = useNavigate();
  const { showToast } = useCart();

  const [codeInput, setCodeInput] = useState(orderCode || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderCode));
  const [simulating, setSimulating] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadOrder = useCallback(async (code) => {
    if (!code) {
      setOrder(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchOrderByCode(code);
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setErrorMsg(err.message || 'Pesanan tidak ditemukan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = orderCode ? `Pesanan ${orderCode} — Gerai Muslim` : 'Lacak Pesanan — Gerai Muslim';
    setCodeInput(orderCode || '');
    loadOrder(orderCode);
  }, [orderCode, loadOrder]);

  const handleTrackSubmit = (event) => {
    event.preventDefault();
    const cleaned = codeInput.trim();
    if (!cleaned) return;
    navigate(`/order/${encodeURIComponent(cleaned)}`);
  };

  const handleSimulate = async (outcome) => {
    if (!order) return;
    setSimulating(outcome);
    setErrorMsg('');
    try {
      await simulateSandboxPayment({ order_code: order.order_code, outcome });
      await loadOrder(order.order_code);
      const label =
        outcome === 'paid'
          ? 'Pembayaran berhasil diverifikasi otomatis'
          : outcome === 'expired'
          ? 'Status pembayaran diperbarui menjadi Kedaluwarsa'
          : 'Status pembayaran diperbarui menjadi Gagal';
      showToast(label, outcome === 'paid' ? 'success' : 'info');
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menjalankan simulasi pembayaran sandbox');
      showToast(err.message || 'Simulasi gagal', 'error');
    } finally {
      setSimulating('');
    }
  };

  const activeStepIndex = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Lacak Status Pesanan &amp; Pembayaran
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Masukkan kode pesanan Anda (contoh: <code className="font-semibold text-emerald-800">GM-20261202-XXXXXX</code>) untuk melihat status pembayaran otomatis dan nomor resi pengiriman.
      </p>

      <form onSubmit={handleTrackSubmit} className="mt-5 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Masukkan kode pesanan..."
            className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 cursor-pointer"
        >
          Lacak
        </button>
      </form>

      {errorMsg && (
        <div className="mt-6">
          <AlertBanner type="error" title="Terjadi kendala" message={errorMsg} />
        </div>
      )}

      {loading && <div className="mt-6 h-64 animate-pulse rounded-2xl bg-stone-200" />}

      {!loading && order && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Kode Pesanan</p>
                <p className="mt-0.5 text-xl font-extrabold text-slate-900">{order.order_code}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Dibuat pada {formatDateTime(order.created_at)} · Penerima: <strong>{order.customer_name}</strong> ({order.city})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    STATUS_BADGE[order.status] || 'bg-stone-100 text-slate-800'
                  }`}
                >
                  {order.status === 'Menunggu pembayaran' ? (
                    <Clock className="h-3.5 w-3.5" />
                  ) : order.status === 'Gagal' || order.status === 'Dibatalkan' ? (
                    <XCircle className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {order.status}
                </span>
                <button
                  type="button"
                  onClick={() => loadOrder(order.order_code)}
                  title="Muat ulang status"
                  className="rounded-xl border border-stone-200 p-2 text-slate-600 hover:bg-stone-100 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {activeStepIndex >= 0 && (
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {STEPS.map((step, idx) => {
                  const done = idx <= activeStepIndex;
                  return (
                    <div
                      key={step}
                      className={`rounded-xl border p-2.5 text-center text-xs font-semibold ${
                        done
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'border-stone-200 bg-stone-50 text-slate-400'
                      }`}
                    >
                      <span className="block text-[10px] opacity-75">Tahap {idx + 1}</span>
                      <span className="mt-0.5 block">{step}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Panel Pembayaran Otomatis Sandbox */}
            {order.status === 'Menunggu pembayaran' && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
                    <CreditCard className="h-4 w-4 text-amber-700" />
                    Pembayaran Otomatis —{' '}
                    {order.payment_mode === 'midtrans_sandbox'
                      ? 'Midtrans Sandbox'
                      : 'Mode Simulasi Sandbox Lokal'}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Webhook SHA-512 Aktif
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-amber-900">
                  Tidak perlu mengisi formulir konfirmasi transfer manual. Selesaikan simulasi pembayaran di bawah agar status pesanan langsung diperbarui otomatis melalui notifikasi webhook terverifikasi.
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {order.snap_redirect_url && (
                    <a
                      href={order.snap_redirect_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      Bayar via Midtrans Sandbox
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={Boolean(simulating)}
                    onClick={() => handleSimulate('paid')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {simulating === 'paid' ? 'Memproses...' : 'Simulasi Bayar Berhasil'}
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(simulating)}
                    onClick={() => handleSimulate('failed')}
                    className="rounded-xl border border-rose-300 bg-white px-3.5 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                  >
                    {simulating === 'failed' ? 'Memproses...' : 'Simulasi Gagal'}
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(simulating)}
                    onClick={() => handleSimulate('expired')}
                    className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
                  >
                    {simulating === 'expired' ? 'Memproses...' : 'Simulasi Kedaluwarsa'}
                  </button>
                </div>
              </div>
            )}

            {order.payment_status === 'paid' && (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-bold">Pembayaran Terverifikasi Otomatis</p>
                  <p className="text-xs text-emerald-800">
                    Diterima pada {formatDateTime(order.paid_at)} · Tidak memerlukan konfirmasi manual.
                  </p>
                </div>
              </div>
            )}

            {order.tracking_number && (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
                <Truck className="h-5 w-5 shrink-0 text-indigo-700" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                    Nomor Resi Pengiriman
                  </p>
                  <p className="font-extrabold">{order.tracking_number}</p>
                </div>
              </div>
            )}

            <div className="mt-6">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Package className="h-4 w-4 text-emerald-700" />
                Rincian Item Pesanan
              </h2>
              <ul className="mt-3 divide-y divide-stone-100 rounded-xl border border-stone-200 px-4">
                {(order.items || []).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{item.product_name_snapshot}</p>
                      <p className="text-xs text-slate-500">
                        {item.quantity} &times; {formatRupiah(item.unit_price_snapshot)}
                        {item.is_preorder_snapshot ? ' · Pre-Order' : ''}
                      </p>
                    </div>
                    <span className="font-bold text-slate-900">{formatRupiah(item.line_total)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Pembayaran</span>
                <span className="text-emerald-800">{formatRupiah(order.total_amount)}</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link to="/catalog" className="text-sm font-bold text-emerald-700 hover:text-emerald-800">
              &larr; Kembali Belanja di Katalog
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
