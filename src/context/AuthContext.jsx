import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);
const TOKEN_KEY = 'hotel_token';
const USER_KEY = 'hotel_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });

  const persistSession = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const register = useCallback(async ({ name, email, password, role }) => {
    const res = await api.post('/api/v1/register', { name, email, password, role });
    persistSession(res.data);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await api.post('/api/v1/login', { email, password });
    persistSession(res.data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const becomeHotelOwner = useCallback(async () => {
    const res = await api.put('/api/v1/me', { role: 'hotelOwner' });
    const updatedUser = { ...user, role: res.data.user.role };
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, [user]);

  const value = {
    token,
    user,
    isAuthenticated: !!token,
    isHotelOwner: user?.role === 'hotelOwner',
    register,
    login,
    logout,
    becomeHotelOwner,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
