import api from './api';

export const budgetService = {
  async list(params = {}) {
    const { data } = await api.get('/budgets', { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/budgets', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/budgets/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/budgets/${id}`);
    return data;
  },
};
