import { apiClient } from '@/shared/lib/axios';
import type { LoginInput, SignupInput } from './auth.schema';
import type { LoginResponse, SignupResponse } from './auth.types';

export const signup = async (input: SignupInput): Promise<SignupResponse> => {
  const { data } = await apiClient.post<SignupResponse>('/auth/signup', input);
  return data;
};

export const login = async (input: LoginInput): Promise<LoginResponse> => {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', input);
  return data;
};

export const refresh = async (): Promise<void> => {
  await apiClient.post('/auth/refresh');
};

export const logout = async (): Promise<void> => {
  await apiClient.post('/auth/logout');
};
