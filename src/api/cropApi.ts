import { apiClient } from './client';

export const cropApi = {
  getAll: async (filters: { farmId?: number; status?: string } = {}) => {
    const params = new URLSearchParams();
    if (filters.farmId) params.append('farmId', filters.farmId.toString());
    if (filters.status) params.append('status', filters.status);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiClient(`/api/crops${queryString}`);
  },

  getById: async (id: number) => {
    return apiClient(`/api/crops/${id}`);
  },

  create: async (data: any) => {
    return apiClient('/api/crops', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiClient(`/api/crops/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiClient(`/api/crops/${id}`, {
      method: 'DELETE',
    });
  },
};
