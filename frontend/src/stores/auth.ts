import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../services/api';
import router from '../router';

export interface User {
  id: number;
  email: string;
  name: string | null;
  role: string;
  position: string | null;
}

interface LoginResponse {
  access_token: string;
  user: User;
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'));
  const user = ref<User | null>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null
  );

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post<LoginResponse>('/auth/login', { email, password });
      token.value = response.data.access_token;
      user.value = response.data.user;
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      router.push('/upload');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const isAuthenticated = () => !!token.value;

  /** Refresh local user from backend (call after profile edit) */
  const refreshUser = async () => {
    try {
      const res = await api.get<User>('/users/me');
      user.value = res.data;
      localStorage.setItem('user', JSON.stringify(res.data));
    } catch {/* silent */}
  };

  const updateProfile = async (dto: { name?: string; position?: string }) => {
    const res = await api.patch<User>('/users/me', dto);
    user.value = { ...user.value!, ...res.data };
    localStorage.setItem('user', JSON.stringify(user.value));
    return res.data;
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    await api.post('/users/me/change-password', { currentPassword, newPassword });
  };

  return {
    token, user,
    login, logout, isAuthenticated,
    refreshUser, updateProfile, changePassword,
  };
});
