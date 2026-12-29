// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import * as api from '../dashboard.api';
import { DashboardHome } from '../components/DashboardHome';
import { DashboardHomeRouter } from '../dashboard.router';

const renderWithQuery = (ui: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

describe('S3-02 DashboardHome', () => {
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

  it('renders the three stat cards from mocked data', async () => {
    vi.spyOn(api, 'getBranches').mockResolvedValue([
      { _id: 'b1', name: 'Main Salon', status: 'active' },
    ]);
    vi.spyOn(api, 'getTodayStats').mockResolvedValue({
      served_count: 12,
      no_show_count: 2,
      avg_wait_mins: 14.5,
      staff_summary: { available: 2, busy: 1, on_break: 0, inactive: 1 },
    });

    renderWithQuery(<DashboardHome />);

    expect(await screen.findByText('Main Salon')).toBeInTheDocument();
    expect(screen.getByText('Served today')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('No-shows today')).toBeInTheDocument();
    expect(screen.getByText('14.5 mins')).toBeInTheDocument();
  });

  it('shows "—" for null avg_wait_mins', async () => {
    vi.spyOn(api, 'getBranches').mockResolvedValue([
      { _id: 'b1', name: 'Main Salon', status: 'active' },
    ]);
    vi.spyOn(api, 'getTodayStats').mockResolvedValue({
      served_count: 0,
      no_show_count: 0,
      avg_wait_mins: null,
      staff_summary: { available: 1, busy: 0, on_break: 0, inactive: 0 },
    });

    renderWithQuery(<DashboardHome />);

    expect(await screen.findByText('—')).toBeInTheDocument();
  });

  it('shows staff status overview counts', async () => {
    vi.spyOn(api, 'getBranches').mockResolvedValue([
      { _id: 'b1', name: 'Main Salon', status: 'active' },
    ]);
    vi.spyOn(api, 'getTodayStats').mockResolvedValue({
      served_count: 5,
      no_show_count: 1,
      avg_wait_mins: 10,
      staff_summary: { available: 3, busy: 4, on_break: 2, inactive: 1 },
    });

    renderWithQuery(<DashboardHome />);

    expect(await screen.findByText('Staff Status Overview')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('shows empty state when branch list is [] and does not call the stats API', async () => {
    vi.spyOn(api, 'getBranches').mockResolvedValue([]);
    const statsSpy = vi.spyOn(api, 'getTodayStats');

    renderWithQuery(<DashboardHome />);

    expect(
      await screen.findByText(
        "No active branch. Add a branch to see today's stats.",
      ),
    ).toBeInTheDocument();
    expect(statsSpy).not.toHaveBeenCalled();
  });

  it('uses the first branch id for the stats URL', async () => {
    vi.spyOn(api, 'getBranches').mockResolvedValue([
      { _id: 'branch-first-id', name: 'First Branch', status: 'active' },
      { _id: 'branch-second-id', name: 'Second Branch', status: 'active' },
    ]);
    const statsSpy = vi.spyOn(api, 'getTodayStats').mockResolvedValue({
      served_count: 1,
      no_show_count: 0,
      avg_wait_mins: 5,
      staff_summary: { available: 1, busy: 0, on_break: 0, inactive: 0 },
    });

    renderWithQuery(<DashboardHome />);

    await screen.findByText('First Branch');
    expect(statsSpy).toHaveBeenCalledWith('branch-first-id');
  });

  it('shows error state for 404', async () => {
    vi.spyOn(api, 'getBranches').mockResolvedValue([
      { _id: 'b1', name: 'Main Salon', status: 'active' },
    ]);
    vi.spyOn(api, 'getTodayStats').mockRejectedValue({
      response: { status: 404 },
    });

    renderWithQuery(<DashboardHome />);

    expect(await screen.findByText('Branch not found')).toBeInTheDocument();
  });

  it('DashboardHomeRouter renders without crashing (smoke)', async () => {
    vi.spyOn(api, 'getBranches').mockResolvedValue([]);
    renderWithQuery(<DashboardHomeRouter />);

    expect(
      await screen.findByText(
        "No active branch. Add a branch to see today's stats.",
      ),
    ).toBeInTheDocument();
  });
});
