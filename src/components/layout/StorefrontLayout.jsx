import { Outlet } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import AssistantWidget from '../storefront/AssistantWidget.jsx';
import { useCart } from '../../context/CartContext.jsx';

export default function StorefrontLayout() {
  const { toast, dismissToast } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-gm-paper text-gm-ink">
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
            className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg ${
              toast.type === 'error'
                ? 'border-gm-terracotta/30 bg-gm-terracotta-soft text-gm-terracotta'
                : toast.type === 'info'
                ? 'border-gm-ochre/30 bg-gm-ochre-soft text-gm-ink'
                : 'border-gm-forest/25 bg-gm-forest-soft text-gm-forest'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-gm-terracotta" />
            ) : toast.type === 'info' ? (
              <Info className="h-4 w-4 shrink-0 text-gm-ochre" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-gm-forest" />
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
