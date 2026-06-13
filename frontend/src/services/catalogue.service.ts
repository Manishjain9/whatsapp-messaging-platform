import client from './api.client';

export const catalogueService = {
  getAll: (page = 1, limit = 10) =>
    client.get('/catalogues', { params: { page, limit } }),

  getById: (id: number) => client.get(`/catalogues/${id}`),

  create: (formData: FormData) =>
    client.post('/catalogues', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  delete: (id: number) => client.delete(`/catalogues/${id}`),

  getDownloadUrl: (id: number) => client.get(`/catalogues/${id}/download`),
};
