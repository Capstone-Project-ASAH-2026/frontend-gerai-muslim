/**
 * Mengambil status kesehatan server backend melalui endpoint /api/health.
 * Menggunakan proxy Vite pada mode development (/api -> http://localhost:5000).
 */
export async function getHealthStatus() {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Gagal menghubungi backend`);
  }
  return response.json();
}
