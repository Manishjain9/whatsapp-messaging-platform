import client from './api.client';

export const customerService = {
  getAll: (page = 1, limit = 10, params?: any) =>
    client.get('/customers', { params: { page, limit, ...params } }),

  getById: (id: number) => client.get(`/customers/${id}`),

  create: (data: any) => client.post('/customers', data),

  update: (id: number, data: any) => client.put(`/customers/${id}`, data),

  delete: (id: number) => client.delete(`/customers/${id}`),

  import: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return client.post('/customers/import', formData);
  },

  export: () => client.get('/customers/export', { responseType: 'blob' }),
};
