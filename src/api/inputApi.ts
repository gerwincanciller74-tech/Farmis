import { apiClient } from './client';

export const inputApi = {
  getAll: async () => {
    return apiClient('/api/inputs');
  },

  create: async (data: any) => {
    return apiClient('/api/inputs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiClient(`/api/inputs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiClient(`/api/inputs/${id}`, {
      method: 'DELETE',
    });
  },

  recordUsage: async (data: {
    farmId: number;
    cropId: number;
    inputId: number;
    quantityUsed: number;
    dateUsed?: string;
    notes?: string;
  }) => {
    return apiClient('/api/inputs/usage', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getUsageHistory: async (filters: { farmId?: number; cropId?: number } = {}) => {
    const params = new URLSearchParams();
    if (filters.farmId) params.append('farmId', filters.farmId.toString());
    if (filters.cropId) params.append('cropId', filters.cropId.toString());
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiClient(`/api/inputs/usage${queryString}`);
  },
};
