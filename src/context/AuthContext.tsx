import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

export interface UserSession {
  id: number;
  username: string;
  role: 'admin' | 'farmer';
  farmerId?: number | null;
  farmer?: {
    id: number;
    fullName: string;
    contactNumber: string;
    email: string;
    address: string;
  } | null;
  token?: string;
}

interface AuthContextType {
  user: UserSession | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: {
    username: string;
    password: string;
    fullName: string;
    contactNumber?: string;
    email?: string;
    address?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  isFarmer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const initAuth = async () => {
    const token = localStorage.getItem('farmmis_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await authApi.getCurrentUser();
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        localStorage.removeItem('farmmis_token');
        localStorage.removeItem('farmmis_user');
        setUser(null);
      }
    } catch {
      localStorage.removeItem('farmmis_token');
      localStorage.removeItem('farmmis_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initAuth();

    const handleAuthChange = () => {
      initAuth();
    };

    window.addEventListener('auth_change', handleAuthChange);
    return () => window.removeEventListener('auth_change', handleAuthChange);
  }, []);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const res = await authApi.login(username, password);
      if (res.success && res.data) {
        localStorage.setItem('farmmis_token', res.data.token);
        localStorage.setItem('farmmis_user', JSON.stringify(res.data));
        setUser(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: {
    username: string;
    password: string;
    fullName: string;
    contactNumber?: string;
    email?: string;
    address?: string;
  }) => {
    setLoading(true);
    try {
      const res = await authApi.register(data);
      if (res.success && res.data) {
        localStorage.setItem('farmmis_token', res.data.token);
        localStorage.setItem('farmmis_user', JSON.stringify(res.data));
        setUser(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('farmmis_token');
      localStorage.removeItem('farmmis_user');
      setUser(null);
    }
  };

  const isAdmin = user?.role === 'admin';
  const isFarmer = user?.role === 'farmer';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin,
        isFarmer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
