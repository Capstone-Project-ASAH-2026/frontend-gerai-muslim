import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, Lock, Mail, MapPin } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const HIGHLIGHTS = [
  'Kelola katalog buku, jadwal Pre-Order penerbit, dan stok fisik secara real-time.',
  'Pantau notifikasi pembayaran otomatis dan perbarui nomor resi dengan satu klik.',
  'Ekspor laporan penjualan rapi ke Excel (.xlsx) dan data analitik multi-kanal.',
];

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Login Admin — Gerai Muslim';
  }, []);

  if (isAuthenticated) {
    const dest = location.state?.from || '/admin/dashboard';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await login({ email: email.trim(), password });
      const dest = location.state?.from || '/admin/dashboard';
      navigate(dest, { replace: true });
    } catch (error) {
      setErrorMsg(error.message || 'Login gagal. Periksa email dan kata sandi Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-gm-paper lg:grid-cols-12">
      {/* Panel Kiri Editorial (Desktop) */}
      <aside className="hidden flex-col justify-between bg-gm-forest p-12 text-white lg:col-span-5 lg:flex">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <span className="block font-serif text-xl font-semibold tracking-tight">Gerai Muslim</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">
                Backoffice Pengelola
              </span>
            </div>
          </div>

          <h2 className="mt-14 font-serif text-4xl font-semibold leading-tight tracking-tight text-white">
            Kelola katalog buku, pre-order penerbit, dan pengiriman dalam satu meja kerja.
          </h2>

          <ul className="mt-8 space-y-3.5 text-sm text-emerald-100">
            {HIGHLIGHTS.map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-white/15 pt-5 text-xs text-emerald-100/90">
          <p className="flex items-center gap-1.5 font-semibold text-white">
            <MapPin className="h-3.5 w-3.5 text-emerald-300" />
            Toko Buku Anak Islami Gerai Muslim
          </p>
          <p className="mt-1 text-emerald-100/80">
            Jl. Curugan No. 90, Tanah Baru, Kec. Beji, Kota Depok
          </p>
        </div>
      </aside>

      {/* Panel Kanan Form Login */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md rounded-2xl border border-gm-border bg-white p-8 shadow-xs">
          <div className="text-center lg:text-left">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gm-forest text-white shadow-xs lg:hidden">
              <BookOpen className="h-5 w-5" />
            </span>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-gm-forest lg:mt-0">
              Akses Internal Admin
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
              Masuk ke Backoffice
            </h1>
            <p className="mt-1.5 text-sm text-gm-ink-muted">
              Gunakan akun admin Gerai Muslim untuk mengelola toko.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {errorMsg && <AlertBanner type="error" message={errorMsg} />}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold text-gm-ink">
                Email Admin
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gm-ink-subtle" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@geraimuslim.id"
                  className="w-full rounded-xl border border-gm-border-strong bg-white py-2.5 pl-10 pr-4 text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-bold text-gm-ink">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gm-ink-subtle" />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-xl border border-gm-border-strong bg-white py-2.5 pl-10 pr-4 text-sm text-gm-ink focus:border-gm-forest focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gm-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-gm-forest-hover disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          <div className="mt-6 border-t border-gm-border pt-4 text-center lg:text-left">
            <Link to="/" className="text-xs font-bold text-gm-forest hover:underline">
              &larr; Kembali ke Website Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
