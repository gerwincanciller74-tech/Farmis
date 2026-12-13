import { apiClient } from './client';

export const reportApi = {
  getSummary: async (farmId?: number) => {
    const query = farmId ? `?farmId=${farmId}` : '';
    return apiClient(`/api/reports/summary${query}`);
  },
};
