// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { AxiosAdapter } from 'axios';
import { apiClient } from './axios';

describe('Axios 401 refresh interceptor', () => {
  const originalAdapter = apiClient.defaults.adapter;
  const assignMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('location', { assign: assignMock });
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    vi.unstubAllGlobals();
    assignMock.mockReset();
  });

  it('calls /auth/refresh once on 401, retries the original request, and redirects to /login when refresh fails', async () => {
    let callCount = 0;
    const adapter: AxiosAdapter = vi.fn(async (config) => {
      callCount += 1;
      if (config.url === '/protected' && callCount === 1) {
        throw {
          response: { status: 401, data: { message: 'Unauthorized', code: 'UNAUTHORIZED' } },
          config,
          isAxiosError: true,
        };
      }
      if (config.url === '/auth/refresh') {
        return { data: { success: true }, status: 200, statusText: 'OK', headers: {}, config };
      }
      return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
    });

    apiClient.defaults.adapter = adapter;
    const res = await apiClient.get('/protected');

    expect(res.data).toEqual({ ok: true });
    expect(adapter).toHaveBeenCalledTimes(3);

    const failingAdapter: AxiosAdapter = vi.fn(async (config) => {
      throw {
        response: { status: 401, data: { message: 'Unauthorized', code: 'UNAUTHORIZED' } },
        config,
        isAxiosError: true,
      };
    });
    apiClient.defaults.adapter = failingAdapter;

    await expect(apiClient.get('/protected')).rejects.toBeDefined();
    expect(assignMock).toHaveBeenCalledWith('/login');
  });

  it('does not retry or loop when POST /auth/refresh itself returns 401', async () => {
    const adapter: AxiosAdapter = vi.fn(async (config) => {
      throw {
        response: { status: 401, data: { message: 'Unauthorized', code: 'UNAUTHORIZED' } },
        config,
        isAxiosError: true,
      };
    });

    apiClient.defaults.adapter = adapter;

    await expect(apiClient.post('/auth/refresh')).rejects.toBeDefined();
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(assignMock).toHaveBeenCalledWith('/login');
  });
});
