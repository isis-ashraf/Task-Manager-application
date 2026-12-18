import axios from "axios";
import type { User } from "../types/auth.types";

interface Session {
  accessToken: string;
  user: User;
}

let baseURL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => {
  accessToken = t;
};

// Lets AuthContext react when a mid-session refresh fails
let onAuthFailure: (() => void) | null = null;
export const setAuthFailureHandler = (fn: (() => void) | null) => {
  onAuthFailure = fn;
};

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshPromise: Promise<Session> | null = null;
export function refreshSession(): Promise<Session> {
  refreshPromise ??= api
    .post<Session>("/auth/refresh")
    .then((res) => {
      setAccessToken(res.data.accessToken);
      return res.data;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

api.interceptors.response.use(undefined, async (error) => {
  const original = error.config;
  const isAuthRoute = original?.url?.startsWith("/auth/");

  if (
    error.response?.status === 401 &&
    original &&
    !original._retry &&
    !isAuthRoute
  ) {
    original._retry = true;
    try {
      await refreshSession();
      return api(original); // request interceptor attaches the new token
    } catch {
      setAccessToken(null);
      onAuthFailure?.();
    }
  }
  return Promise.reject(error);
});
