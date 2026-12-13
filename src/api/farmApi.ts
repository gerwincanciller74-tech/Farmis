import { apiClient } from './client';

export const farmApi = {
  getAll: async (farmerId?: number) => {
    const query = farmerId ? `?farmerId=${farmerId}` : '';
    return apiClient(`/api/farms${query}`);
  },

  getById: async (id: number) => {
    return apiClient(`/api/farms/${id}`);
  },

  create: async (data: {
    farmerId?: number;
    name: string;
    location: string;
    sizeHectares: number;
    soilType: string;
    soilDescription?: string;
    status?: string;
    description?: string;
  }) => {
    return apiClient('/api/farms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: any) => {
    return apiClient(`/api/farms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return apiClient(`/api/farms/${id}`, {
      method: 'DELETE',
    });
  },
};
