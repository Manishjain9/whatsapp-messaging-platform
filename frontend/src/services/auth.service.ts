import client from './api.client';

export const authService = {
  login: (email: string, password: string) =>
    client.post('/auth/login', { email, password }),

  register: (name: string, email: string, password: string, confirmPassword: string) =>
    client.post('/auth/register', { name, email, password, confirmPassword }),

  getMe: () => client.get('/auth/me'),
};
