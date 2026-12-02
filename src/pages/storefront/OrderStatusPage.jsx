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
  'Menunggu pembayaran': 'bg-gm-ochre-soft text-gm-ochre',
  Dibayar: 'bg-gm-forest-soft text-gm-forest',
  Diproses: 'bg-gm-linen text-gm-ink',
  Dikirim: 'bg-gm-forest-soft text-gm-forest border border-gm-forest/20',
  Selesai: 'bg-gm-forest text-white',
  Gagal: 'bg-gm-terracotta-soft text-gm-terracotta',
  Kedaluwarsa: 'bg-gm-linen text-gm-ink-muted',
  Dibatalkan: 'bg-gm-terracotta-soft text-gm-terracotta',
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
          ? 'Pembayaran berhasil terkonfirmasi'
          : outcome === 'expired'
          ? 'Status pembayaran diperbarui menjadi Kedaluwarsa'
          : 'Status pembayaran diperbarui menjadi Gagal';
      showToast(label, outcome === 'paid' ? 'success' : 'info');
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menjalankan simulasi pembayaran');
      showToast(err.message || 'Simulasi gagal', 'error');
    } finally {
      setSimulating('');
    }
  };

  const activeStepIndex = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-gm-border pb-5">
        <h1 className="font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
          Lacak Pesanan &amp; Pengiriman
        </h1>
        <p className="mt-1 text-sm text-gm-ink-muted">
          Masukkan kode pesanan Anda (misal:{' '}
          <code className="font-mono text-xs font-semibold text-gm-forest">GM-20261202-XXXXXX</code>) untuk
          memeriksa status pembayaran dan nomor resi.
        </p>
      </div>

      <form onSubmit={handleTrackSubmit} className="mt-6 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gm-ink-subtle" />
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Masukkan kode pesanan..."
            className="w-full rounded-lg border border-gm-border-strong bg-gm-surface py-2.5 pl-10 pr-4 font-mono text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-gm-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-gm-forest-hover cursor-pointer"
        >
          Lacak
        </button>
      </form>

      {errorMsg && (
        <div className="mt-6">
          <AlertBanner type="error" title="Terjadi kendala" message={errorMsg} />
        </div>
      )}

      {loading && <div className="mt-6 h-64 animate-pulse rounded-lg bg-gm-linen" />}

      {!loading && order && (
        <div className="mt-6 space-y-6">
          <div className="rounded-lg border border-gm-border bg-gm-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gm-border pb-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
                  Kode Pesanan
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-gm-ink">{order.order_code}</p>
                <p className="mt-1 text-xs text-gm-ink-muted">
                  Dibuat pada {formatDateTime(order.created_at)} · Penerima:{' '}
                  <strong className="text-gm-ink">{order.customer_name}</strong> ({order.city})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold ${
                    STATUS_BADGE[order.status] || 'bg-gm-linen text-gm-ink'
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
                  className="rounded-lg border border-gm-border bg-gm-paper p-2 text-gm-ink-muted hover:text-gm-ink cursor-pointer"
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
                      className={`rounded-lg border p-2.5 text-center text-xs font-semibold ${
                        done
                          ? 'border-gm-forest/25 bg-gm-forest-soft text-gm-forest'
                          : 'border-gm-border bg-gm-paper text-gm-ink-subtle'
                      }`}
                    >
                      <span className="block text-[10px] opacity-75">Tahap {idx + 1}</span>
                      <span className="mt-0.5 block">{step}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Panel Pembayaran */}
            {order.status === 'Menunggu pembayaran' && (
              <div className="mt-5 rounded-lg border border-gm-ochre/30 bg-gm-ochre-soft p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-semibold text-gm-ink">
                    <CreditCard className="h-4 w-4 text-gm-ochre" />
                    Pembayaran Pesanan —{' '}
                    {order.payment_mode === 'midtrans_sandbox'
                      ? 'Midtrans Sandbox'
                      : 'Mode Simulasi Pembayaran'}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-sm border border-gm-forest/20 bg-gm-surface px-2.5 py-0.5 text-[11px] font-semibold text-gm-forest">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verifikasi Otomatis
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-gm-ink-muted">
                  Selesaikan pembayaran melalui tombol di bawah ini. Status pesanan akan langsung berubah
                  menjadi <strong>Dibayar</strong> secara otomatis setelah transaksi diterima.
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {order.snap_redirect_url && (
                    <a
                      href={order.snap_redirect_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gm-forest px-4 py-2.5 text-xs font-semibold text-white hover:bg-gm-forest-hover"
                    >
                      Bayar via Midtrans Sandbox
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={Boolean(simulating)}
                    onClick={() => handleSimulate('paid')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gm-forest px-4 py-2.5 text-xs font-semibold text-white hover:bg-gm-forest-hover disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {simulating === 'paid' ? 'Memproses...' : 'Simulasi Bayar Berhasil'}
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(simulating)}
                    onClick={() => handleSimulate('failed')}
                    className="rounded-lg border border-gm-terracotta/30 bg-gm-surface px-3.5 py-2.5 text-xs font-semibold text-gm-terracotta hover:bg-gm-terracotta-soft disabled:opacity-50 cursor-pointer"
                  >
                    {simulating === 'failed' ? 'Memproses...' : 'Simulasi Gagal'}
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(simulating)}
                    onClick={() => handleSimulate('expired')}
                    className="rounded-lg border border-gm-border-strong bg-gm-surface px-3.5 py-2.5 text-xs font-semibold text-gm-ink-muted hover:bg-gm-linen disabled:opacity-50 cursor-pointer"
                  >
                    {simulating === 'expired' ? 'Memproses...' : 'Simulasi Kedaluwarsa'}
                  </button>
                </div>
              </div>
            )}

            {order.payment_status === 'paid' && (
              <div className="mt-5 flex items-center gap-3 rounded-lg border border-gm-forest/25 bg-gm-forest-soft p-4 text-sm text-gm-forest">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">Pembayaran Sudah Diterima</p>
                  <p className="text-xs opacity-90">
                    Terkonfirmasi pada {formatDateTime(order.paid_at)}. Pesanan Anda sedang disiapkan.
                  </p>
                </div>
              </div>
            )}

            {order.tracking_number && (
              <div className="mt-5 flex items-center gap-3 rounded-lg border border-gm-border bg-gm-linen p-4 text-sm text-gm-ink">
                <Truck className="h-5 w-5 shrink-0 text-gm-forest" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-gm-ink-subtle">
                    Nomor Resi Pengiriman
                  </p>
                  <p className="font-mono font-semibold text-gm-ink">{order.tracking_number}</p>
                </div>
              </div>
            )}

            <div className="mt-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-gm-ink">
                <Package className="h-4 w-4 text-gm-forest" />
                Rincian Item Pesanan
              </h2>
              <ul className="mt-3 divide-y divide-gm-border rounded-lg border border-gm-border bg-gm-paper/60 px-4">
                {(order.items || []).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-gm-ink">{item.product_name_snapshot}</p>
                      <p className="tabular-nums text-xs text-gm-ink-subtle">
                        {item.quantity} &times; {formatRupiah(item.unit_price_snapshot)}
                        {item.is_preorder_snapshot ? ' · Pre-Order' : ''}
                      </p>
                    </div>
                    <span className="tabular-nums font-bold text-gm-ink">
                      {formatRupiah(item.line_total)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between text-base font-bold text-gm-ink">
                <span>Total Pembayaran</span>
                <span className="tabular-nums text-gm-forest">{formatRupiah(order.total_amount)}</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link to="/catalog" className="text-sm font-semibold text-gm-forest hover:underline">
              &larr; Kembali Belanja di Katalog
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
