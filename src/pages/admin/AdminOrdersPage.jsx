import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, ShieldCheck, Truck, X } from 'lucide-react';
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [modalError, setModalError] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = useCallback(async (st = '', q = '') => {
    setLoading(true);
    setPageError('');
    try {
      setOrders(await fetchAdminOrders({ status: st, q }));
    } catch (err) {
      setPageError(err.message || 'Gagal memuat daftar pesanan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Kelola Pesanan — Admin Gerai Muslim';
    loadOrders(statusFilter, '');
  }, [statusFilter, loadOrders]);

  const openOrderModal = async (orderId) => {
    setModalError('');
    setPageError('');
    try {
      const detail = await fetchAdminOrderDetail(orderId);
      setSelectedOrder(detail);
      setNextStatus(detail.status || 'Diproses');
      setTrackingNumber(detail.tracking_number || '');
    } catch (err) {
      setPageError(err.message || 'Gagal membuka detail pesanan');
    }
  };

  const handleUpdateStatus = async (event) => {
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
      setSuccessMsg(`Status pesanan ${selectedOrder.order_code} berhasil diperbarui menjadi ${nextStatus}.`);
      setSelectedOrder(null);
      await loadOrders(statusFilter, search.trim());
    } catch (err) {
      setModalError(err.message || 'Gagal memperbarui status pesanan');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manajemen Pesanan &amp; Nomor Resi</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau status pembayaran otomatis dari Payment Gateway, proses pengemasan, dan masukkan nomor resi pengiriman.
        </p>
      </div>

      {pageError && <AlertBanner type="error" message={pageError} />}
      {successMsg && <AlertBanner type="success" message={successMsg} />}

      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOrders(statusFilter, search.trim());
          }}
          className="flex flex-1 max-w-md gap-2"
        >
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
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter status pesanan"
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium"
        >
          <option value="">Semua Status</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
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
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    Belum ada pesanan sesuai filter.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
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
                      <span className="inline-block rounded-full bg-stone-100 px-2.5 py-0.5 font-bold text-slate-800">
                        {ord.status}
                      </span>
                      {ord.tracking_number && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-indigo-700">
                          <Truck className="h-3 w-3" />
                          {ord.tracking_number}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openOrderModal(ord.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Kelola
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail & Ubah Status Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Pesanan {selectedOrder.order_code}
                </h2>
                <p className="text-xs text-slate-500">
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
              <div className="rounded-xl bg-stone-50 p-4 text-xs">
                <p className="font-bold text-slate-800">Alamat Pengiriman</p>
                <p className="mt-1 text-slate-700">
                  {selectedOrder.shipping_address}, {selectedOrder.city} {selectedOrder.postal_code || ''}
                </p>
                {selectedOrder.notes && (
                  <p className="mt-1 text-slate-500">Catatan: {selectedOrder.notes}</p>
                )}
              </div>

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

              <form onSubmit={handleUpdateStatus} className="space-y-4 border-t border-stone-200 pt-4">
                <h3 className="text-sm font-extrabold text-slate-900">Perbarui Status &amp; Nomor Resi</h3>

                {modalError && <AlertBanner type="error" message={modalError} />}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Status Pesanan</label>
                    <select
                      value={nextStatus}
                      onChange={(e) => {
                        setNextStatus(e.target.value);
                        setModalError('');
                      }}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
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
                      Nomor Resi {nextStatus === 'Dikirim' ? <span className="text-rose-600">* (Wajib)</span> : '(Opsional)'}
                    </label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => {
                        setTrackingNumber(e.target.value);
                        setModalError('');
                      }}
                      placeholder="Contoh: JNE-8899001122"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                  >
                    {updating ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
