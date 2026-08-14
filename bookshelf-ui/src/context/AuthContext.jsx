import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, userService } from '../api/services';
import { TOKEN_KEY, REFRESH_TOKEN_KEY } from '../utils/constants';
import { getRoleFromToken } from '../utils/jwt';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setRole(null);
      setLoading(false);
      return;
    }

    setRole(getRoleFromToken(token));

    try {
      const me = await userService.getMe();
      setUser(me);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      setUser(null);
      setRole(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const response = await authService.login({ email, password });
    localStorage.setItem(TOKEN_KEY, response.accessToken);
    if (response.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
    }
    const tokenRole = getRoleFromToken(response.accessToken);
    setRole(tokenRole);
    const me = await userService.getMe();
    setUser(me);
    return { user: me, role: tokenRole };
  };

  const register = async (data) => {
    const newUser = await authService.register(data);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    setUser(null);
    setRole(null);
  };

  const isAuthenticated = !!user && !!localStorage.getItem(TOKEN_KEY);

  const value = {
    user,
    role,
    loading,
    login,
    register,
    logout,
    loadUser,
    isAuthenticated,
    isBuyer: role === 'BUYER',
    isSeller: role === 'SELLER',
    isAdmin: role === 'ADMIN',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
