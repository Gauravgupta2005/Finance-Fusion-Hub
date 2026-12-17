import api from './api';

export const savingsService = {
  async list(params = {}) {
    const { data } = await api.get('/savings', { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/savings', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/savings/${id}`, payload);
    return data;
  },
  async contribute(id, payload) {
    const { data } = await api.patch(`/savings/${id}/progress`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/savings/${id}`);
    return data;
  },
};
