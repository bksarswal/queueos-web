import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

export interface ApiErrorShape {
  success: false;
  message: string;
  code: string;
  errors?: unknown;
}

export class ApiError extends Error implements ApiErrorShape {
  public readonly success = false as const;
  public readonly code: string;
  public readonly statusCode?: number;
  public readonly errors?: unknown;

  constructor(
    message: string,
    code = 'INTERNAL_ERROR',
    statusCode?: number,
    errors?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const apiClient = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const redirectToPath = (path: string): void => {
  if (typeof window !== 'undefined') {
    // Non-React Axios interceptor cannot use useRouter() or Next.js redirect().
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(path);
  }
};

let refreshPromise: Promise<void> | null = null;

const refreshSession = async (): Promise<void> => {
  if (!refreshPromise) {
    refreshPromise = apiClient
      .post('/auth/refresh')
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorShape>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url ?? '';
    const data = error.response?.data;

    if (
      status === 403 &&
      data &&
      typeof data === 'object' &&
      data.code === 'PASSWORD_CHANGE_REQUIRED'
    ) {
      redirectToPath('/change-password');
      return Promise.reject(error);
    }

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !requestUrl.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;
      try {
        await refreshSession();
        return apiClient(originalRequest);
      } catch {
        redirectToPath('/login');
        return Promise.reject(error);
      }
    }

    if (status === 401 && requestUrl.includes('/auth/refresh')) {
      redirectToPath('/login');
      return Promise.reject(error);
    }

    if (data && typeof data === 'object' && 'message' in data) {
      return Promise.reject(
        new ApiError(data.message, data.code, status, data.errors),
      );
    }

    return Promise.reject(
      new ApiError(error.message || 'Network error', 'NETWORK_ERROR', status),
    );
  },
);
