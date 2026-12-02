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
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">
                Gerai Muslim
              </span>
              <span className="block text-[11px] font-medium text-emerald-700">
                Buku Islami &amp; Edukasi Anak
              </span>
            </div>
          </Link>

          <form onSubmit={handleSearch} className="hidden flex-1 max-w-md md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari judul buku, penerbit, atau topik anak..."
                aria-label="Cari produk"
                className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </form>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive && !item.to.includes('?')
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              aria-label="Keranjang belanja"
              className="relative inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50/50"
            >
              <ShoppingBag className="h-4 w-4 text-emerald-700" />
              <span className="hidden sm:inline">Keranjang</span>
              {totalItems > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-700 px-1.5 text-[11px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <Link
                to="/account"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                title="Profil & Pesanan Saya"
              >
                <User className="h-4 w-4" />
                <span className="max-w-24 truncate">{firstName}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                <LogIn className="h-4 w-4" />
                Masuk
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Buka menu navigasi"
              className="inline-flex items-center justify-center rounded-xl border border-stone-200 p-2 text-slate-700 lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-stone-200 py-4 lg:hidden space-y-3">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari judul buku atau penerbit..."
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </form>
            <nav className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-stone-100 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  {item.label}
                </Link>
              ))}

              {isAuthenticated ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    <User className="h-4 w-4" />
                    Akun ({firstName})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700 cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    <LogIn className="h-4 w-4" />
                    Masuk
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-emerald-700 px-3 py-2.5 text-sm font-semibold text-emerald-800 text-center"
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
