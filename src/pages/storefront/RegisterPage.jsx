import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, UserPlus } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.jsx';
import { isValidIndonesianPhone } from '../../utils/formatters.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, register } = useCustomerAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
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
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm">
            <BookOpen className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Daftar Akun Baru</h1>
          <p className="mt-1 text-sm text-slate-600">
            Simpan alamat pengiriman dan lacak semua pesanan buku Anda dengan mudah.
          </p>
        </div>

        {submitError && (
          <div className="mb-4">
            <AlertBanner type="error" message={submitError} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-bold text-slate-700">
              Nama Lengkap <span className="text-rose-600">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Contoh: Bunda Aisyah"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                fieldErrors.name
                  ? 'border-rose-400 bg-rose-50/40'
                  : 'border-stone-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
              }`}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-bold text-slate-700">
              Alamat Email <span className="text-rose-600">*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="nama@email.com"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                fieldErrors.email
                  ? 'border-rose-400 bg-rose-50/40'
                  : 'border-stone-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-bold text-slate-700">
              Nomor HP / WhatsApp (Opsional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="Contoh: 081234567890"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                fieldErrors.phone
                  ? 'border-rose-400 bg-rose-50/40'
                  : 'border-stone-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
              }`}
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-bold text-slate-700">
              Kata Sandi <span className="text-rose-600">*</span>
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="Minimal 6 karakter"
                className={`w-full rounded-xl border py-2.5 pl-3.5 pr-10 text-sm focus:outline-none ${
                  fieldErrors.password
                    ? 'border-rose-400 bg-rose-50/40'
                    : 'border-stone-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-bold text-slate-700">
              Konfirmasi Kata Sandi <span className="text-rose-600">*</span>
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              placeholder="Ulangi kata sandi"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                fieldErrors.confirmPassword
                  ? 'border-rose-400 bg-rose-50/40'
                  : 'border-stone-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Mendaftarkan...' : 'Daftar Akun'}
          </button>
        </form>

        <div className="mt-6 border-t border-stone-200 pt-5 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            state={{ from: redirectTo }}
            className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}
