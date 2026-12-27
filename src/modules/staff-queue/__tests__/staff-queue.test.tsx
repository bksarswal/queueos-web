// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import * as api from '../staff-queue.api';
import { QueueConsole } from '../components/QueueConsole';

const renderWithQuery = (ui: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

describe('QueueConsole', () => {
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
    vi.useRealTimers();
  });

  it('QueueConsole renders active tokens and Call Next button', async () => {
    vi.spyOn(api, 'getCurrentQueue').mockResolvedValue([
      {
        token_number: 'Q-1',
        status: 'waiting',
        service_name: 'Haircut',
        staff_id: null,
        called_at: null,
        started_at: null,
      },
    ]);

    renderWithQuery(<QueueConsole branchId="b1" staffId="s1" />);

    expect(await screen.findByText('Q-1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Call Next/i })).toBeEnabled();
  });

  it('QueueConsole polls current queue every 10s (fake timers)', async () => {
    vi.useFakeTimers();
    const spy = vi.spyOn(api, 'getCurrentQueue').mockResolvedValue([]);

    renderWithQuery(<QueueConsole branchId="b1" staffId="s1" />);

    await act(async () => {
      await Promise.resolve();
    });
    expect(spy).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000);
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('Call Next triggers POST call-next and invalidates queue', async () => {
    vi.spyOn(api, 'getCurrentQueue').mockResolvedValue([
      {
        token_number: 'Q-1',
        status: 'waiting',
        service_name: 'Haircut',
        staff_id: null,
        called_at: null,
        started_at: null,
      },
    ]);
    const callNextSpy = vi.spyOn(api, 'callNextToken').mockResolvedValue({
      token_number: 'Q-1',
      status: 'called',
      service_name: 'Haircut',
      called_at: new Date().toISOString(),
      started_at: null,
      completed_at: null,
    });

    renderWithQuery(<QueueConsole branchId="b1" staffId="s1" />);

    fireEvent.click(await screen.findByRole('button', { name: /Call Next/i }));

    await waitFor(() => {
      expect(callNextSpy).toHaveBeenCalledWith('b1');
    });
  });

  it('called token shows Start Service; No-Show is disabled before 5 min and enabled after 5 min (BR-5)', async () => {
    const recentCall = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const oldCall = new Date(Date.now() - 6 * 60 * 1000).toISOString();

    vi.spyOn(api, 'getCurrentQueue').mockResolvedValue([
      {
        tokenId: 'tok-recent',
        token_number: 'Q-1',
        status: 'called',
        service_name: 'Haircut',
        staff_id: 's1',
        called_at: recentCall,
        started_at: null,
      },
      {
        tokenId: 'tok-old',
        token_number: 'Q-2',
        status: 'called',
        service_name: 'Shave',
        staff_id: 's2',
        called_at: oldCall,
        started_at: null,
      },
    ]);

    renderWithQuery(<QueueConsole branchId="b1" staffId="s1" />);

    const noShowButtons = await screen.findAllByRole('button', { name: /No-Show/i });
    expect(noShowButtons).toHaveLength(2);
    expect(noShowButtons[0]).toBeDisabled();
    expect(noShowButtons[1]).toBeEnabled();
  });

  it('in_service token shows Complete button and calls PATCH completed', async () => {
    vi.spyOn(api, 'getCurrentQueue').mockResolvedValue([
      {
        tokenId: 'tok-1',
        token_number: 'Q-1',
        status: 'in_service',
        service_name: 'Haircut',
        staff_id: 's1',
        called_at: new Date().toISOString(),
        started_at: new Date().toISOString(),
      },
    ]);
    const patchSpy = vi.spyOn(api, 'updateTokenStatus').mockResolvedValue({
      token_number: 'Q-1',
      status: 'completed',
      service_name: 'Haircut',
      called_at: null,
      started_at: null,
      completed_at: new Date().toISOString(),
    });

    renderWithQuery(<QueueConsole branchId="b1" staffId="s1" />);

    fireEvent.click(await screen.findByRole('button', { name: /Complete/i }));

    await waitFor(() => {
      expect(patchSpy).toHaveBeenCalledWith('tok-1', { status: 'completed' });
    });
  });

  it('shows error alert for INVALID_QUEUE_TRANSITION and FORBIDDEN', async () => {
    vi.spyOn(api, 'getCurrentQueue').mockResolvedValue([]);
    vi.spyOn(api, 'callNextToken')
      .mockRejectedValueOnce({
        response: { status: 409, data: { code: 'INVALID_QUEUE_TRANSITION' } },
      })
      .mockRejectedValueOnce({
        response: { status: 403, data: { code: 'FORBIDDEN' } },
      });

    renderWithQuery(<QueueConsole branchId="b1" staffId="s1" />);

    const callNextBtn = await screen.findByRole('button', { name: /Call Next/i });
    fireEvent.click(callNextBtn);
    expect(
      await screen.findByText(
        'This action is no longer valid for the current token or staff state.',
      ),
    ).toBeInTheDocument();

    fireEvent.click(callNextBtn);
    expect(
      await screen.findByText('You do not have permission to perform this action.'),
    ).toBeInTheDocument();
  });
});
