import { apiClient } from './client';

export const activityApi = {
  getAll: async (filters: {
    farmId?: number;
    search?: string;
    activityType?: string;
    status?: string;
  } = {}) => {
    const params = new URLSearchParams();
    if (filters.farmId) params.append('farmId', filters.farmId.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.activityType) params.append('activityType', filters.activityType);
    if (filters.status) params.append('status', filters.status);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiClient(`/api/activities${queryString}`);
  },

  create: async (data: any) => {
    return apiClient('/api/activities', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiClient(`/api/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiClient(`/api/activities/${id}`, {
      method: 'DELETE',
    });
  },
};
