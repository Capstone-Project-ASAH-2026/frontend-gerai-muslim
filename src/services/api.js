import { getStoredCustomerToken } from './customerApi.js';

/**
 * Helper HTTP untuk seluruh pemanggilan REST API Gerai Muslim.
 */
async function apiFetch(path, options = {}) {
  const headers = {
    ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    const err = new Error('Tidak dapat terhubung ke server backend. Pastikan server sedang berjalan.');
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
    const err = new Error(body?.message || `Permintaan gagal dengan status HTTP ${response.status}`);
    err.status = response.status;
    err.errors = Array.isArray(body?.errors) ? body.errors : [];
    throw err;
  }

  return body;
}

export async function getHealthStatus() {
  return apiFetch('/api/health');
}

export async function fetchBanners() {
  const res = await apiFetch('/api/banners');
  return res.data || [];
}

export async function fetchCategories() {
  const res = await apiFetch('/api/categories');
  return res.data || [];
}

export async function fetchProductFilters() {
  const res = await apiFetch('/api/products/filters');
  return res.data || { publishers: [], age_ranges: [], price_range: { min_price: 0, max_price: 0 } };
}

export async function fetchProducts(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value).trim());
    }
  });
  const queryStr = searchParams.toString();
  return apiFetch(`/api/products${queryStr ? `?${queryStr}` : ''}`);
}

export async function fetchProductBySlug(slug) {
  const res = await apiFetch(`/api/products/${encodeURIComponent(slug)}`);
  return res.data;
}

export async function createOrder(payload) {
  const customerToken = getStoredCustomerToken();
  const res = await apiFetch('/api/orders', {
    method: 'POST',
    headers: customerToken ? { Authorization: `Bearer ${customerToken}` } : undefined,
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function fetchOrderByCode(orderCode) {
  const res = await apiFetch(`/api/orders/${encodeURIComponent(orderCode)}`);
  return res.data;
}

export async function fetchPaymentConfig() {
  const res = await apiFetch('/api/payments/config');
  return res.data;
}

export async function simulateSandboxPayment({ order_code, outcome = 'paid', payment_type = 'qris_sandbox' }) {
  const res = await apiFetch('/api/payments/sandbox/simulate', {
    method: 'POST',
    body: JSON.stringify({ order_code, outcome, payment_type }),
  });
  return res.data;
}

export async function sendAssistantMessage({ question, session_id = 'web-guest' }) {
  const res = await apiFetch('/api/assistant/chat', {
    method: 'POST',
    body: JSON.stringify({ question, session_id }),
  });
  return res.data;
}
