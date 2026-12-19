// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { LoginForm } from '../components/LoginForm';
import { SignupForm } from '../components/SignupForm';
import { ChangePasswordForm } from '../components/ChangePasswordForm';
import { changePassword, login } from '../auth.api';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock('../auth.api', () => ({
  login: vi.fn(),
  signup: vi.fn(),
  changePassword: vi.fn(),
}));

describe('Auth Forms', () => {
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

  it('LoginForm shows validation errors for empty fields', async () => {
    render(<LoginForm />);

    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/invalid input/i).length).toBeGreaterThan(0);
    });
  });

  it('SignupForm validates email format and password min length', async () => {
    render(<SignupForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'short' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create salon account/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
      expect(screen.getByText(/too small|>=8/i)).toBeInTheDocument();
    });
  });

  it('ChangePasswordForm validates newPassword min length 8', async () => {
    render(<ChangePasswordForm />);

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'OldPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/new password/i), {
      target: { value: 'short' },
    });
    fireEvent.click(screen.getByRole('button', { name: /change password/i }));

    await waitFor(() => {
      expect(screen.getByText(/too small|>=8/i)).toBeInTheDocument();
    });
  });

  it('ChangePasswordForm shows error when currentPassword is wrong', async () => {
    vi.mocked(changePassword).mockRejectedValueOnce(
      new Error('Current password is incorrect'),
    );
    render(<ChangePasswordForm />);

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'WrongPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/new password/i), {
      target: { value: 'NewPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /change password/i }));

    await waitFor(() => {
      expect(
        screen.getByText('Current password is incorrect'),
      ).toBeInTheDocument();
    });
  });

  it('LoginForm redirects to /change-password when must_change_password is true', async () => {
    pushMock.mockReset();
    vi.mocked(login).mockResolvedValueOnce({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: 'u1',
          name: 'Asha',
          email: 'asha@salon.com',
          role: 'staff',
          tenant_id: 't1',
          must_change_password: true,
        },
      },
    });

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'asha@salon.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'TempPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/change-password');
    });
  });
});
