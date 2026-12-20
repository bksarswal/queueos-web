// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import {
  AuthLayoutRouter,
  LoginRouter,
  SignupRouter,
  ChangePasswordRouter,
} from '../auth.router';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('Auth Routers', () => {
  beforeEach(() => {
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

  it('AuthLayoutRouter renders without crashing', () => {
    render(
      <AuthLayoutRouter>
        <div>child</div>
      </AuthLayoutRouter>,
    );
    expect(screen.getByText('QueueOS')).toBeInTheDocument();
  });

  it('LoginRouter renders without crashing', () => {
    render(<LoginRouter />);
    expect(screen.getByText('Sign in to your salon')).toBeInTheDocument();
  });

  it('SignupRouter renders without crashing', () => {
    render(<SignupRouter />);
    expect(screen.getByText('Set up your Hair Salon')).toBeInTheDocument();
  });

  it('ChangePasswordRouter renders without crashing', () => {
    render(<ChangePasswordRouter />);
    expect(screen.getByText('Change your password')).toBeInTheDocument();
  });
});
