import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  authenticateCustomerWithGoogle,
  fetchCustomerProfile,
  getStoredCustomerToken,
  loginCustomer as loginCustomerApi,
  registerCustomer as registerCustomerApi,
  requestCustomerAccountDeletion as requestDeletionApi,
  setStoredCustomerToken,
  updateCustomerProfile as updateCustomerProfileApi,
} from '../services/customerApi.js';

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [token, setToken] = useState(getStoredCustomerToken);
  const [customer, setCustomer] = useState(null);
  const [checking, setChecking] = useState(Boolean(getStoredCustomerToken()));
  const [authNotice, setAuthNotice] = useState('');

  useEffect(() => {
    if (!token) {
      setCustomer(null);
      setChecking(false);
      return;
    }

    let mounted = true;
    setChecking(true);

    fetchCustomerProfile()
      .then((profile) => {
        if (!mounted) return;
        setCustomer(profile);
      })
      .catch(() => {
        if (!mounted) return;
        setStoredCustomerToken('');
        setToken('');
        setCustomer(null);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });

    return () => {
      mounted = false;
    };
  }, [token]);

  const register = useCallback(async ({ name, email, phone, password }) => {
    const data = await registerCustomerApi({ name, email, phone, password });
    setStoredCustomerToken(data.token);
    setToken(data.token);
    setCustomer(data.user);
    return data.user;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginCustomerApi({ email, password });
    setStoredCustomerToken(data.token);
    setToken(data.token);
    setCustomer(data.user);
    if (data.deletion_cancelled) {
      setAuthNotice(
        'Selamat datang kembali! Pengajuan penghapusan akun Anda telah dibatalkan otomatis dan akun Anda kini aktif kembali.'
      );
    }
    return data.user;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const data = await authenticateCustomerWithGoogle({ credential, mode: 'login' });
    setStoredCustomerToken(data.token);
    setToken(data.token);
    setCustomer(data.user);
    if (data.deletion_cancelled) {
      setAuthNotice(
        'Selamat datang kembali! Pengajuan penghapusan akun Anda telah dibatalkan otomatis dan akun Anda kini aktif kembali.'
      );
    }
    return data;
  }, []);

  const registerWithGoogle = useCallback(async (credential) => {
    const data = await authenticateCustomerWithGoogle({ credential, mode: 'register' });
    setStoredCustomerToken(data.token);
    setToken(data.token);
    setCustomer(data.user);
    if (data.deletion_cancelled) {
      setAuthNotice(
        'Selamat datang kembali! Pengajuan penghapusan akun Anda telah dibatalkan otomatis dan akun Anda kini aktif kembali.'
      );
    }
    return data;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const updated = await updateCustomerProfileApi(payload);
    setCustomer(updated);
    return updated;
  }, []);

  const requestAccountDeletion = useCallback(async ({ password, confirmationText }) => {
    const data = await requestDeletionApi({
      password,
      confirmation_text: confirmationText,
    });
    setStoredCustomerToken('');
    setToken('');
    setCustomer(null);
    setAuthNotice('');
    return data;
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice('');
  }, []);

  const logout = useCallback(() => {
    setStoredCustomerToken('');
    setToken('');
    setCustomer(null);
    setAuthNotice('');
  }, []);

  const value = useMemo(
    () => ({
      token,
      customer,
      checking,
      authNotice,
      isAuthenticated: Boolean(token && customer),
      register,
      login,
      loginWithGoogle,
      registerWithGoogle,
      updateProfile,
      requestAccountDeletion,
      clearAuthNotice,
      logout,
    }),
    [
      token,
      customer,
      checking,
      authNotice,
      register,
      login,
      loginWithGoogle,
      registerWithGoogle,
      updateProfile,
      requestAccountDeletion,
      clearAuthNotice,
      logout,
    ]
  );

  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error('useCustomerAuth harus dipanggil di dalam CustomerAuthProvider');
  }
  return ctx;
}
