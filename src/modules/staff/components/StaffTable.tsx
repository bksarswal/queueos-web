'use client';

import { Button, Select, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { StaffMember, StaffRole, StaffStatus } from '../staff.types';

interface StaffTableProps {
  items: StaffMember[];
  loading?: boolean;
  currentUserRole: StaffRole;
  currentUserId?: string;
  onAddClick?: () => void;
  onUpdateStatus?: (staffId: string, status: StaffStatus) => void;
  onUpdateRole?: (staffId: string, role: StaffRole) => void;
  onCreateLoginClick?: (staff: StaffMember) => void;
}

const OWNER_STATUS_OPTIONS: { label: string; value: StaffStatus }[] = [
  { label: 'Available', value: 'available' },
  { label: 'Busy', value: 'busy' },
  { label: 'On Break', value: 'on_break' },
  { label: 'Inactive', value: 'inactive' },
];

const SELF_BREAK_OPTIONS: { label: string; value: StaffStatus }[] = [
  { label: 'Available', value: 'available' },
  { label: 'On Break', value: 'on_break' },
];

export const StaffTable = ({
  items,
  loading = false,
  currentUserRole,
  currentUserId,
  onAddClick,
  onUpdateStatus,
  onUpdateRole,
  onCreateLoginClick,
}: StaffTableProps) => {
  const isOwner = currentUserRole === 'owner';

  const columns: ColumnsType<StaffMember> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: StaffRole, record) => {
        if (!isOwner) {
          return <span className="capitalize">{role}</span>;
        }
        return (
          <Select
            aria-label={`Role for ${record.name}`}
            value={role}
            size="small"
            onChange={(nextRole: StaffRole) => onUpdateRole?.(record._id, nextRole)}
            options={[
              { label: 'Staff', value: 'staff' },
              { label: 'Owner', value: 'owner' },
            ]}
          />
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: StaffStatus, record) => {
        const isSelf = Boolean(currentUserId) && record.user_id === currentUserId;
        if (isOwner) {
          return (
            <Select
              aria-label={`Status for ${record.name}`}
              value={status}
              size="small"
              onChange={(nextStatus: StaffStatus) =>
                onUpdateStatus?.(record._id, nextStatus)
              }
              options={OWNER_STATUS_OPTIONS}
            />
          );
        }
        if (isSelf) {
          return (
            <Select
              aria-label={`Status for ${record.name}`}
              value={status}
              size="small"
              onChange={(nextStatus: StaffStatus) =>
                onUpdateStatus?.(record._id, nextStatus)
              }
              options={SELF_BREAK_OPTIONS}
            />
          );
        }
        return <Tag>{status}</Tag>;
      },
    },
    ...(isOwner
      ? [
          {
            title: 'Login',
            key: 'login',
            render: (_: unknown, record: StaffMember) =>
              record.user_id ? (
                <Tag color="green">Active</Tag>
              ) : (
                <Button
                  size="small"
                  onClick={() => onCreateLoginClick?.(record)}
                >
                  Create login
                </Button>
              ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      {isOwner && (
        <div className="flex justify-end">
          <Button type="primary" onClick={onAddClick}>
            Add Staff
          </Button>
        </div>
      )}
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={items}
        loading={loading}
        pagination={false}
      />
    </div>
  );
};
