import { Outlet } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import AssistantWidget from '../storefront/AssistantWidget.jsx';
import { useCart } from '../../context/CartContext.jsx';

export default function StorefrontLayout() {
  const { toast, dismissToast } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AssistantWidget />

      {toast && (
        <div
          className="fixed bottom-20 right-5 z-50 max-w-sm"
          role="status"
          aria-live="polite"
        >
          <div
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
              toast.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-900'
                : toast.type === 'info'
                ? 'border-sky-200 bg-sky-50 text-sky-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            ) : toast.type === 'info' ? (
              <Info className="h-4 w-4 shrink-0 text-sky-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Tutup notifikasi"
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
