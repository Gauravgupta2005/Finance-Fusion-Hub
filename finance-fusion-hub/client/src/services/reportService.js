import api from './api';

export const reportService = {
  async getOverview(params = {}) {
    const { data } = await api.get('/reports', { params });
    return data;
  },
};
