import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import {
  fetchAdminOrderDetail,
  fetchAdminOrders,
  updateAdminOrderStatus,
} from '../../services/adminApi.js';
import { formatDateTime, formatRupiah } from '../../utils/formatters.js';

const ORDER_STATUSES = [
  'Menunggu pembayaran',
  'Dibayar',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Gagal',
  'Kedaluwarsa',
  'Dibatalkan',
];

const STATUS_STYLES = {
  'Menunggu pembayaran': 'bg-amber-50 text-amber-800 border border-amber-200',
  Dibayar: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  Diproses: 'bg-sky-50 text-sky-800 border border-sky-200',
  Dikirim: 'bg-indigo-50 text-indigo-800 border border-indigo-200',
  Selesai: 'bg-emerald-700 text-white border border-emerald-700',
  Gagal: 'bg-rose-50 text-rose-700 border border-rose-200',
  Kedaluwarsa: 'bg-rose-50 text-rose-700 border border-rose-200',
  Dibatalkan: 'bg-rose-50 text-rose-700 border border-rose-200',
};

const OTHER_STATUS_SET = new Set(['Menunggu pembayaran', 'Gagal', 'Kedaluwarsa', 'Dibatalkan']);

const QUEUE_TABS = [
  { key: 'all', label: 'Semua', highlight: false },
  { key: 'to_process', label: 'Perlu Diproses', highlight: true },
  { key: 'packing', label: 'Sedang Dikemas', highlight: true },
  { key: 'shipped', label: 'Dikirim', highlight: false },
  { key: 'completed', label: 'Selesai', highlight: false },
  { key: 'other', label: 'Belum Bayar / Batal', highlight: false },
];

const PROGRESS_STEPS = ['Dibayar', 'Diproses', 'Dikirim', 'Selesai'];

const COURIER_PREFIXES = ['JNE', 'JNT', 'SICEPAT', 'ANTERAJA', 'POS'];

/**
 * Membersihkan nomor telepon pelanggan dan membentuk tautan WhatsApp siap kirim.
 */
function formatWhatsAppUrl(phone, orderCode, customerName) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';

  let normalized = digits;
  if (normalized.startsWith('0')) {
    normalized = `62${normalized.slice(1)}`;
  } else if (!normalized.startsWith('62')) {
    normalized = `62${normalized}`;
  }

  const text = `Assalamu'alaikum Kak ${customerName || ''}, kami dari Admin Gerai Muslim ingin mengonfirmasi pesanan ${orderCode || ''}.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text.trim())}`;
}

/**
 * Menyusun teks label alamat & daftar buku agar mudah ditempel di paket atau chat kurir.
 */
function buildShippingCopyText(order) {
  if (!order) return '';
  const itemsText = (order.items || [])
    .map(
      (item) =>
        `- ${item.product_name_snapshot} (${item.quantity} pcs${item.is_preorder_snapshot ? ' [PO]' : ''})`
    )
    .join('\n');

  const lines = [
    `Pesanan: ${order.order_code}`,
    `Penerima: ${order.customer_name} (${order.customer_phone})`,
    `Alamat: ${order.shipping_address}, ${order.city}${order.postal_code ? ` ${order.postal_code}` : ''}`,
  ];
  if (order.notes) {
    lines.push(`Catatan: ${order.notes}`);
  }
  if (itemsText) {
    lines.push(`Daftar Item:\n${itemsText}`);
  }
  return lines.join('\n');
}

