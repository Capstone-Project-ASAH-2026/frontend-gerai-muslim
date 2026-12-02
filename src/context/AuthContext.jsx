import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchCurrentAdmin,
  getStoredAdminToken,
  loginAdmin as loginAdminApi,
  setStoredAdminToken,
} from '../services/adminApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredAdminToken);
  const [adminUser, setAdminUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(getStoredAdminToken()));

  useEffect(() => {
    if (!token) {
      setAdminUser(null);
      setChecking(false);
      return;
    }

    let mounted = true;
    setChecking(true);

    fetchCurrentAdmin()
      .then((user) => {
        if (!mounted) return;
        setAdminUser(user);
      })
      .catch(() => {
        if (!mounted) return;
        setStoredAdminToken('');
        setToken('');
        setAdminUser(null);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });

    return () => {
      mounted = false;
    };
  }, [token]);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginAdminApi({ email, password });
    setStoredAdminToken(data.token);
    setToken(data.token);
    setAdminUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setStoredAdminToken('');
    setToken('');
    setAdminUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      adminUser,
      checking,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, adminUser, checking, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipanggil di dalam AuthProvider');
  return ctx;
}
