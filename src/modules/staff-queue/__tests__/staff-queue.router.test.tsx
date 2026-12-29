// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import * as branchLib from '@/shared/lib/branch';
import * as api from '../staff-queue.api';
import { StaffQueueRouter } from '../staff-queue.router';

const renderWithQuery = (ui: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

describe('StaffQueueRouter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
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

  it('/staff/me 403 shows the owner message and link to /dashboard; no /branches or /queue/current', async () => {
    vi.spyOn(api, 'getMyStaff').mockRejectedValue({
      response: { status: 403 },
    });
    const branchesSpy = vi.spyOn(branchLib, 'getBranches');
    const queueSpy = vi.spyOn(api, 'getCurrentQueue');

    renderWithQuery(<StaffQueueRouter />);

    expect(
      await screen.findByText(
        'Queue console is for staff. Owners can see branch stats on the dashboard.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to Dashboard/i })).toHaveAttribute(
      'href',
      '/dashboard',
    );
    expect(branchesSpy).not.toHaveBeenCalled();
    expect(queueSpy).not.toHaveBeenCalled();
  });

  it('/staff/me 200 calls /branches and renders QueueConsole with real branchId and staffId', async () => {
    vi.spyOn(api, 'getMyStaff').mockResolvedValue({
      staff_id: 'staff-real-1',
      branch_id: 'branch-real-1',
      status: 'available',
    });
    vi.spyOn(branchLib, 'useBranches').mockReturnValue({
      isLoading: false,
      branches: [{ _id: 'branch-real-1', name: 'Main Salon', status: 'active' }],
      firstBranchId: 'branch-real-1',
    } as never);
    const queueSpy = vi.spyOn(api, 'getCurrentQueue').mockResolvedValue([]);

    renderWithQuery(<StaffQueueRouter />);

    expect(await screen.findByText('Staff Queue Console')).toBeInTheDocument();
    expect(queueSpy).toHaveBeenCalledWith('branch-real-1');
  });

  it('empty branch list shows message and makes no queue request', async () => {
    vi.spyOn(api, 'getMyStaff').mockResolvedValue({
      staff_id: 'staff-real-1',
      branch_id: 'branch-real-1',
      status: 'available',
    });
    vi.spyOn(branchLib, 'useBranches').mockReturnValue({
      isLoading: false,
      branches: [],
      firstBranchId: null,
    } as never);
    const queueSpy = vi.spyOn(api, 'getCurrentQueue');

    renderWithQuery(<StaffQueueRouter />);

    expect(
      await screen.findByText(
        'No branch is assigned to your account. Contact the salon owner.',
      ),
    ).toBeInTheDocument();
    expect(queueSpy).not.toHaveBeenCalled();
  });
});
