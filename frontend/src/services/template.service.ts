import client from './api.client';

export const templateService = {
  getAll: () => client.get('/templates'),

  getById: (id: number) => client.get(`/templates/${id}`),

  create: (data: any) => client.post('/templates', data),

  update: (id: number, data: any) => client.put(`/templates/${id}`, data),

  delete: (id: number) => client.delete(`/templates/${id}`),
};
