import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, LogIn } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useCustomerAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || '/account';

  useEffect(() => {
    document.title = 'Masuk Akun — Gerai Muslim';
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk ke akun Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-lg border border-gm-border bg-gm-surface p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-lg bg-gm-forest text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-gm-ink">
            Masuk ke Akun Anda
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-gm-ink-muted">
            Lihat riwayat pesanan Anda dan isi alamat pengiriman otomatis saat belanja berikutnya.
          </p>
        </div>

        {error && (
          <div className="mb-4">
            <AlertBanner type="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-gm-ink">
              Alamat Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="mt-1.5 w-full rounded-lg border border-gm-border-strong bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:border-gm-forest focus:bg-gm-surface focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-gm-ink">
              Kata Sandi
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full rounded-lg border border-gm-border-strong bg-gm-paper py-2.5 pl-3.5 pr-10 text-sm text-gm-ink focus:border-gm-forest focus:bg-gm-surface focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gm-ink-subtle hover:text-gm-ink cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gm-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-gm-forest-hover disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 border-t border-gm-border pt-5 text-center text-sm text-gm-ink-muted">
          Belum punya akun?{' '}
          <Link
            to="/register"
            state={{ from: redirectTo }}
            className="font-semibold text-gm-forest hover:underline"
          >
            Daftar sekarang
          </Link>
        </div>
      </div>
    </div>
  );
}
