// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as branchLib from '@/shared/lib/branch';
import { ShareRouter } from '../share.router';

describe('Share Routers', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('ShareRouter uses PUBLIC_APP_URL and real branchId from GET /branches', async () => {
    vi.spyOn(branchLib, 'useBranches').mockReturnValue({
      isLoading: false,
      branches: [{ _id: 'branch-xyz', name: 'Main Salon', status: 'active' }],
      firstBranchId: 'branch-xyz',
    } as never);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ShareRouter />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Share Branch Queue')).toBeInTheDocument();
    expect(
      screen.getByDisplayValue('https://queueos.app/b/branch-xyz'),
    ).toBeInTheDocument();
  });
});
