import api from './api';

export const dashboardService = {
  async getSummary(params = {}) {
    const { data } = await api.get('/dashboard', { params });
    return data;
  },
};
