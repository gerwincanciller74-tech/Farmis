import { apiClient } from './client';

export const userApi = {
  getAll: async () => {
    return apiClient('/api/users');
  },

  create: async (data: any) => {
    return apiClient('/api/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiClient(`/api/users/${id}`, {
      method: 'DELETE',
    });
  },
};
