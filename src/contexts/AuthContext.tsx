import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, authAPI } from '@/lib/api';

// Safely parse JSON from a string. Returns null on invalid/undefined values
function safeParseJSON<T>(raw: string | null): T | null {
  if (!raw) return null;
  const value = raw.trim();
  if (value === '' || value === 'undefined' || value === 'null') return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

interface AuthContextType {
  user: (User & { role?: 'USER' | 'HOST' | 'ADMIN' }) | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  registerUser: (name: string, email: string, password: string, phoneNumber: string) => Promise<void>;
  registerHost: (fullName: string, email: string, password: string, phoneNumber: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<(User & { role?: 'USER' | 'HOST' | 'ADMIN' }) | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = safeParseJSON<User & { role?: 'USER' | 'HOST' | 'ADMIN' }>(localStorage.getItem('user'));
    const storedRole = localStorage.getItem('role');

    if (storedToken && (storedUser || storedRole)) {
      setToken(storedToken);
      // attach normalized role if present
      const normalizedRole = storedRole ? storedRole.replace(/^ROLE_/i, '').toUpperCase() : undefined;
      setUser(storedUser ? { ...storedUser, role: normalizedRole as any } : ({ name: 'User' } as any));
    } else {
      // Clean up any invalid remnants to avoid future parse errors
      if (!storedToken) localStorage.removeItem('token');
      if (!storedUser) localStorage.removeItem('user');
      if (!storedRole) localStorage.removeItem('role');
      setToken(null);
      setUser(null);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password });
      // Accept common token keys
      const newToken: string | undefined =
        response?.data?.token || response?.data?.accessToken || response?.data?.jwt;

      if (!newToken) {
        throw new Error('Missing token in login response');
      }

      // Persist token first so the interceptor can attach it
      setToken(newToken);
      localStorage.setItem('token', newToken);

      // Prefer user from response, else fetch profile
      let userData: (User & { role?: 'USER' | 'HOST' | 'ADMIN' }) | null = response?.data?.user ?? null;
      if (!userData) {
        const me = await authAPI.getProfile();
        userData = me?.data ?? null;
      }

      // Normalize role: prefer role from login payload when present
      const rawRole: string | undefined = response?.data?.role || (userData as any)?.role;
      const normalizedRole = rawRole ? rawRole.replace(/^ROLE_/i, '').toUpperCase() : undefined;
      if (normalizedRole) localStorage.setItem('role', normalizedRole);

      if (userData) {
        const finalUser = { ...userData, role: normalizedRole as any };
        setUser(finalUser);
        localStorage.setItem('user', JSON.stringify(finalUser));
      } else {
        // Synthesize minimal user object when backend doesn't return one
        const minimalUser: any = {
          id: (response?.data?.userId ?? 0) as number,
          name: (response?.data?.name ?? 'User') as string,
          email: (response?.data?.email ?? '') as string,
          phoneNumber: (response?.data?.phoneNumber ?? '') as string,
          role: normalizedRole as any,
        };
        setUser(minimalUser);
        localStorage.setItem('user', JSON.stringify(minimalUser));
      }
    } catch (error) {
      throw error;
    }
  };

  const registerUser = async (name: string, email: string, password: string, phoneNumber: string) => {
    try {
      const response = await authAPI.registerUser({ name, email, password, phoneNumber });
      const { token: newToken, user: userData } = response.data;
      
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      throw error;
    }
  };

  const registerHost = async (fullName: string, email: string, password: string, phoneNumber: string) => {
    try {
      const response = await authAPI.registerHost({ fullName, email, password, phoneNumber });
      const { token: newToken, user: userData } = response.data;
      
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    token,
    login,
    registerUser,
    registerHost,
    logout,
    loading,
    isAuthenticated: !!user && !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


