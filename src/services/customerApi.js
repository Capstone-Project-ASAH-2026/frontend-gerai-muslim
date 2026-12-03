const CUSTOMER_TOKEN_STORAGE_KEY = 'gm_customer_token_v1';

export function getStoredCustomerToken() {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredCustomerToken(token) {
  try {
    if (token) {
      localStorage.setItem(CUSTOMER_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(CUSTOMER_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Abaikan jika penyimpanan lokal tidak tersedia
  }
}

async function customerFetch(path, options = {}) {
  const token = getStoredCustomerToken();
  const headers = {
    ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
    const err = new Error(body?.message || `Permintaan gagal dengan status HTTP ${response.status}`);
    err.status = response.status;
    err.code = body?.code || '';
    err.data = body?.data || null;
    err.errors = Array.isArray(body?.errors) ? body.errors : [];
    throw err;
  }

  return body;
}

export async function fetchCustomerAuthConfig() {
  const res = await customerFetch('/api/auth/config');
  return res.data || { google_enabled: false, google_client_id: null };
}

export async function authenticateCustomerWithGoogle({ credential, mode = 'login' }) {
  const res = await customerFetch('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential, mode }),
  });
  return res.data;
}

export async function registerCustomer({ name, email, phone, password }) {
  const res = await customerFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password }),
  });
  return res.data;
}

export async function loginCustomer({ email, password }) {
  const res = await customerFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return res.data;
}

export async function fetchCustomerProfile() {
  const res = await customerFetch('/api/auth/me');
  return res.data;
}

export async function updateCustomerProfile(payload) {
  const res = await customerFetch('/api/auth/me', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function requestCustomerAccountDeletion({ password, confirmation_text }) {
  const res = await customerFetch('/api/auth/me/delete-request', {
    method: 'POST',
    body: JSON.stringify({ password, confirmation_text }),
  });
  return res.data;
}

export async function fetchCustomerOrders() {
  const res = await customerFetch('/api/auth/orders');
  return res.data || [];
}
