// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import * as api from '../public-queue.api';
import { JoinForm } from '../components/JoinForm';
import { TokenStatusCard } from '../components/TokenStatusCard';
import { CancelButton } from '../components/CancelButton';
import { saveTokenProof, getTokenProof } from '../public-queue.storage';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const renderWithQuery = (ui: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

describe('public-queue components', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockPush.mockReset();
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
    vi.useRealTimers();
  });

  it('JoinForm submits and navigates to the token page on success (mock 201)', async () => {
    vi.spyOn(api, 'joinQueue').mockResolvedValue({
      tokenId: 'tok-abc',
      join_code: 'XYZ123',
      token_number: 'Q-1',
      status: 'waiting',
      estimated_wait_mins: 10,
      recommended_arrival_time: null,
      service_name: 'Haircut',
    });

    renderWithQuery(
      <JoinForm
        branchId="branch-1"
        services={[{ _id: 'svc-1', name: 'Haircut', duration_mins: 20, price: 200 }]}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('Your name'), {
      target: { value: 'Rakesh' },
    });
    fireEvent.change(screen.getByPlaceholderText('10-digit mobile number'), {
      target: { value: '9876543210' },
    });
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(await screen.findByText(/Haircut/));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Join Queue/i }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/b/branch-1/token/tok-abc');
    });
  });

  it('JoinForm shows 409 QUEUE_TOKEN_ALREADY_ACTIVE message', async () => {
    vi.spyOn(api, 'joinQueue').mockRejectedValue({
      response: { status: 409, data: { code: 'QUEUE_TOKEN_ALREADY_ACTIVE' } },
    });

    renderWithQuery(
      <JoinForm
        branchId="branch-1"
        services={[{ _id: 'svc-1', name: 'Haircut', duration_mins: 20, price: 200 }]}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('Your name'), {
      target: { value: 'Rakesh' },
    });
    fireEvent.change(screen.getByPlaceholderText('10-digit mobile number'), {
      target: { value: '9876543210' },
    });
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(await screen.findByText(/Haircut/));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Join Queue/i }));

    expect(
      await screen.findByText(/already have an active token/i),
    ).toBeInTheDocument();
  });

  it('JoinForm shows 429 RATE_LIMIT_EXCEEDED message', async () => {
    vi.spyOn(api, 'joinQueue').mockRejectedValue({
      response: { status: 429, data: { code: 'RATE_LIMIT_EXCEEDED' } },
    });

    renderWithQuery(
      <JoinForm
        branchId="branch-1"
        services={[{ _id: 'svc-1', name: 'Haircut', duration_mins: 20, price: 200 }]}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('Your name'), {
      target: { value: 'Rakesh' },
    });
    fireEvent.change(screen.getByPlaceholderText('10-digit mobile number'), {
      target: { value: '9876543210' },
    });
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(await screen.findByText(/Haircut/));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Join Queue/i }));

    expect(
      await screen.findByText('Too many attempts, try again in a few minutes'),
    ).toBeInTheDocument();
  });

  it('TokenStatusCard renders the wait and status from the response', async () => {
    vi.spyOn(api, 'getTokenStatus').mockResolvedValue({
      token_number: 'Q-4',
      status: 'waiting',
      service_name: 'Haircut',
      estimated_wait_mins: 15,
      customers_ahead: 2,
    });

    renderWithQuery(
      <TokenStatusCard tokenId="tok-1" proof={{ phone: '9876543210' }} />,
    );

    expect(await screen.findByText('Token Q-4')).toBeInTheDocument();
    expect(screen.getByText('waiting')).toBeInTheDocument();
    expect(screen.getByText('Estimated wait: 15 mins')).toBeInTheDocument();
  });

  it('TokenStatusCard polls every 5s (fake timers, assert 2 calls after 10s)', async () => {
    vi.useFakeTimers();
    const statusSpy = vi.spyOn(api, 'getTokenStatus').mockResolvedValue({
      token_number: 'Q-4',
      status: 'waiting',
      service_name: 'Haircut',
      estimated_wait_mins: 15,
      customers_ahead: 2,
    });

    renderWithQuery(
      <TokenStatusCard tokenId="tok-1" proof={{ phone: '9876543210' }} />,
    );

    await act(async () => {
      await Promise.resolve();
    });
    expect(statusSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(statusSpy).toHaveBeenCalledTimes(2);
  });

  it('CancelButton is shown only when status is waiting, hidden otherwise', () => {
    const { rerender } = render(
      <CancelButton status="waiting" onCancel={() => {}} />,
    );
    expect(screen.getByRole('button', { name: /Cancel Token/i })).toBeInTheDocument();

    rerender(<CancelButton status="called" onCancel={() => {}} />);
    expect(screen.queryByRole('button', { name: /Cancel Token/i })).toBeNull();
  });

  it('404 clears stored proof and shows the form', async () => {
    saveTokenProof({ tokenId: 'tok-1', phone: '9876543210' });
    const onProofInvalid = vi.fn();
    vi.spyOn(api, 'getTokenStatus').mockRejectedValue({
      response: { status: 404, data: { code: 'NOT_FOUND' } },
    });

    renderWithQuery(
      <TokenStatusCard
        tokenId="tok-1"
        proof={{ phone: '9876543210' }}
        onProofInvalid={onProofInvalid}
      />,
    );

    expect(
      await screen.findByText('Token or phone does not match'),
    ).toBeInTheDocument();
    expect(getTokenProof('tok-1')).toBeNull();
    expect(onProofInvalid).toHaveBeenCalledTimes(1);
  });
});
