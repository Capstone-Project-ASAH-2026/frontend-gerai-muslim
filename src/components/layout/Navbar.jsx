import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, LogIn, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';

const RAIL_LINKS = [
  { to: '/', label: 'Beranda', match: (loc) => loc.pathname === '/' },
  {
    to: '/catalog',
    label: 'Semua Katalog',
    match: (loc) =>
      loc.pathname === '/catalog' &&
      !loc.search.includes('age=') &&
      !loc.search.includes('status='),
  },
  {
    to: '/catalog?age=0-3%20Tahun',
    label: '0–3 Thn',
    match: (loc) => loc.search.includes('age=0-3'),
  },
  {
    to: '/catalog?age=4-6%20Tahun',
    label: '4–6 Thn',
    match: (loc) => loc.search.includes('age=4-6'),
  },
  {
    to: '/catalog?age=7-12%20Tahun',
    label: '7–12 Thn',
    match: (loc) => loc.search.includes('age=7-12'),
  },
  {
    to: '/catalog?age=Parenting%20%26%20Umum',
    label: 'Parenting',
    match: (loc) => loc.search.includes('age=Parenting'),
  },
  {
    to: '/catalog?status=preorder',
    label: 'Pre-Order',
    accent: 'text-gm-ochre',
    match: (loc) => loc.search.includes('status=preorder'),
  },
  {
    to: '/catalog?status=sale',
    label: 'Promo',
    accent: 'text-gm-terracotta',
    match: (loc) => loc.search.includes('status=sale'),
  },
];

export default function Navbar() {
  const { totalItems } = useCart();
  const { customer, isAuthenticated, logout } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const firstName = customer?.name ? customer.name.trim().split(/\s+/)[0] : 'Akun';

  const handleSearch = (event) => {
    event.preventDefault();
    const q = searchTerm.trim();
    setMobileOpen(false);
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gm-border bg-gm-paper/95 backdrop-blur-sm">
      {/* Baris 1: Utility & Centered Editorial Masthead */}
      <div className="border-b border-gm-border">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-3 lg:px-8">
          <div className="hidden items-center gap-2 text-xs text-gm-ink-subtle lg:flex">
            <span className="font-medium text-gm-ink-muted">Beji, Depok</span>
            <span>·</span>
            <span>Mitra 20+ Penerbit Resmi</span>
          </div>

          <Link
            to="/"
            className="flex items-center gap-2.5 lg:justify-center"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gm-forest text-white">
              <BookOpen className="h-4.5 w-4.5" />
            </span>
            <div className="leading-none lg:text-center">
              <span className="block font-serif text-xl font-semibold tracking-tight text-gm-ink sm:text-2xl">
                Gerai Muslim
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-gm-ink-subtle">
                Toko Buku Anak Islami
              </span>
            </div>
          </Link>

          <div className="flex items-center justify-end gap-2.5 sm:gap-3">
            <NavLink
              to="/track-order"
              className={({ isActive }) =>
                `hidden text-xs font-semibold transition md:inline-block ${
                  isActive ? 'text-gm-forest underline underline-offset-4' : 'text-gm-ink-muted hover:text-gm-ink'
                }`
              }
            >
              Lacak Pesanan
            </NavLink>

            {isAuthenticated ? (
              <Link
                to="/account"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-1.5 text-xs font-semibold text-gm-ink transition hover:border-gm-forest hover:text-gm-forest"
                title="Profil & Pesanan Saya"
              >
                <User className="h-3.5 w-3.5 text-gm-forest" />
                <span className="max-w-24 truncate">{firstName}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-1.5 text-xs font-semibold text-gm-ink transition hover:border-gm-forest hover:text-gm-forest"
              >
                <LogIn className="h-3.5 w-3.5 text-gm-forest" />
                Masuk
              </Link>
            )}

            <Link
              to="/cart"
              aria-label="Keranjang belanja"
              className="relative inline-flex items-center gap-2 rounded-lg bg-gm-forest px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-gm-forest-hover sm:px-3.5 sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Keranjang</span>
              <span className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-white/15 px-1.5 text-[11px] font-bold text-white">
                {totalItems}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Buka menu navigasi"
              className="inline-flex items-center justify-center rounded-lg border border-gm-border bg-gm-surface p-2 text-gm-ink lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Baris 2: Category & Age Rail + Pencarian Lega (Desktop) */}
      <div className="hidden bg-gm-paper lg:block">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-5 overflow-x-auto" aria-label="Navigasi rak buku">
            {RAIL_LINKS.map((item) => {
              const active = item.match(location);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`shrink-0 border-b-2 py-2.5 text-[13px] font-medium transition ${
                    active
                      ? 'border-gm-forest text-gm-forest font-semibold'
                      : `border-transparent hover:text-gm-ink ${item.accent || 'text-gm-ink-muted'}`
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <form onSubmit={handleSearch} className="w-64 shrink-0 xl:w-72">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gm-ink-subtle" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari judul buku, penerbit..."
                aria-label="Cari produk"
                className="w-full rounded-lg border border-gm-border bg-gm-surface py-1.5 pl-8.5 pr-3 text-xs text-gm-ink placeholder:text-gm-ink-subtle focus:border-gm-forest focus:outline-none"
              />
            </div>
          </form>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="space-y-3 border-t border-gm-border bg-gm-paper px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gm-ink-subtle" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari judul buku, penerbit..."
                className="w-full rounded-lg border border-gm-border-strong bg-gm-surface py-2 pl-9 pr-4 text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
              />
            </div>
          </form>

          <nav className="grid grid-cols-2 gap-2">
            {RAIL_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-gm-border bg-gm-surface px-3 py-2 text-sm font-medium text-gm-ink hover:border-gm-forest"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/track-order"
              onClick={() => setMobileOpen(false)}
              className="col-span-2 rounded-lg border border-gm-border bg-gm-surface px-3 py-2 text-sm font-medium text-gm-ink"
            >
              Lacak Pesanan &amp; Resi
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gm-forest px-3 py-2 text-sm font-semibold text-white"
                >
                  <User className="h-4 w-4" />
                  Akun ({firstName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gm-terracotta/30 bg-gm-terracotta-soft px-3 py-2 text-sm font-semibold text-gm-terracotta cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gm-forest px-3 py-2 text-sm font-semibold text-white"
                >
                  <LogIn className="h-4 w-4" />
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-gm-forest px-3 py-2 text-center text-sm font-semibold text-gm-forest"
                >
                  Daftar Akun
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