function matchesQueueTab(status, tabKey) {
  switch (tabKey) {
    case 'to_process':
      return status === 'Dibayar';
    case 'packing':
      return status === 'Diproses';
    case 'shipped':
      return status === 'Dikirim';
    case 'completed':
      return status === 'Selesai';
    case 'other':
      return OTHER_STATUS_SET.has(status);
    case 'all':
    default:
      return true;
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // State aksi 1-klik baris tabel
  const [quickLoadingId, setQuickLoadingId] = useState(null);

  // State Mini Modal Kirim & Input Resi
  const [shippingOrder, setShippingOrder] = useState(null);
  const [shippingTracking, setShippingTracking] = useState('');
  const [shippingError, setShippingError] = useState('');
  const [shippingSubmitting, setShippingSubmitting] = useState(false);

  // State Mini Modal Konfirmasi Tandai Selesai
  const [completeTarget, setCompleteTarget] = useState(null);
  const [completing, setCompleting] = useState(false);

  // State Modal Detail Pesanan
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showAdvancedStatus, setShowAdvancedStatus] = useState(false);
  const [nextStatus, setNextStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [modalError, setModalError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const loadOrders = useCallback(async (q = '') => {
    setLoading(true);
    setPageError('');
    try {
      setOrders(await fetchAdminOrders({ q }));
    } catch (err) {
      setPageError(err.message || 'Gagal memuat daftar pesanan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Kelola Pesanan — Admin Gerai Muslim';
    loadOrders('');
  }, [loadOrders]);

  const tabCounts = useMemo(() => {
    const counts = {
      all: orders.length,
      to_process: 0,
      packing: 0,
      shipped: 0,
      completed: 0,
      other: 0,
    };

    for (const ord of orders) {
      if (ord.status === 'Dibayar') counts.to_process += 1;
      else if (ord.status === 'Diproses') counts.packing += 1;
      else if (ord.status === 'Dikirim') counts.shipped += 1;
      else if (ord.status === 'Selesai') counts.completed += 1;
      else if (OTHER_STATUS_SET.has(ord.status)) counts.other += 1;
    }

    return counts;
  }, [orders]);

  const filteredOrders = useMemo(
    () => orders.filter((ord) => matchesQueueTab(ord.status, activeTab)),
    [orders, activeTab]
  );

  const handleQuickProcess = async (ord) => {
    setQuickLoadingId(ord.id);
    setPageError('');
    setSuccessMsg('');
    try {
      await updateAdminOrderStatus(ord.id, {
        status: 'Diproses',
        tracking_number: ord.tracking_number || null,
      });
      setSuccessMsg(`Pesanan ${ord.order_code} mulai diproses (status: Diproses).`);
      await loadOrders(activeQuery);
    } catch (err) {
      setPageError(err.message || 'Gagal memproses pesanan');
    } finally {
      setQuickLoadingId(null);
    }
  };

  const openShippingModal = (ord) => {
    setShippingOrder(ord);
    setShippingTracking(ord.tracking_number || '');
    setShippingError('');
    setPageError('');
  };

  const handleSelectCourierPrefix = (prefix) => {
    setShippingError('');
    const trimmed = shippingTracking.trim();
    if (!trimmed) {
      setShippingTracking(`${prefix}-`);
      return;
    }
    const hasKnownPrefix = COURIER_PREFIXES.some((p) => trimmed.toUpperCase().startsWith(`${p}-`));
    if (hasKnownPrefix) {
      const rest = trimmed.replace(/^[A-Z]+-?/i, '');
      setShippingTracking(`${prefix}-${rest}`);
    } else {
      setShippingTracking(`${prefix}-${trimmed}`);
    }
  };

  const handleConfirmShip = async (event) => {
    event.preventDefault();
    if (!shippingOrder) return;

    const cleanedTracking = shippingTracking.trim();
    if (!cleanedTracking) {
      setShippingError('Nomor resi wajib diisi sebelum menandai pesanan sebagai Dikirim.');
      return;
    }

    setShippingSubmitting(true);
    setShippingError('');
    try {
      await updateAdminOrderStatus(shippingOrder.id, {
        status: 'Dikirim',
        tracking_number: cleanedTracking,
      });
      setSuccessMsg(
        `Pesanan ${shippingOrder.order_code} ditandai Dikirim dengan resi ${cleanedTracking}.`
      );
      setShippingOrder(null);
      setShippingTracking('');
      await loadOrders(activeQuery);
    } catch (err) {
      setShippingError(err.message || 'Gagal menyimpan resi & mengirim pesanan');
    } finally {
      setShippingSubmitting(false);
    }
  };

  const handleConfirmComplete = async () => {
    if (!completeTarget) return;
    setCompleting(true);
    setPageError('');
    setSuccessMsg('');
    try {
      await updateAdminOrderStatus(completeTarget.id, {
        status: 'Selesai',
        tracking_number: completeTarget.tracking_number || null,
      });
      setSuccessMsg(`Pesanan ${completeTarget.order_code} telah ditandai Selesai.`);
      setCompleteTarget(null);
      await loadOrders(activeQuery);
    } catch (err) {
      setPageError(err.message || 'Gagal menyelesaikan pesanan');
    } finally {
      setCompleting(false);
    }
  };

  const openOrderModal = async (orderId) => {
    setModalError('');
    setPageError('');
    setShowAdvancedStatus(false);
    setCopiedAddress(false);
    try {
      const detail = await fetchAdminOrderDetail(orderId);
      setSelectedOrder(detail);
      setNextStatus(detail.status || 'Diproses');
      setTrackingNumber(detail.tracking_number || '');
    } catch (err) {
      setPageError(err.message || 'Gagal membuka detail pesanan');
    }
  };

  const handleCopyAddress = async () => {
    if (!selectedOrder) return;
    try {
      await navigator.clipboard.writeText(buildShippingCopyText(selectedOrder));
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      setModalError('Browser tidak mengizinkan salin otomatis. Silakan salin alamat secara manual.');
    }
  };

  const handleDetailPrimaryTransition = async (targetStatus) => {
    if (!selectedOrder) return;
    if (targetStatus === 'Dikirim' && !trackingNumber.trim()) {
      setModalError('Nomor resi wajib diisi sebelum mengubah status pesanan menjadi Dikirim.');
      return;
    }

    setUpdating(true);
    setModalError('');
    try {
      await updateAdminOrderStatus(selectedOrder.id, {
        status: targetStatus,
        tracking_number: trackingNumber.trim() || selectedOrder.tracking_number || null,
      });
      setSuccessMsg(
        `Status pesanan ${selectedOrder.order_code} berhasil diperbarui menjadi ${targetStatus}.`
      );
      setSelectedOrder(null);
      await loadOrders(activeQuery);
    } catch (err) {
      setModalError(err.message || 'Gagal memperbarui status pesanan');
    } finally {
      setUpdating(false);
    }
  };

  const handleManualUpdateStatus = async (event) => {
    event.preventDefault();
    if (!selectedOrder) return;

    if (nextStatus === 'Dikirim' && !trackingNumber.trim()) {
      setModalError('Nomor resi wajib diisi sebelum mengubah status pesanan menjadi Dikirim.');
      return;
    }

    setUpdating(true);
    setModalError('');
    try {
      await updateAdminOrderStatus(selectedOrder.id, {
        status: nextStatus,
        tracking_number: trackingNumber.trim() || null,
      });
      setSuccessMsg(
        `Status pesanan ${selectedOrder.order_code} berhasil diperbarui menjadi ${nextStatus}.`
      );
      setSelectedOrder(null);
      await loadOrders(activeQuery);
    } catch (err) {
      setModalError(err.message || 'Gagal memperbarui status pesanan');
    } finally {
      setUpdating(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    setActiveQuery(trimmed);
    loadOrders(trimmed);
  };

  const handleResetSearch = () => {
    setSearch('');
    setActiveQuery('');
    loadOrders('');
  };

  const selectedProgressIdx = selectedOrder ? PROGRESS_STEPS.indexOf(selectedOrder.status) : -1;
  const whatsappHref = selectedOrder
    ? formatWhatsAppUrl(
        selectedOrder.customer_phone,
        selectedOrder.order_code,
        selectedOrder.customer_name
      )
    : '';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gm-forest">
          Pemenuhan Pesanan
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-gm-ink sm:text-3xl">
          Manajemen Pesanan &amp; Nomor Resi
        </h1>
        <p className="mt-1 text-sm text-gm-ink-muted">
          Pantau antrean pesanan masuk, klik aksi cepat untuk memproses atau mengirim paket, dan kelola nomor resi.
        </p>
      </div>

      {pageError && <AlertBanner type="error" message={pageError} />}
      {successMsg && <AlertBanner type="success" message={successMsg} />}

      {/* Tab Antrean Kerja + Penghitung */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Antrean status pesanan">
        {QUEUE_TABS.map((tab) => {
          const count = tabCounts[tab.key] || 0;
          const isActive = activeTab === tab.key;
          const needsAttention = tab.highlight && count > 0;

          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'border-gm-forest bg-gm-forest text-white shadow-xs'
                  : needsAttention
                  ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100/80'
                  : 'border-gm-border bg-white text-gm-ink-muted hover:bg-gm-linen hover:text-gm-ink'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : needsAttention
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Pencarian */}
      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode pesanan, nama, atau No. HP..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            Cari
          </button>
          {activeQuery && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 cursor-pointer"
            >
              Reset
            </button>
          )}
        </form>
      </div>

      {/* Tabel Pesanan */}
      <div className="overflow-hidden rounded-2xl border border-gm-border bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-slate-600">
              <tr className="border-b border-stone-200">
                <th className="px-4 py-3 font-bold">Kode &amp; Tanggal</th>
                <th className="px-4 py-3 font-bold">Pelanggan</th>
                <th className="px-4 py-3 font-bold">Total</th>
                <th className="px-4 py-3 font-bold">Status &amp; Resi</th>
                <th className="px-4 py-3 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    Memuat pesanan...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    Belum ada pesanan di tab ini.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const statusClass =
                    STATUS_STYLES[ord.status] || 'bg-stone-100 text-slate-800 border border-stone-200';
                  const isBusy = quickLoadingId === ord.id;

                  return (
                    <tr key={ord.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{ord.order_code}</p>
                        <p className="text-[11px] text-slate-500">{formatDateTime(ord.created_at)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{ord.customer_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {ord.customer_phone} · {ord.city}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-emerald-800">{formatRupiah(ord.total_amount)}</p>
                        <p className="text-[11px] text-slate-500">{ord.item_count} jenis item</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusClass}`}
                        >
                          {ord.status}
                        </span>
                        {ord.tracking_number && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-indigo-700">
                            <Truck className="h-3 w-3" />
                            {ord.tracking_number}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          {ord.status === 'Dibayar' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuickProcess(ord)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                            >
                              <Package className="h-3.5 w-3.5" />
                              {isBusy ? 'Memproses...' : 'Proses Pesanan'}
                            </button>
                          )}

                          {ord.status === 'Diproses' && (
                            <button
                              type="button"
                              onClick={() => openShippingModal(ord)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-800 cursor-pointer"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              Kirim &amp; Input Resi
                            </button>
                          )}

                          {ord.status === 'Dikirim' && (
                            <button
                              type="button"
                              onClick={() => setCompleteTarget(ord)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-800 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Tandai Selesai
                            </button>
                          )}

                          {ord.status === 'Menunggu pembayaran' && (
                            <span className="text-[11px] font-medium text-slate-400">
                              Menunggu bayar
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => openOrderModal(ord.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-stone-50 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mini Modal Kirim & Input Resi */}
      {shippingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Kirim Pesanan &amp; Input Resi</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {shippingOrder.order_code} · {shippingOrder.customer_name} ({shippingOrder.city})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShippingOrder(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmShip} className="mt-4 space-y-4">
              {shippingError && <AlertBanner type="error" message={shippingError} />}

              <div>
                <p className="text-xs font-bold text-slate-600">Pilih Kurir Cepat (Opsional)</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {COURIER_PREFIXES.map((prefix) => (
                    <button
                      key={prefix}
                      type="button"
                      onClick={() => handleSelectCourierPrefix(prefix)}
                      className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800 cursor-pointer"
                    >
                      {prefix}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="quick-tracking-input" className="block text-xs font-bold text-slate-700">
                  Nomor Resi <span className="text-rose-600">*</span>
                </label>
                <input
                  id="quick-tracking-input"
                  type="text"
                  autoFocus
                  value={shippingTracking}
                  onChange={(e) => {
                    setShippingTracking(e.target.value);
                    setShippingError('');
                  }}
                  placeholder="Contoh: JNE-8899001122"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm font-medium focus:border-sky-600 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Setelah dikonfirmasi, resi tersimpan dan status otomatis berubah menjadi <strong>Dikirim</strong>.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShippingOrder(null)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={shippingSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60 cursor-pointer"
                >
                  <Truck className="h-3.5 w-3.5" />
                  {shippingSubmitting ? 'Menyimpan...' : 'Konfirmasi Kirim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mini Modal Konfirmasi Tandai Selesai */}
      {completeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-base font-extrabold text-slate-900">Tandai Pesanan Selesai?</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Pesanan <strong>{completeTarget.order_code}</strong> atas nama{' '}
              <strong>{completeTarget.customer_name}</strong> akan diubah statusnya menjadi{' '}
              <strong>Selesai</strong>.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCompleteTarget(null)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={completing}
                onClick={handleConfirmComplete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {completing ? 'Menyimpan...' : 'Ya, Tandai Selesai'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Pesanan {selectedOrder.order_code}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      STATUS_STYLES[selectedOrder.status] ||
                      'bg-stone-100 text-slate-800 border border-stone-200'
                    }`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selectedOrder.customer_name} · {selectedOrder.customer_phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-5 text-sm">
              {/* Stepper Progres 4 Tahap */}
              {selectedProgressIdx >= 0 ? (
                <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
                  <div className="grid grid-cols-4 gap-2">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const isDone = idx < selectedProgressIdx || (idx === 3 && selectedProgressIdx === 3);
                      const isCurrent = idx === selectedProgressIdx && idx < 3;

                      return (
                        <div key={step} className="flex flex-col items-center text-center">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                              isDone
                                ? 'bg-emerald-700 text-white'
                                : isCurrent
                                ? 'border-2 border-emerald-700 bg-white text-emerald-800'
                                : 'border border-stone-300 bg-white text-slate-400'
                            }`}
                          >
                            {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                          </div>
                          <span
                            className={`mt-1.5 text-[11px] font-bold ${
                              isDone || isCurrent ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                  Status saat ini: <strong>{selectedOrder.status}</strong>{' '}
                  {selectedOrder.status === 'Menunggu pembayaran'
                    ? '(Menunggu konfirmasi otomatis dari Payment Gateway).'
                    : '(Pesanan berada di luar alur pengiriman aktif).'}
                </div>
              )}

              {/* Alamat Pengiriman + Salin & Chat WhatsApp */}
              <div className="rounded-xl bg-stone-50 p-4 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-bold text-slate-800">Alamat Pengiriman</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-stone-100 cursor-pointer"
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-700" />
                          <span className="text-emerald-700">Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Salin Alamat</span>
                        </>
                      )}
                    </button>

                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3 w-3" />
                        Chat WhatsApp
                      </a>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-slate-700">
                  {selectedOrder.shipping_address}, {selectedOrder.city} {selectedOrder.postal_code || ''}
                </p>
                {selectedOrder.notes && (
                  <p className="mt-1 text-slate-500">Catatan: {selectedOrder.notes}</p>
                )}
                {selectedOrder.tracking_number && (
                  <p className="mt-1.5 flex items-center gap-1 font-semibold text-indigo-700">
                    <Truck className="h-3.5 w-3.5" />
                    Resi: {selectedOrder.tracking_number}
                  </p>
                )}
              </div>

              {/* Daftar Item */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  Item Pesanan
                </h3>
                <ul className="mt-2 divide-y divide-stone-100 rounded-xl border border-stone-200 px-3 text-xs">
                  {(selectedOrder.items || []).map((item) => (
                    <li key={item.id} className="flex justify-between py-2.5">
                      <span>
                        <strong>{item.product_name_snapshot}</strong> ({item.quantity} &times;{' '}
                        {formatRupiah(item.unit_price_snapshot)})
                        {item.is_preorder_snapshot ? ' [PO]' : ''}
                      </span>
                      <span className="font-bold">{formatRupiah(item.line_total)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-right text-sm font-extrabold text-emerald-800">
                  Total: {formatRupiah(selectedOrder.total_amount)}
                </p>
              </div>

              {/* Log Payment Gateway */}
              {(selectedOrder.payment_logs || []).length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    Log Notifikasi Payment Gateway
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {selectedOrder.payment_logs.map((log) => (
                      <li
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2"
                      >
                        <span>
                          <strong>{log.transaction_status}</strong> ({log.payment_type || '-'})
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${
                            log.signature_valid
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {log.signature_valid ? 'Signature Valid' : 'Signature Ditolak'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Aksi Tahap Berikutnya + Opsi Koreksi Manual Tersembunyi */}
              <div className="space-y-4 border-t border-stone-200 pt-4">
                {modalError && <AlertBanner type="error" message={modalError} />}

                {selectedOrder.status === 'Dibayar' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div>
                      <p className="text-xs font-extrabold text-emerald-950">Langkah Selanjutnya</p>
                      <p className="text-[11px] text-emerald-800">
                        Siapkan paket buku sesuai daftar di atas lalu tandai pesanan sedang diproses.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleDetailPrimaryTransition('Diproses')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                    >
                      <Package className="h-3.5 w-3.5" />
                      {updating ? 'Menyimpan...' : 'Proses Pesanan Sekarang'}
                    </button>
                  </div>
                )}

                {selectedOrder.status === 'Diproses' && (
                  <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/60 p-3.5">
                    <div>
                      <p className="text-xs font-extrabold text-sky-950">Langkah Selanjutnya: Kirim Paket</p>
                      <p className="text-[11px] text-sky-800">
                        Masukkan nomor resi pengiriman untuk langsung mengubah status menjadi Dikirim.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={trackingNumber}
                        onChange={(e) => {
                          setTrackingNumber(e.target.value);
                          setModalError('');
                        }}
                        placeholder="Contoh: JNE-8899001122"
                        className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium focus:border-sky-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleDetailPrimaryTransition('Dikirim')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60 cursor-pointer"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        {updating ? 'Menyimpan...' : 'Kirim & Simpan Resi'}
                      </button>
                    </div>
                  </div>
                )}

                {selectedOrder.status === 'Dikirim' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
                    <div>
                      <p className="text-xs font-extrabold text-indigo-950">Langkah Selanjutnya</p>
                      <p className="text-[11px] text-indigo-800">
                        Paket telah dikirim dengan resi <strong>{selectedOrder.tracking_number || '-'}</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleDetailPrimaryTransition('Selesai')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {updating ? 'Menyimpan...' : 'Tandai Pesanan Selesai'}
                    </button>
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    onClick={() => setShowAdvancedStatus((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showAdvancedStatus ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                    Opsi lanjutan: koreksi status manual atau batalkan pesanan
                  </button>

                  {showAdvancedStatus && (
                    <form
                      onSubmit={handleManualUpdateStatus}
                      className="mt-3 space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold text-slate-700">Status Pesanan</label>
                          <select
                            value={nextStatus}
                            onChange={(e) => {
                              setNextStatus(e.target.value);
                              setModalError('');
                            }}
                            className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700">
                            Nomor Resi{' '}
                            {nextStatus === 'Dikirim' ? (
                              <span className="text-rose-600">* (Wajib)</span>
                            ) : (
                              '(Opsional)'
                            )}
                          </label>
                          <input
                            type="text"
                            value={trackingNumber}
                            onChange={(e) => {
                              setTrackingNumber(e.target.value);
                              setModalError('');
                            }}
                            placeholder="Contoh: JNE-8899001122"
                            className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={updating}
                          className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                        >
                          {updating ? 'Menyimpan...' : 'Simpan Koreksi Manual'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
