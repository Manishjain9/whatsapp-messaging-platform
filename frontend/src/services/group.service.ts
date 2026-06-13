import client from './api.client';

export const groupService = {
  getAll: () => client.get('/groups'),

  getById: (id: number) => client.get(`/groups/${id}`),

  create: (data: any) => client.post('/groups', data),

  update: (id: number, data: any) => client.put(`/groups/${id}`, data),

  delete: (id: number) => client.delete(`/groups/${id}`),

  addCustomers: (id: number, customerIds: number[]) =>
    client.post(`/groups/${id}/customers`, { customerIds }),

  removeCustomer: (id: number, customerId: number) =>
    client.delete(`/groups/${id}/customers/${customerId}`),
};
