import api from './api';

export const policyService = {
  getAll: async () => api.get('/fee-policies'),
  create: async (data) => api.post('/fee-policies', data),
  update: async (id, data) => api.put(`/fee-policies/${id}`, data),
  activate: async (id) => api.put(`/fee-policies/${id}/activate`),
  deactivate: async (id) => api.put(`/fee-policies/${id}/deactivate`),
  delete: async (id) => api.delete(`/fee-policies/${id}`),
};
