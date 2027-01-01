// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import * as api from '../public-queue.api';
import { saveTokenProof } from '../public-queue.storage';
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

describe('S3-04 PrivacyFooter', () => {
  const originalEnv = process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE;

  afterEach(() => {
    cleanup();
    if (originalEnv === undefined) {
      delete process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE;
    }
    else
    {
      process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE = originalEnv;
    }
  });

  it('footer shows WhatsApp and tel links with country code when env is a valid 10-digit number', async () => {
    process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE = '9876543210';
    vi.spyOn(api, 'getLiveQueue').mockResolvedValue({
      queue_status: 'open',
      estimated_wait_mins: 10,
      customers_ahead: 1,
      fastest_available_staff: null,
      recommended_arrival_time: null,
      services: [],
    });

    await act(async () => {
      renderWithQuery(
        <PublicBranchRouter params={Promise.resolve({ branchId: 'b1' })} />,
      );
    });

    const waLink = await screen.findByRole('link', { name: 'WhatsApp' });
    const telLink = screen.getByRole('link', { name: '9876543210' });
    expect(waLink).toHaveAttribute('href', 'https://wa.me/919876543210');
    expect(telLink).toHaveAttribute('href', 'tel:+919876543210');
  });

  it('footer shows fallback text and no links when env is empty', async () => {
    process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE = '';
    vi.spyOn(api, 'getLiveQueue').mockResolvedValue({
      queue_status: 'open',
      estimated_wait_mins: 10,
      customers_ahead: 1,
      fastest_available_staff: null,
      recommended_arrival_time: null,
      services: [],
    });

    await act(async () => {
      renderWithQuery(
        <PublicBranchRouter params={Promise.resolve({ branchId: 'b1' })} />,
      );
    });

    expect(
      await screen.findByText(
        'Data deletion requests: contact the salon at the branch.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('footer shows fallback and no links when env is not 10 digits', async () => {
    process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE = '12345';
    vi.spyOn(api, 'getLiveQueue').mockResolvedValue({
      queue_status: 'open',
      estimated_wait_mins: 10,
      customers_ahead: 1,
      fastest_available_staff: null,
      recommended_arrival_time: null,
      services: [],
    });

    await act(async () => {
      renderWithQuery(
        <PublicBranchRouter params={Promise.resolve({ branchId: 'b1' })} />,
      );
    });

    expect(
      await screen.findByText(
        'Data deletion requests: contact the salon at the branch.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('footer does not render on the token page', async () => {
    process.env.NEXT_PUBLIC_SALON_CONTACT_PHONE = '9876543210';

    await act(async () => {
      renderWithQuery(
        <PublicTokenRouter
          params={Promise.resolve({ branchId: 'b1', tokenId: 'tok-1' })}
        />,
      );
    });

    await screen.findByText('Verify Your Token');
    expect(screen.queryByText(/Data deletion request/i)).toBeNull();
  });

  it('PublicTokenRouter avoids hydration mismatch when sessionStorage has proof', async () => {
    saveTokenProof({ tokenId: 'tok-hyd', phone: '9876543210' });
    vi.spyOn(api, 'getTokenStatus').mockResolvedValue({
      token_number: 'Q-7',
      status: 'waiting',
      service_name: 'Haircut',
      estimated_wait_mins: 5,
      customers_ahead: 1,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const resolvedParams = Promise.resolve({
      branchId: 'b1',
      tokenId: 'tok-hyd',
    });
    await resolvedParams;
    void Object.assign(resolvedParams, {
      status: 'fulfilled',
      value: { branchId: 'b1', tokenId: 'tok-hyd' },
    });

    const serverHtml = renderToString(
      <QueryClientProvider client={queryClient}>
        <PublicTokenRouter params={resolvedParams} />
      </QueryClientProvider>,
    );
    expect(serverHtml).toContain('Verify Your Token');

    const container = document.createElement('div');
    container.innerHTML = serverHtml;
    document.body.appendChild(container);

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    let root: ReturnType<typeof hydrateRoot> | null = null;
    await act(async () => {
      root = hydrateRoot(
        container,
        <QueryClientProvider client={queryClient}>
          <PublicTokenRouter params={resolvedParams} />
        </QueryClientProvider>,
      );
    });

    const hydrationCalls = consoleErrorSpy.mock.calls.filter((args) =>
      args.some((a) => typeof a === 'string' && /hydrat/i.test(a)),
    );
    expect(hydrationCalls).toHaveLength(0);
    await vi.waitFor(() => {
      expect(container.textContent).toContain('Q-7');
    });

    await act(() => {
      root?.unmount();
    });
    container.remove();
  });

  it('PublicTokenRouter RTL render shows token card when proof is in sessionStorage', async () => {
    saveTokenProof({ tokenId: 'tok-rtl', phone: '9876543210' });
    vi.spyOn(api, 'getTokenStatus').mockResolvedValue({
      token_number: 'Q-8',
      status: 'waiting',
      service_name: 'Haircut',
      estimated_wait_mins: 5,
      customers_ahead: 1,
    });

    await act(async () => {
      renderWithQuery(
        <PublicTokenRouter
          params={Promise.resolve({ branchId: 'b1', tokenId: 'tok-rtl' })}
        />,
      );
    });

    expect(await screen.findByText('Token Q-8')).toBeInTheDocument();
  });
});
