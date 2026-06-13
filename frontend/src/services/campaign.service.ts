import client from './api.client';

export const campaignService = {
  getAll: (page = 1, limit = 10) =>
    client.get('/campaigns', { params: { page, limit } }),

  getById: (id: number) => client.get(`/campaigns/${id}`),

  create: (data: any) => client.post('/campaigns', data),

  send: (id: number) => client.post(`/campaigns/${id}/send`),

  schedule: (id: number, scheduledAt: string) =>
    client.post(`/campaigns/${id}/schedule`, { scheduledAt }),

  cancel: (id: number) => client.post(`/campaigns/${id}/cancel`),

  getStats: (id: number) => client.get(`/campaigns/${id}/stats`),
};
