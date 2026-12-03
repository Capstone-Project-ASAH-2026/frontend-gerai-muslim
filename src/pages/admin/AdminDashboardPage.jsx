import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Download,
  FileSpreadsheet,
  Package,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import {
  downloadOrdersAnalyticsCsv,
  downloadOrdersAnalyticsExcel,
  fetchDashboardSummary,
} from '../../services/adminApi.js';
import { formatDateTime, formatRupiah } from '../../utils/formatters.js';

const STATUS_BADGE_STYLES = {
  'Menunggu pembayaran': 'bg-amber-50 text-amber-800 border border-amber-200',
  Dibayar: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  Diproses: 'bg-sky-50 text-sky-800 border border-sky-200',
  Dikirim: 'bg-indigo-50 text-indigo-800 border border-indigo-200',
  Selesai: 'bg-emerald-700 text-white border border-emerald-700',
  Gagal: 'bg-rose-50 text-rose-700 border border-rose-200',
  Kedaluwarsa: 'bg-rose-50 text-rose-700 border border-rose-200',
  Dibatalkan: 'bg-rose-50 text-rose-700 border border-rose-200',
};

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [exportingType, setExportingType] = useState('');

  useEffect(() => {
    document.title = 'Dashboard Admin — Gerai Muslim';
    let mounted = true;

    fetchDashboardSummary()
      .then((data) => {
        if (!mounted) return;
        setSummary(data);
      })
      .catch((err) => {
        if (!mounted) return;
        setErrorMsg(err.message || 'Gagal memuat ringkasan dashboard');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleExport = async (type) => {
    setExportingType(type);
    setErrorMsg('');
    try {
      if (type === 'xlsx') {
        await downloadOrdersAnalyticsExcel();
      } else {
        await downloadOrdersAnalyticsCsv();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengunduh laporan transaksi');
    } finally {
      setExportingType('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gm-forest">
            Pusat Kendali Toko
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-gm-ink sm:text-3xl">
            Ringkasan Operasional Toko
          </h1>
          <p className="mt-1 text-sm text-gm-ink-muted">
            Pantau omzet website, antrean pesanan masuk, stok buku menipis, dan ekspor laporan rapi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={Boolean(exportingType)}
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-2 rounded-xl bg-gm-forest px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-gm-forest-hover disabled:opacity-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            {exportingType === 'xlsx' ? 'Menyiapkan Excel...' : 'Ekspor Excel (.xlsx)'}
          </button>

          <button
            type="button"
            disabled={Boolean(exportingType)}
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-2 rounded-xl border border-gm-border-strong bg-white px-4 py-2.5 text-xs font-bold text-gm-ink transition hover:bg-gm-linen disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {exportingType === 'csv' ? 'Menyiapkan CSV...' : 'CSV Analitik'}
          </button>
        </div>
      </div>

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-gm-linen" />
          ))}
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-gm-forest bg-gm-forest p-5 text-white shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-100">
                <span>Omzet Website Terbayar</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-white">
                  <Wallet className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight tabular-nums">
                {formatRupiah(summary.total_revenue)}
              </p>
              <p className="mt-1.5 text-[11px] text-emerald-100/90">
                Akumulasi pesanan Dibayar hingga Selesai
              </p>
            </div>

            <Link
              to="/admin/orders"
              className="group rounded-2xl border border-gm-border bg-white p-5 shadow-xs transition hover:border-gm-border-strong"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-gm-ink-muted">
                <span>Pesanan Terbayar / Selesai</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <ShoppingBag className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-gm-ink tabular-nums">
                {summary.paid_order_count}
              </p>
              <p className="mt-1.5 text-[11px] font-semibold text-gm-forest group-hover:underline">
                Buka antrean pesanan &rarr;
              </p>
            </Link>

            <Link
              to="/admin/products"
              className="group rounded-2xl border border-gm-border bg-white p-5 shadow-xs transition hover:border-gm-border-strong"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-gm-ink-muted">
                <span>Produk Aktif di Katalog</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <Package className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-gm-ink tabular-nums">
                {summary.active_products}
              </p>
              <p className="mt-1.5 text-[11px] font-semibold text-gm-forest group-hover:underline">
                Kelola katalog buku &rarr;
              </p>
            </Link>

            <Link
              to="/admin/products"
              className="group rounded-2xl border border-gm-border bg-white p-5 shadow-xs transition hover:border-gm-border-strong"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-gm-ink-muted">
                <span>Produk Status Pre-Order</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gm-ochre-soft text-gm-ochre">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-gm-ochre tabular-nums">
                {summary.preorder_products}
              </p>
              <p className="mt-1.5 text-[11px] font-semibold text-gm-forest group-hover:underline">
                Atur jadwal rilis PO &rarr;
              </p>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-gm-border bg-white p-5 shadow-xs lg:col-span-7">
              <div className="flex items-center justify-between border-b border-gm-border pb-3">
                <h2 className="font-serif text-lg font-semibold text-gm-ink">Pesanan Terbaru</h2>
                <Link to="/admin/orders" className="text-xs font-bold text-gm-forest hover:underline">
                  Kelola Semua &rarr;
                </Link>
              </div>
              {(summary.recent_orders || []).length === 0 ? (
                <p className="mt-4 text-sm text-gm-ink-muted">Belum ada pesanan masuk.</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gm-border text-gm-ink-subtle">
                        <th className="py-2.5 pr-3 font-semibold">Kode</th>
                        <th className="py-2.5 pr-3 font-semibold">Pelanggan</th>
                        <th className="py-2.5 pr-3 font-semibold">Total</th>
                        <th className="py-2.5 pr-3 font-semibold">Status</th>
                        <th className="py-2.5 font-semibold">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {summary.recent_orders.map((ord) => {
                        const badgeClass =
                          STATUS_BADGE_STYLES[ord.status] ||
                          'bg-stone-100 text-slate-800 border border-stone-200';
                        return (
                          <tr key={ord.id} className="hover:bg-gm-paper/60">
                            <td className="py-3 pr-3 font-mono text-[11px] font-semibold text-gm-ink">
                              {ord.order_code}
                            </td>
                            <td className="py-3 pr-3 font-medium text-gm-ink">{ord.customer_name}</td>
                            <td className="py-3 pr-3 font-bold text-gm-forest tabular-nums">
                              {formatRupiah(ord.total_amount)}
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}
                              >
                                {ord.status}
                              </span>
                            </td>
                            <td className="py-3 text-gm-ink-subtle">{formatDateTime(ord.created_at)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-gm-border bg-white p-5 shadow-xs lg:col-span-5">
              <div className="flex items-center justify-between border-b border-gm-border pb-3">
                <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-gm-ink">
                  <AlertTriangle className="h-4 w-4 text-gm-ochre" />
                  Stok Menipis (&le; 5 pcs)
                </h2>
                <Link to="/admin/products" className="text-xs font-bold text-gm-forest hover:underline">
                  Kelola Produk &rarr;
                </Link>
              </div>
              {(summary.low_stock_products || []).length === 0 ? (
                <p className="mt-4 text-sm text-gm-ink-muted">
                  Semua stok produk aktif berada dalam kondisi aman.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-stone-100 text-xs">
                  {summary.low_stock_products.map((prod) => (
                    <li key={prod.id} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-gm-ink">{prod.name}</p>
                        <p className="font-mono text-[11px] text-gm-ink-subtle">{prod.sku}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                          prod.stock === 0
                            ? 'border border-rose-200 bg-rose-50 text-rose-700'
                            : 'border border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {prod.stock === 0 ? 'Habis (0)' : `Sisa ${prod.stock}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="rounded-2xl border border-gm-forest/20 bg-gm-forest-soft/70 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gm-forest text-white">
                  <BarChart3 className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-gm-ink">
                    Integrasi Dashboard Analitik Multi-Kanal (Website + Shopee + Tokopedia)
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-gm-ink-muted">
                    Gunakan tombol <strong>Ekspor Excel (.xlsx)</strong> untuk mengunduh laporan penjualan rapi siap buka di Microsoft Excel (lengkap dengan ringkasan omzet dan sheet <em>Data Analitik 8 Kolom</em>), atau pilih <strong>CSV Analitik</strong> untuk diunggah langsung ke Dashboard Streamlit bersama ekspor Shopee dan Tokopedia.
                  </p>
                </div>
              </div>
              {summary.analytics_dashboard_url && (
                <a
                  href={summary.analytics_dashboard_url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-xl bg-gm-forest px-4 py-2.5 text-xs font-bold text-white transition hover:bg-gm-forest-hover"
                >
                  Buka Dashboard Streamlit &rarr;
                </a>
              )}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
