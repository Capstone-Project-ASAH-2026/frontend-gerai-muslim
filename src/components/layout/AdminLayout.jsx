import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  ShoppingCart,
  Tags,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchDashboardSummary } from '../../services/adminApi.js';

const MENU_GROUPS = [
  {
    title: 'Utama',
    items: [
      { to: '/admin/dashboard', label: 'Ringkasan', icon: LayoutDashboard, badgeKey: null },
      { to: '/admin/orders', label: 'Pesanan & Resi', icon: ShoppingCart, badgeKey: 'pendingOrders' },
    ],
  },
  {
    title: 'Katalog & Promo',
    items: [
      { to: '/admin/products', label: 'Produk & Stok', icon: Package, badgeKey: 'lowStock' },
      { to: '/admin/categories', label: 'Kategori', icon: Tags, badgeKey: null },
      { to: '/admin/banners', label: 'Banner Promo', icon: Image, badgeKey: null },
    ],
  },
];

const FLAT_MENU_ITEMS = MENU_GROUPS.flatMap((group) => group.items);

function formatTodayLabel() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export default function AdminLayout() {
  const { adminUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badges, setBadges] = useState({ pendingOrders: 0, lowStock: 0 });

  useEffect(() => {
    let active = true;
    fetchDashboardSummary()
      .then((summary) => {
        if (!active || !summary) return;
        const paidRow = (summary.orders_by_status || []).find((row) => row.status === 'Dibayar');
        setBadges({
          pendingOrders: Number(paidRow?.count || 0),
          lowStock: Array.isArray(summary.low_stock_products) ? summary.low_stock_products.length : 0,
        });
      })
      .catch(() => {
        // Biarkan senyap agar navigasi tetap stabil bila summary belum tersedia
      });

    return () => {
      active = false;
    };
  }, [location.pathname]);

  const activeMenuItem =
    FLAT_MENU_ITEMS.find((item) => location.pathname.startsWith(item.to)) || FLAT_MENU_ITEMS[0];

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const adminInitial = (adminUser?.name || 'Admin').trim().charAt(0).toUpperCase() || 'A';

  const navContent = (
    <div className="flex h-full flex-col border-r border-gm-border bg-[#F6F2EA] text-gm-ink">
      <div className="flex items-center justify-between border-b border-gm-border px-5 py-4">
        <Link to="/admin/dashboard" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gm-forest text-white shadow-xs">
            <BookOpen className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-lg font-semibold tracking-tight text-gm-ink">
              Gerai Muslim
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gm-forest">
              Backoffice
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-gm-ink-muted hover:bg-gm-linen lg:hidden cursor-pointer"
          aria-label="Tutup menu admin"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5" aria-label="Navigasi Dashboard Admin">
        {MENU_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gm-ink-subtle">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const badgeValue = item.badgeKey ? badges[item.badgeKey] : 0;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-gm-forest text-white shadow-xs'
                          : 'text-gm-ink-muted hover:bg-gm-linen hover:text-gm-ink'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </span>
                        {badgeValue > 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : item.badgeKey === 'pendingOrders'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {badgeValue}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2.5 border-t border-gm-border p-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-gm-border bg-white px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gm-forest-soft text-xs font-extrabold text-gm-forest">
            {adminInitial}
          </span>
          <div className="min-w-0 text-xs">
            <p className="truncate font-bold text-gm-ink">{adminUser?.name || 'Admin Gerai Muslim'}</p>
            <p className="truncate text-[11px] text-gm-ink-subtle">
              {adminUser?.email || 'admin@geraimuslim.id'}
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-gm-border-strong bg-white px-3 py-2 text-xs font-semibold text-gm-ink transition hover:bg-gm-linen"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Lihat Website Toko
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gm-paper text-gm-ink">
      <aside className="hidden w-68 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {navContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/45" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 h-full w-68">{navContent}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-gm-border bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="rounded-xl border border-gm-border bg-white p-2 text-gm-ink hover:bg-gm-linen lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb Admin" className="flex items-center gap-1.5 text-xs">
              <Link to="/admin/dashboard" className="font-semibold text-gm-ink-subtle hover:text-gm-ink">
                Admin
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-gm-ink-subtle" />
              <span className="truncate font-bold text-gm-ink">{activeMenuItem?.label || 'Dashboard'}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden text-xs font-medium text-gm-ink-subtle md:inline-block">
              {formatTodayLabel()}
            </span>

            <Link
              to="/admin/products?action=create"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gm-forest px-3 py-2 text-xs font-bold text-white transition hover:bg-gm-forest-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Produk Baru</span>
              <span className="sm:hidden">Produk</span>
            </Link>

            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-xl border border-gm-border-strong bg-white px-3 py-2 text-xs font-semibold text-gm-ink transition hover:bg-gm-linen sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Lihat Toko
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
