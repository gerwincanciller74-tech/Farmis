import { apiClient } from './client';

export const authApi = {
  login: async (username: string, password: string) => {
    return apiClient('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  register: async (data: {
    username: string;
    password: string;
    fullName: string;
    contactNumber?: string;
    email?: string;
    address?: string;
  }) => {
    return apiClient('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getCurrentUser: async () => {
    return apiClient('/api/auth/me');
  },

  logout: async () => {
    return apiClient('/api/auth/logout', { method: 'POST' });
  },
};
