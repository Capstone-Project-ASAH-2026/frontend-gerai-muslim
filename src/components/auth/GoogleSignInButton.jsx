import { useEffect, useRef, useState } from 'react';
import { fetchCustomerAuthConfig } from '../../services/customerApi.js';

let cachedConfigPromise = null;
let cachedGsiScriptPromise = null;

function getAuthConfigOnce() {
  if (!cachedConfigPromise) {
    cachedConfigPromise = fetchCustomerAuthConfig().catch(() => ({
      google_enabled: false,
      google_client_id: null,
    }));
  }
  return cachedConfigPromise;
}

function loadGsiScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Browser tidak tersedia'));
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }
  if (cachedGsiScriptPromise) {
    return cachedGsiScriptPromise;
  }

  cachedGsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-gm-gsi="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Gagal memuat Google Identity Services')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.gmGsi = 'true';
    script.onload = () => resolve();
    script.onerror = () => {
      cachedGsiScriptPromise = null;
      reject(new Error('Gagal memuat layanan Google Sign-In. Periksa koneksi internet Anda.'));
    };
    document.head.appendChild(script);
  });

  return cachedGsiScriptPromise;
}

/**
 * Merender tombol resmi Google Identity Services saat GOOGLE_CLIENT_ID aktif di server/env.
 */
export default function GoogleSignInButton({ mode = 'login', onCredential, onError, disabled = false }) {
  const containerRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const errorRef = useRef(onError);

  const [clientId, setClientId] = useState(import.meta.env.VITE_GOOGLE_CLIENT_ID || '');
  const [sdkReady, setSdkReady] = useState(false);

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    errorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (clientId) return;
    let mounted = true;
    getAuthConfigOnce().then((cfg) => {
      if (!mounted) return;
      if (cfg?.google_enabled && cfg?.google_client_id) {
        setClientId(cfg.google_client_id);
      }
    });
    return () => {
      mounted = false;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId) return;
    let mounted = true;

    loadGsiScript()
      .then(() => {
        if (!mounted || !window.google?.accounts?.id || !containerRef.current) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response?.credential && callbackRef.current) {
              callbackRef.current(response.credential);
            } else if (errorRef.current) {
              errorRef.current('Autentikasi Google tidak mengembalikan kredensial yang valid.');
            }
          },
        });

        containerRef.current.innerHTML = '';
        const boxWidth = Math.min(Math.max(containerRef.current.offsetWidth || 340, 240), 400);

        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          width: boxWidth,
          text: mode === 'register' ? 'signup_with' : 'signin_with',
          locale: 'id',
        });

        setSdkReady(true);
      })
      .catch((err) => {
        if (mounted && errorRef.current) {
          errorRef.current(err.message || 'Gagal menyiapkan tombol masuk Google.');
        }
      });

    return () => {
      mounted = false;
    };
  }, [clientId, mode]);

  if (!clientId) {
    return null;
  }

  return (
    <div className="mb-5">
      <div
        className={`flex min-h-[44px] items-center justify-center transition-opacity ${
          disabled ? 'pointer-events-none opacity-60' : ''
        }`}
      >
        <div ref={containerRef} className="flex w-full justify-center" />
        {!sdkReady && (
          <div className="h-[40px] w-full animate-pulse rounded-md border border-gm-border bg-gm-paper" />
        )}
      </div>

      <div className="relative my-5 flex items-center">
        <span className="flex-1 border-t border-gm-border" />
        <span className="px-3 text-xs font-medium text-gm-ink-subtle">
          {mode === 'register' ? 'atau daftar dengan email' : 'atau masuk dengan email'}
        </span>
        <span className="flex-1 border-t border-gm-border" />
      </div>
    </div>
  );
}
