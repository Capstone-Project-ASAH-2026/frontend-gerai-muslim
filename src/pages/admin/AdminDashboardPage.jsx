import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Download,
  Package,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import { downloadOrdersAnalyticsCsv, fetchDashboardSummary } from '../../services/adminApi.js';
import { formatDateTime, formatRupiah } from '../../utils/formatters.js';

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [exporting, setExporting] = useState(false);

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

  const handleExportCsv = async () => {
    setExporting(true);
    setErrorMsg('');
    try {
      await downloadOrdersAnalyticsCsv();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengunduh CSV analitik');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Ringkasan Operasional Toko</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau omzet website, pesanan terbayar otomatis, stok menipis, dan ekspor data analitik multi-kanal.
          </p>
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {exporting ? 'Menyiapkan CSV...' : 'Ekspor CSV Analitik Website'}
        </button>
      </div>

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Omzet Website Terbayar</span>
                <Wallet className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-800">
                {formatRupiah(summary.total_revenue)}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Pesanan Terbayar / Selesai</span>
                <ShoppingBag className="h-4 w-4 text-sky-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{summary.paid_order_count}</p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Produk Aktif di Katalog</span>
                <Package className="h-4 w-4 text-indigo-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{summary.active_products}</p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Produk Status Pre-Order</span>
                <Clock className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-amber-700">{summary.preorder_products}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Pesanan Terbaru</h2>
                <Link to="/admin/orders" className="text-xs font-bold text-emerald-700 hover:underline">
                  Kelola Semua &rarr;
                </Link>
              </div>
              {(summary.recent_orders || []).length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Belum ada pesanan masuk.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Kode</th>
                        <th className="py-2 pr-3 font-semibold">Pelanggan</th>
                        <th className="py-2 pr-3 font-semibold">Total</th>
                        <th className="py-2 pr-3 font-semibold">Status</th>
                        <th className="py-2 font-semibold">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {summary.recent_orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-2.5 pr-3 font-bold text-slate-900">{ord.order_code}</td>
                          <td className="py-2.5 pr-3 text-slate-700">{ord.customer_name}</td>
                          <td className="py-2.5 pr-3 font-semibold text-emerald-800">
                            {formatRupiah(ord.total_amount)}
                          </td>
                          <td className="py-2.5 pr-3">
                            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-semibold text-slate-800">
                              {ord.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-slate-500">{formatDateTime(ord.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-base font-extrabold text-slate-900">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Stok Menipis (&le; 5 pcs)
                </h2>
                <Link to="/admin/products" className="text-xs font-bold text-emerald-700 hover:underline">
                  Kelola Produk &rarr;
                </Link>
              </div>
              {(summary.low_stock_products || []).length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Semua stok produk aktif berada dalam kondisi aman.</p>
              ) : (
                <ul className="mt-4 divide-y divide-stone-100 text-xs">
                  {summary.low_stock_products.map((prod) => (
                    <li key={prod.id} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">{prod.name}</p>
                        <p className="text-slate-500">{prod.sku}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 font-bold ${
                          prod.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Sisa {prod.stock}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <h2 className="text-sm font-extrabold text-emerald-950">
                    Integrasi Dashboard Analitik Multi-Kanal (Website + Shopee + Tokopedia)
                  </h2>
                  <p className="mt-1 text-xs text-emerald-900">
                    Gunakan tombol <strong>Ekspor CSV Analitik Website</strong> untuk mengunduh transaksi website dalam skema 8 kolom standar Data Science agar langsung dapat digabungkan dengan file ekspor Seller Center Shopee dan Tokopedia di Dashboard Streamlit.
                  </p>
                </div>
              </div>
              {summary.analytics_dashboard_url && (
                <a
                  href={summary.analytics_dashboard_url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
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
