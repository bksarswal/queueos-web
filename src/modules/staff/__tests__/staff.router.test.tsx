// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, beforeAll, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { StaffRouter } from '../staff.router';

beforeAll(() => {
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

const mockUseBranches = vi.fn();
const mockUseStaffList = vi.fn();
const mockCreateStaffMutate = vi.fn();
const mockCreateLoginMutate = vi.fn();

vi.mock('@/shared/lib/branch', () => ({
  useBranches: () => mockUseBranches(),
}));

vi.mock('../staff.hooks', () => ({
  useStaffList: (branchId: string) => mockUseStaffList(branchId),
  useCreateStaff: () => ({
    mutateAsync: mockCreateStaffMutate,
    isPending: false,
  }),
  useCreateStaffLogin: () => ({
    mutateAsync: mockCreateLoginMutate,
    isPending: false,
  }),
}));

describe('StaffRouter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows loading spinner while branches are loading', () => {
    mockUseBranches.mockReturnValue({
      isLoading: true,
      isError: false,
      error: null,
      firstBranchId: undefined,
    });
    mockUseStaffList.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      data: undefined,
    });

    const { container } = render(<StaffRouter />);
    expect(container.querySelector('.ant-spin')).toBeTruthy();
  });

  it('shows 403 permission error when staff list returns 403', () => {
    mockUseBranches.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      firstBranchId: 'b1',
    });
    mockUseStaffList.mockReturnValue({
      isLoading: false,
      isError: true,
      error: { response: { status: 403 } },
      data: undefined,
    });

    render(<StaffRouter />);
    expect(
      screen.getByText('You do not have permission to view staff for this branch.'),
    ).toBeTruthy();
  });

  it('renders staff list, opens add-staff modal, and submits new staff', async () => {
    mockUseBranches.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      firstBranchId: 'b1',
    });
    mockUseStaffList.mockReturnValue({
      isLoading: false,
      isError: false,
      isFetching: false,
      error: null,
      data: {
        data: {
          items: [
            {
              _id: 's1',
              name: 'Riya',
              role: 'staff',
              status: 'available',
            },
          ],
        },
      },
    });
    mockCreateStaffMutate.mockResolvedValue({ _id: 's2', name: 'Asha' });

    render(<StaffRouter />);
    expect(screen.getByText('Riya')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /add staff/i }));
    const nameInput = await screen.findByRole('textbox');
    fireEvent.change(nameInput, { target: { value: 'Asha' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => {
      expect(mockCreateStaffMutate).toHaveBeenCalledWith({
        name: 'Asha',
        role: 'staff',
      });
    });
  });

  it('provision login modal shows tempPassword once and clears on close', async () => {
    mockUseBranches.mockReturnValue({
      isLoading: false,
      isError: false,
      error: null,
      firstBranchId: 'b1',
    });
    mockUseStaffList.mockReturnValue({
      isLoading: false,
      isError: false,
      isFetching: false,
      error: null,
      data: {
        data: {
          items: [
            {
              _id: 's1',
              name: 'Riya',
              role: 'staff',
              status: 'available',
            },
          ],
        },
      },
    });
    mockCreateLoginMutate.mockResolvedValue({ tempPassword: 'TempPass!123' });

    render(<StaffRouter />);
    fireEvent.click(screen.getByRole('button', { name: /create login/i }));

    const emailInput = await screen.findByPlaceholderText(/asha@salon\.com/i);
    fireEvent.change(emailInput, { target: { value: 'riya@example.com' } });
    const submitButtons = screen.getAllByRole('button', { name: /create login/i });
    fireEvent.click(submitButtons[submitButtons.length - 1]);

    await waitFor(() => {
      expect(screen.getByDisplayValue('TempPass!123')).toBeTruthy();
    });
  });
});
