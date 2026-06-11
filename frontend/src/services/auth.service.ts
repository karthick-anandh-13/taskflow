import api, { tokenStore } from './api';
import type { AuthResult, LoginData, RegisterData, User } from '../types';

export const authService = {
  async register(data: RegisterData): Promise<AuthResult> {
    const res = await api.post<{ data: AuthResult }>('/auth/register', data);
    const result = res.data.data;
    tokenStore.set(result.accessToken, result.refreshToken);
    return result;
  },

  async login(data: LoginData): Promise<AuthResult> {
    const res = await api.post<{ data: AuthResult }>('/auth/login', data);
    const result = res.data.data;
    tokenStore.set(result.accessToken, result.refreshToken);
    return result;
  },

  async logout(): Promise<void> {
    const refreshToken = tokenStore.getRefresh();
    try {
      await api.post('/auth/logout', { refreshToken });
    } finally {
      tokenStore.clear();
    }
  },

  async getMe(): Promise<User> {
    const res = await api.get<{ data: User }>('/auth/me');
    return res.data.data;
  },
};
