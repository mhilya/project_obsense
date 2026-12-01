import React, { createContext, useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import api from '../services/api';
import auditService from '../services/auditService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Inisialisasi auth state: validasi token tersimpan ke auth-service (/auth/me)
  useEffect(() => {
    const savedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);

    const clearSession = () => {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      setToken(null);
      setUser(null);
    };

    if (!savedToken) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        const me = res.data.user;
        setToken(savedToken);
        setUser(me);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(me));
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => setLoading(false));
  }, []);

  // Login admin ke auth-service lewat gateway
  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/admin/login', { email: email.trim(), password });
      const { token: jwt, admin } = res.data;

      localStorage.setItem(STORAGE_KEYS.TOKEN, jwt);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(admin));
      setToken(jwt);
      setUser(admin);

      auditService.record({
        action: 'LOGIN',
        entity_type: 'Admin',
        entity_id: String(admin.id),
        details: { role: admin.role, status: 'SUCCESS' },
      });

      return { success: true, user: admin };
    } catch (error) {
      const message = error.response
        ? error.response.data?.message || 'Email atau password salah.'
        : 'Tidak dapat terhubung ke server. Pastikan gateway & auth-service berjalan.';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Fungsi Logout
  const logout = useCallback(async () => {
    if (user) {
      await auditService.record({
        action: 'LOGOUT',
        entity_type: 'Admin',
        entity_id: String(user.id),
        details: { status: 'User logged out' },
      });
    }

    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setToken(null);
    setUser(null);
  }, [user]);

  // Update profil admin (nama & email)
  const updateProfile = useCallback(async ({ name, email }) => {
    try {
      const res = await api.put('/auth/profile', { name, email });
      const updatedUser = res.data.user;
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal memperbarui profil.';
      return { success: false, message };
    }
  }, []);

  // Ganti kata sandi admin sendiri
  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    try {
      const res = await api.put('/auth/change-password', { currentPassword, newPassword });
      return { success: true, message: res.data?.message || 'Password berhasil diubah.' };
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal mengubah kata sandi.';
      return { success: false, message };
    }
  }, []);

  const isSuperAdmin = user?.role === 'super_admin';

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    isSuperAdmin,
    loading,
    login,
    logout,
    updateProfile,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
