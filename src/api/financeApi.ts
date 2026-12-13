import { apiClient } from './client';

export const financeApi = {
  getCategories: async () => {
    return apiClient('/api/financial-records/categories');
  },

  getAll: async (filters: {
    farmId?: number;
    type?: string;
    categoryId?: number;
    startDate?: string;
    endDate?: string;
  } = {}) => {
    const params = new URLSearchParams();
    if (filters.farmId) params.append('farmId', filters.farmId.toString());
    if (filters.type) params.append('type', filters.type);
    if (filters.categoryId) params.append('categoryId', filters.categoryId.toString());
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiClient(`/api/financial-records${queryString}`);
  },

  create: async (data: any) => {
    return apiClient('/api/financial-records', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiClient(`/api/financial-records/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiClient(`/api/financial-records/${id}`, {
      method: 'DELETE',
    });
  },
};
