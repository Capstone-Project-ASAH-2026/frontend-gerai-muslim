import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, UserPlus } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';
import { isValidIndonesianPhone } from '../../utils/formatters.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, register, registerWithGoogle } = useCustomerAuth();

  const googleNotice = location.state?.googleNotice || '';
  const [form, setForm] = useState({
    name: location.state?.prefillName || '',
    email: location.state?.prefillEmail || '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || '/account';

  useEffect(() => {
    document.title = 'Daftar Akun — Gerai Muslim';
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = 'Nama lengkap minimal 2 karakter';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Masukkan alamat email yang valid';
    }
    if (form.phone.trim() && !isValidIndonesianPhone(form.phone)) {
      errors.phone = 'Nomor HP hanya boleh berisi angka yang valid (9–15 digit)';
    }
    if (!form.password || form.password.length < 6) {
      errors.password = 'Kata sandi minimal 6 karakter';
    }
    if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok';
    }
    return errors;
  };

  const handleGoogleRegister = useCallback(
    async (credential) => {
      setSubmitError('');
      setSubmitting(true);
      try {
        await registerWithGoogle(credential);
        navigate(redirectTo, { replace: true });
      } catch (err) {
        setSubmitError(err.message || 'Gagal mendaftar menggunakan akun Google.');
      } finally {
        setSubmitting(false);
      }
    },
    [registerWithGoogle, navigate, redirectTo]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Mohon periksa kembali data pendaftaran Anda.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Gagal mendaftarkan akun baru.');
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      }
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
            Daftar Akun Baru
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-gm-ink-muted">
            Buat akun untuk menyimpan alamat kirim dan melihat daftar pesanan Anda.
          </p>
        </div>

        {googleNotice && !submitError && (
          <div className="mb-4 rounded-lg border border-gm-ochre/40 bg-gm-ochre-soft px-4 py-3 text-xs leading-relaxed text-gm-ink">
            {googleNotice} Klik tombol <strong>Daftar dengan Google</strong> di bawah untuk membuat akun secara instan, atau lengkapi formulir email.
          </div>
        )}

        {submitError && (
          <div className="mb-4">
            <AlertBanner type="error" message={submitError} />
          </div>
        )}

        <GoogleSignInButton
          mode="register"
          disabled={submitting}
          onCredential={handleGoogleRegister}
          onError={(msg) => setSubmitError(msg)}
        />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-gm-ink">
              Nama Lengkap <span className="text-gm-terracotta">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Contoh: Bunda Aisyah"
              className={`mt-1.5 w-full rounded-lg border bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:outline-none ${
                fieldErrors.name
                  ? 'border-gm-terracotta bg-gm-terracotta-soft/40'
                  : 'border-gm-border-strong focus:border-gm-forest focus:bg-gm-surface'
              }`}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs font-semibold text-gm-terracotta">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-gm-ink">
              Alamat Email <span className="text-gm-terracotta">*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="nama@email.com"
              className={`mt-1.5 w-full rounded-lg border bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:outline-none ${
                fieldErrors.email
                  ? 'border-gm-terracotta bg-gm-terracotta-soft/40'
                  : 'border-gm-border-strong focus:border-gm-forest focus:bg-gm-surface'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-semibold text-gm-terracotta">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-gm-ink">
              Nomor HP / WhatsApp (Opsional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="Contoh: 081234567890"
              className={`mt-1.5 w-full rounded-lg border bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:outline-none ${
                fieldErrors.phone
                  ? 'border-gm-terracotta bg-gm-terracotta-soft/40'
                  : 'border-gm-border-strong focus:border-gm-forest focus:bg-gm-surface'
              }`}
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs font-semibold text-gm-terracotta">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-gm-ink">
              Kata Sandi <span className="text-gm-terracotta">*</span>
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="Minimal 6 karakter"
                className={`w-full rounded-lg border bg-gm-paper py-2.5 pl-3.5 pr-10 text-sm text-gm-ink focus:outline-none ${
                  fieldErrors.password
                    ? 'border-gm-terracotta bg-gm-terracotta-soft/40'
                    : 'border-gm-border-strong focus:border-gm-forest focus:bg-gm-surface'
                }`}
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
            {fieldErrors.password && (
              <p className="mt-1 text-xs font-semibold text-gm-terracotta">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-gm-ink">
              Konfirmasi Kata Sandi <span className="text-gm-terracotta">*</span>
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              placeholder="Ulangi kata sandi"
              className={`mt-1.5 w-full rounded-lg border bg-gm-paper px-3.5 py-2.5 text-sm text-gm-ink focus:outline-none ${
                fieldErrors.confirmPassword
                  ? 'border-gm-terracotta bg-gm-terracotta-soft/40'
                  : 'border-gm-border-strong focus:border-gm-forest focus:bg-gm-surface'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs font-semibold text-gm-terracotta">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gm-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-gm-forest-hover disabled:opacity-60 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Mendaftarkan...' : 'Daftar Akun'}
          </button>
        </form>

        <div className="mt-6 border-t border-gm-border pt-5 text-center text-sm text-gm-ink-muted">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            state={{ from: redirectTo }}
            className="font-semibold text-gm-forest hover:underline"
          >
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}
