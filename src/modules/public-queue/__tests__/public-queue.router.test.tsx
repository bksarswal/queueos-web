// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, type ReactNode } from 'react';
import * as api from '../public-queue.api';
import { PublicBranchRouter, PublicTokenRouter } from '../public-queue.router';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const renderWithQuery = (ui: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<div>Loading...</div>}>{ui}</Suspense>
    </QueryClientProvider>,
  );
};

describe('public-queue routers', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();
    Object.defineProperty(window, 'ResizeObserver', {
      writable: true,
      value: class ResizeObserver {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    });
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('PublicBranchRouter renders without crashing (smoke)', async () => {
    vi.spyOn(api, 'getLiveQueue').mockResolvedValue({
      queue_status: 'open',
      estimated_wait_mins: 10,
      customers_ahead: 1,
      fastest_available_staff: { id: 's1', name: 'Ramesh' },
      recommended_arrival_time: null,
      services: [{ _id: 'svc-1', name: 'Haircut', duration_mins: 20, price: 200 }],
    });

    await act(async () => {
      renderWithQuery(
        <PublicBranchRouter params={Promise.resolve({ branchId: 'branch-1' })} />,
      );
    });

    expect(
      await screen.findByRole('heading', { name: 'Join Queue' }),
    ).toBeInTheDocument();
  });

  it('branch 404 shows the unavailable message', async () => {
    vi.spyOn(api, 'getLiveQueue').mockRejectedValue({
      response: { status: 404 },
    });

    await act(async () => {
      renderWithQuery(
        <PublicBranchRouter params={Promise.resolve({ branchId: 'branch-404' })} />,
      );
    });

    expect(
      await screen.findByText('This salon is not available right now'),
    ).toBeInTheDocument();
  });

  it('PublicTokenRouter with no stored phone shows the phone/join_code form', async () => {
    await act(async () => {
      renderWithQuery(
        <PublicTokenRouter
          params={Promise.resolve({ branchId: 'branch-1', tokenId: 'tok-1' })}
        />,
      );
    });

    expect(await screen.findByText('Verify Your Token')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('10-digit mobile number')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('6-character join code')).toBeInTheDocument();
  });
});
