const ADMIN_TOKEN_KEY = 'gm_admin_token_v1';

export function getStoredAdminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAdminToken(token) {
  try {
    if (token) {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
}

async function adminFetch(path, options = {}) {
  const token = getStoredAdminToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    const err = new Error('Tidak dapat terhubung ke server backend.');
    err.status = 0;
    err.errors = [];
    throw err;
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    if (response.status === 401 && path !== '/api/admin/auth/login') {
      setStoredAdminToken('');
    }
    const err = new Error(body?.message || `Permintaan admin gagal (HTTP ${response.status})`);
    err.status = response.status;
    err.errors = Array.isArray(body?.errors) ? body.errors : [];
    throw err;
  }

  return body;
}

export async function loginAdmin(credentials) {
  const res = await adminFetch('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
  return res.data;
}

export async function fetchCurrentAdmin() {
  const res = await adminFetch('/api/admin/auth/me');
  return res.data;
}

export async function fetchDashboardSummary() {
  const res = await adminFetch('/api/admin/dashboard/summary');
  return res.data;
}

export async function fetchAdminProducts(params = {}) {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.category_id) sp.set('category_id', params.category_id);
  const qs = sp.toString();
  const res = await adminFetch(`/api/admin/products${qs ? `?${qs}` : ''}`);
  return res.data || [];
}

export async function createAdminProduct(formData) {
  const res = await adminFetch('/api/admin/products', {
    method: 'POST',
    body: formData,
  });
  return res.data;
}

export async function updateAdminProduct(id, formData) {
  const res = await adminFetch(`/api/admin/products/${id}`, {
    method: 'PUT',
    body: formData,
  });
  return res.data;
}

export async function deleteAdminProduct(id) {
  return adminFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
}

export async function fetchAdminCategories() {
  const res = await adminFetch('/api/admin/categories');
  return res.data || [];
}

export async function createAdminCategory(payload) {
  const res = await adminFetch('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminCategory(id, payload) {
  const res = await adminFetch(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteAdminCategory(id) {
  return adminFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
}

export async function fetchAdminBanners() {
  const res = await adminFetch('/api/admin/banners');
  return res.data || [];
}

export async function createAdminBanner(formData) {
  const res = await adminFetch('/api/admin/banners', {
    method: 'POST',
    body: formData,
  });
  return res.data;
}

export async function updateAdminBanner(id, formData) {
  const res = await adminFetch(`/api/admin/banners/${id}`, {
    method: 'PUT',
    body: formData,
  });
  return res.data;
}

export async function deleteAdminBanner(id) {
  return adminFetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
}

export async function fetchAdminOrders(params = {}) {
  const sp = new URLSearchParams();
  if (params.status) sp.set('status', params.status);
  if (params.q) sp.set('q', params.q);
  const qs = sp.toString();
  const res = await adminFetch(`/api/admin/orders${qs ? `?${qs}` : ''}`);
  return res.data || [];
}

export async function fetchAdminOrderDetail(id) {
  const res = await adminFetch(`/api/admin/orders/${id}`);
  return res.data;
}

export async function updateAdminOrderStatus(id, payload) {
  const res = await adminFetch(`/api/admin/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

function resolveFilenameFromHeader(response, fallbackFilename) {
  const disposition = response.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  return match && match[1] ? match[1] : fallbackFilename;
}

async function triggerBlobDownload(response, fallbackFilename) {
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = resolveFilenameFromHeader(response, fallbackFilename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadOrdersAnalyticsExcel() {
  const token = getStoredAdminToken();
  const response = await fetch('/api/admin/analytics/orders-export?format=xlsx', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new Error(`Gagal mengekspor laporan Excel (HTTP ${response.status})`);
  }

  await triggerBlobDownload(response, 'gerai-muslim-laporan-pesanan.xlsx');
}

export async function downloadOrdersAnalyticsCsv() {
  const token = getStoredAdminToken();
  const response = await fetch('/api/admin/analytics/orders-export?format=csv', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new Error(`Gagal mengekspor CSV analitik (HTTP ${response.status})`);
  }

  await triggerBlobDownload(response, 'gerai-muslim-website-orders.csv');
}
