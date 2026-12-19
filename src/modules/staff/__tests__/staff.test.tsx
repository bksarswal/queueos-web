// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { StaffTable } from '../components/StaffTable';
import type { StaffMember } from '../staff.types';

const mockStaff: StaffMember[] = [
  {
    _id: 's1',
    tenant_id: 't1',
    branch_id: 'b1',
    user_id: 'u-self',
    name: 'Asha',
    role: 'staff',
    status: 'available',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    _id: 's2',
    tenant_id: 't1',
    branch_id: 'b1',
    user_id: 'u-other',
    name: 'Vikram',
    role: 'staff',
    status: 'inactive',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

describe('StaffTable', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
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

  it('role staff sees no Create button and no edit controls on other rows', () => {
    render(
      <StaffTable
        items={mockStaff}
        currentUserRole="staff"
        currentUserId="u-self"
        onUpdateStatus={vi.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: /add staff/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Role for Asha')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Role for Vikram')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Status for Vikram')).not.toBeInTheDocument();
    expect(screen.getByText('inactive')).toBeInTheDocument();
  });

  it('role staff sees the status control only on their own row, with on_break and available only', () => {
    render(
      <StaffTable
        items={mockStaff}
        currentUserRole="staff"
        currentUserId="u-self"
        onUpdateStatus={vi.fn()}
      />,
    );

    const selfStatus = screen.getByLabelText('Status for Asha');
    expect(selfStatus).toBeInTheDocument();
    fireEvent.mouseDown(selfStatus);

    expect(screen.getByText('On Break')).toBeInTheDocument();
    expect(screen.queryByText('Inactive')).not.toBeInTheDocument();
    expect(screen.queryByText('Busy')).not.toBeInTheDocument();
  });

  it('role owner sees all controls and inactive staff', () => {
    render(
      <StaffTable
        items={mockStaff}
        currentUserRole="owner"
        currentUserId="u-owner"
        onUpdateStatus={vi.fn()}
        onUpdateRole={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /add staff/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Role for Asha')).toBeInTheDocument();
    expect(screen.getByLabelText('Status for Vikram')).toBeInTheDocument();
    expect(screen.getByText('Vikram')).toBeInTheDocument();
  });

  it('role staff with undefined currentUserId and undefined record user_id sees no status control', () => {
    const unlinkedStaff: StaffMember[] = [
      {
        _id: 's3',
        tenant_id: 't1',
        branch_id: 'b1',
        name: 'NoAccount',
        role: 'staff',
        status: 'available',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ];

    render(
      <StaffTable
        items={unlinkedStaff}
        currentUserRole="staff"
        currentUserId={undefined}
        onUpdateStatus={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText('Status for NoAccount')).not.toBeInTheDocument();
    expect(screen.getByText('available')).toBeInTheDocument();
  });

  it('role staff with set currentUserId and undefined record user_id sees no status control', () => {
    const unlinkedStaff: StaffMember[] = [
      {
        _id: 's3',
        tenant_id: 't1',
        branch_id: 'b1',
        name: 'NoAccount',
        role: 'staff',
        status: 'available',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ];

    render(
      <StaffTable
        items={unlinkedStaff}
        currentUserRole="staff"
        currentUserId="u-self"
        onUpdateStatus={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText('Status for NoAccount')).not.toBeInTheDocument();
    expect(screen.getByText('available')).toBeInTheDocument();
  });
});
