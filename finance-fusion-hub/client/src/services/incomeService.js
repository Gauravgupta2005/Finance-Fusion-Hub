import api from './api';

export const incomeService = {
  async list(params = {}) {
    const { data } = await api.get('/income', { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/income', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/income/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/income/${id}`);
    return data;
  },
};
