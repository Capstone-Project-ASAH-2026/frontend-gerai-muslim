import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchCustomerProfile,
  getStoredCustomerToken,
  loginCustomer as loginCustomerApi,
  registerCustomer as registerCustomerApi,
  setStoredCustomerToken,
  updateCustomerProfile as updateCustomerProfileApi,
} from '../services/customerApi.js';

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [token, setToken] = useState(getStoredCustomerToken);
  const [customer, setCustomer] = useState(null);
  const [checking, setChecking] = useState(Boolean(getStoredCustomerToken()));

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
    return data.user;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const updated = await updateCustomerProfileApi(payload);
    setCustomer(updated);
    return updated;
  }, []);

  const logout = useCallback(() => {
    setStoredCustomerToken('');
    setToken('');
    setCustomer(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      customer,
      checking,
      isAuthenticated: Boolean(token && customer),
      register,
      login,
      updateProfile,
      logout,
    }),
    [token, customer, checking, register, login, updateProfile, logout]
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
