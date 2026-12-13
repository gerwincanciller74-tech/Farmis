import { apiClient } from './client';

export const livestockApi = {
  getAll: async (filters: { farmId?: number; status?: string } = {}) => {
    const params = new URLSearchParams();
    if (filters.farmId) params.append('farmId', filters.farmId.toString());
    if (filters.status) params.append('status', filters.status);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiClient(`/api/livestock${queryString}`);
  },

  getById: async (id: number) => {
    return apiClient(`/api/livestock/${id}`);
  },

  create: async (data: any) => {
    return apiClient('/api/livestock', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiClient(`/api/livestock/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiClient(`/api/livestock/${id}`, {
      method: 'DELETE',
    });
  },

  addHealthRecord: async (livestockId: number, data: any) => {
    return apiClient(`/api/livestock/${livestockId}/health`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  deleteHealthRecord: async (healthRecordId: number) => {
    return apiClient(`/api/livestock/health/${healthRecordId}`, {
      method: 'DELETE',
    });
  },

  // Pregnancy Monitoring APIs
  getPregnancies: async (filters: { farmId?: number; status?: string; livestockId?: number } = {}) => {
    const params = new URLSearchParams();
    if (filters.farmId) params.append('farmId', filters.farmId.toString());
    if (filters.status) params.append('status', filters.status);
    if (filters.livestockId) params.append('livestockId', filters.livestockId.toString());
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiClient(`/api/livestock/pregnancies${queryString}`);
  },

  addPregnancyRecord: async (data: {
    livestockId: number;
    breedingDate: string;
    expectedDueDate?: string;
    status?: string;
    sireInfo?: string;
    vetCheckDate?: string;
    notes?: string;
  }) => {
    return apiClient('/api/livestock/pregnancy', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updatePregnancyRecord: async (pregnancyId: number, data: any) => {
    return apiClient(`/api/livestock/pregnancy/${pregnancyId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deletePregnancyRecord: async (pregnancyId: number) => {
    return apiClient(`/api/livestock/pregnancy/${pregnancyId}`, {
      method: 'DELETE',
    });
  },
};
