import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, loginWithGoogle } = useCustomerAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [unregisteredGoogle, setUnregisteredGoogle] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || '/account';
  const deletionNotice = location.state?.deletionNotice || '';
  const deletionScheduledAt = location.state?.deletionScheduledAt || null;
  const formattedDeletionDate = deletionScheduledAt
    ? new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(deletionScheduledAt))
    : '';

  useEffect(() => {
    document.title = 'Masuk Akun — Gerai Muslim';
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleGoogleLogin = useCallback(
    async (credential) => {
      setError('');
      setUnregisteredGoogle(null);
      setSubmitting(true);
      try {
        await loginWithGoogle(credential);
        navigate(redirectTo, { replace: true });
      } catch (err) {
        if (err.code === 'GOOGLE_ACCOUNT_NOT_REGISTERED') {
          setUnregisteredGoogle({
            message:
              err.message ||
              'Akun Google Anda belum terdaftar di Gerai Muslim. Silakan daftar terlebih dahulu.',
            name: err.data?.name || '',
            email: err.data?.email || '',
          });
        } else {
          setError(err.message || 'Gagal masuk menggunakan akun Google.');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [loginWithGoogle, navigate, redirectTo]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setUnregisteredGoogle(null);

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

        {deletionNotice && (
          <div className="mb-5 rounded-lg border border-gm-ochre/40 bg-gm-ochre-soft p-4 text-xs leading-relaxed text-gm-ink">
            <p className="font-semibold text-gm-ink">Pengajuan Hapus Akun Dijadwalkan</p>
            <p className="mt-1 text-gm-ink-muted">
              {deletionNotice}
              {formattedDeletionDate ? ` Batas akhir pembatalan: ${formattedDeletionDate}.` : ''}
            </p>
          </div>
        )}

        {error && (
          <div className="mb-4">
            <AlertBanner type="error" message={error} />
          </div>
        )}

        {unregisteredGoogle && (
          <div className="mb-5 rounded-lg border border-gm-ochre/40 bg-gm-ochre-soft p-4 text-sm text-gm-ink">
            <p className="font-semibold text-gm-ink">Akun Google Belum Terdaftar</p>
            <p className="mt-1 text-xs leading-relaxed text-gm-ink-muted">
              {unregisteredGoogle.message}
            </p>
            <Link
              to="/register"
              state={{
                from: redirectTo,
                googleNotice: unregisteredGoogle.message,
                prefillName: unregisteredGoogle.name,
                prefillEmail: unregisteredGoogle.email,
              }}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gm-forest px-4 py-2 text-xs font-semibold text-white transition hover:bg-gm-forest-hover"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Daftar dengan Akun Google Ini
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <GoogleSignInButton
          mode="login"
          disabled={submitting}
          onCredential={handleGoogleLogin}
          onError={(msg) => setError(msg)}
        />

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
