import { useCallback, useEffect, useState } from 'react';
import StatusBadge from '../components/StatusBadge.jsx';
import { getHealthStatus } from '../services/api.js';

const TECH_STACK = [
  { name: 'React + Vite', role: 'Frontend SPA & HMR Dev Server' },
  { name: 'Tailwind CSS v4', role: 'Utility-First Styling Engine' },
  { name: 'Express.js', role: 'Backend REST API (ES Modules)' },
  { name: 'Vite Proxy (/api)', role: 'Penghubung Dev FE → BE (Port 5000)' },
];

export default function HomePage() {
  const [status, setStatus] = useState('loading');
  const [healthData, setHealthData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const checkBackend = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await getHealthStatus();
      setHealthData(data);
      setStatus('connected');
    } catch (error) {
      setHealthData(null);
      setErrorMessage(error instanceof Error ? error.message : 'Terjadi kesalahan jaringan');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    checkBackend();
  }, [checkBackend]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
              Capstone Project
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Fondasi Full-Stack Siap Digunakan
            </h1>
          </div>
          <StatusBadge status={status} />
        </div>

        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {TECH_STACK.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <p className="text-sm font-semibold text-slate-100">{item.name}</p>
              <p className="mt-1 text-xs text-slate-400">{item.role}</p>
            </div>
          ))}
        </section>

        <section className="mt-6 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-200">
              Respons Endpoint <code className="text-sky-400">GET /api/health</code>
            </h2>
            <button
              type="button"
              onClick={checkBackend}
              className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-400 active:scale-[0.98] cursor-pointer"
            >
              Uji Ulang
            </button>
          </div>

          {status === 'connected' && healthData && (
            <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-emerald-300">
              {JSON.stringify(healthData, null, 2)}
            </pre>
          )}

          {status === 'error' && (
            <p className="mt-3 rounded-lg bg-rose-950/50 p-3 text-xs text-rose-300 border border-rose-900">
              {errorMessage}. Pastikan server backend Express berjalan di port 5000.
            </p>
          )}

          {status === 'loading' && (
            <p className="mt-3 text-xs text-slate-400">Menghubungi server backend...</p>
          )}
        </section>
      </div>
    </main>
  );
}
