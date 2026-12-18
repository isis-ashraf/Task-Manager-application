import { api } from './client';
import type { SignupInput, SigninInput } from '../schemas/auth.schemas';
import type { SigninResponse } from '../types/auth.types';

export async function signup(data: SignupInput) {
  const response = await api.post('/auth/signup', data);
  return response.data;
}

export async function signin(data: SigninInput) {
  const response = await api.post('/auth/signin', data);
  return response.data as SigninResponse;
}

export async function logout() {
  await api.post('/auth/logout');
}