import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, LogIn, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/catalog', label: 'Katalog' },
  { to: '/catalog?status=preorder', label: 'Pre-Order' },
  { to: '/catalog?status=sale', label: 'Promo' },
  { to: '/track-order', label: 'Lacak Pesanan' },
];

export default function Navbar() {
  const { totalItems } = useCart();
  const { customer, isAuthenticated, logout } = useCustomerAuth();
  const navigate = useNavigate();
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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gm-forest text-white">
              <BookOpen className="h-4.5 w-4.5" />
            </span>
            <div className="leading-tight">
              <span className="block font-serif text-lg font-semibold tracking-tight text-gm-ink">
                Gerai Muslim
              </span>
              <span className="block text-[11px] font-medium text-gm-ink-subtle">
                Toko Buku Anak Islami · Depok
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `border-b-2 py-1 text-sm font-medium transition ${
                    isActive && !item.to.includes('?')
                      ? 'border-gm-forest text-gm-forest font-semibold'
                      : 'border-transparent text-gm-ink-muted hover:text-gm-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearch} className="hidden w-52 md:block xl:w-64">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gm-ink-subtle" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari buku atau penerbit..."
                  aria-label="Cari produk"
                  className="w-full rounded-lg border border-gm-border bg-gm-surface py-1.5 pl-9 pr-3 text-sm text-gm-ink placeholder:text-gm-ink-subtle focus:border-gm-forest focus:outline-none"
                />
              </div>
            </form>

            <Link
              to="/cart"
              aria-label="Keranjang belanja"
              className="relative inline-flex items-center gap-2 rounded-lg border border-gm-border bg-gm-surface px-3 py-1.5 text-sm font-medium text-gm-ink transition hover:border-gm-border-strong"
            >
              <ShoppingBag className="h-4 w-4 text-gm-forest" />
              <span className="hidden sm:inline">Keranjang</span>
              {totalItems > 0 && (
                <span className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-gm-forest px-1.5 text-[11px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <Link
                to="/account"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-gm-forest px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-gm-forest-hover"
                title="Profil & Pesanan Saya"
              >
                <User className="h-4 w-4" />
                <span className="max-w-24 truncate">{firstName}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-gm-forest px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-gm-forest-hover"
              >
                <LogIn className="h-4 w-4" />
                Masuk
              </Link>
            )}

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

        {mobileOpen && (
          <div className="space-y-3 border-t border-gm-border py-4 lg:hidden">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gm-ink-subtle" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari buku atau penerbit..."
                  className="w-full rounded-lg border border-gm-border bg-gm-surface py-2 pl-9 pr-4 text-sm text-gm-ink placeholder:text-gm-ink-subtle focus:border-gm-forest focus:outline-none"
                />
              </div>
            </form>
            <nav className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-gm-border bg-gm-surface px-3 py-2 text-sm font-medium text-gm-ink hover:border-gm-forest"
                >
                  {item.label}
                </Link>
              ))}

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
      </div>
    </header>
  );
}
