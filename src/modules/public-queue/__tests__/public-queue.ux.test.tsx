// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import * as api from '../public-queue.api';
import { TokenStatusCard } from '../components/TokenStatusCard';
import { JoinForm } from '../components/JoinForm';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const renderWithQuery = (ui: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

describe('PR A Customer UX', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'ResizeObserver', {
      writable: true,
      value: class {
        observe() {}
        unobserve() {}
        disconnect() {}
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

  it.each([
    ['waiting', 0],
    ['called', 1],
    ['in_service', 2],
    ['completed', 3],
  ] as const)(
    'Steps highlights the current step for status %s',
    async (status, expectedIndex) => {
      vi.spyOn(api, 'getTokenStatus').mockResolvedValue({
        token_number: 'Q-10',
        status,
        service_name: 'Haircut',
        estimated_wait_mins: 5,
        customers_ahead: 1,
      });

      const { container } = renderWithQuery(
        <TokenStatusCard tokenId="tok-1" proof={{ phone: '9876543210' }} />,
      );

      await screen.findByText('Token Q-10');
      const steps = container.querySelectorAll('.ant-steps-item');
      expect(steps).toHaveLength(4);
      expect(steps[expectedIndex]).toHaveClass('ant-steps-item-process');
    },
  );

  it('called state renders the motion-safe:animate-pulse alert', async () => {
    vi.spyOn(api, 'getTokenStatus').mockResolvedValue({
      token_number: 'Q-11',
      status: 'called',
      service_name: 'Haircut',
      estimated_wait_mins: 0,
      customers_ahead: 0,
    });

    const { container } = renderWithQuery(
      <TokenStatusCard tokenId="tok-2" proof={{ phone: '9876543210' }} />,
    );

    await screen.findByText("It's your turn! Please head to the counter now.");
    const pulsing = container.querySelector('.motion-safe\\:animate-pulse');
    expect(pulsing).toBeInTheDocument();
  });

  it('JoinForm shows validation error on blur and disables submit when invalid', async () => {
    renderWithQuery(
      <JoinForm
        branchId="b1"
        services={[
          { _id: 's1', name: 'Haircut', duration_mins: 30, price: 300 },
        ]}
      />,
    );

    const submitBtn = screen.getByRole('button', { name: /join queue/i });
    expect(submitBtn).toBeDisabled();

    const phoneInput = screen.getByPlaceholderText('10-digit mobile number');
    fireEvent.change(phoneInput, { target: { value: '123' } });
    fireEvent.blur(phoneInput);

    await waitFor(() => {
      expect(
        screen.getByText('Enter a valid 10-digit Indian mobile number'),
      ).toBeInTheDocument();
    });
    expect(submitBtn).toBeDisabled();
  });

  it('shows Connection lost, retrying when status query errors with 500', async () => {
    vi.spyOn(api, 'getTokenStatus').mockRejectedValue({
      response: { status: 500, data: { code: 'INTERNAL_SERVER_ERROR' } },
    });

    renderWithQuery(
      <TokenStatusCard tokenId="tok-500" proof={{ phone: '9876543210' }} />,
    );

    expect(
      await screen.findByText('Connection lost, retrying'),
    ).toBeInTheDocument();
  });
});
