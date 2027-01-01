'use client';

import { useState } from 'react';
import { Alert, Spin } from 'antd';
import type { AxiosError } from 'axios';
import { useBranches } from '@/shared/lib/branch';
import {
  useCreateStaff,
  useCreateStaffLogin,
  useStaffList,
} from './staff.hooks';
import type { StaffMember } from './staff.types';
import { StaffTable } from './components/StaffTable';
import { StaffForm } from './components/StaffForm';
import { CreateLoginModal } from './components/CreateLoginModal';

export const StaffRouter = () => {
  const branchesQuery = useBranches();
  const branchId = branchesQuery.firstBranchId ?? '';
  const staffQuery = useStaffList(branchId);
  const createStaff = useCreateStaff(branchId);
  const createLogin = useCreateStaffLogin(branchId);

  const [addOpen, setAddOpen] = useState(false);
  const [loginTarget, setLoginTarget] = useState<StaffMember | null>(null);

  if (branchesQuery.isLoading || (Boolean(branchId) && staffQuery.isLoading)) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Spin />
      </div>
    );
  }

  const branchErr = branchesQuery.error as AxiosError | null;
  const staffErr = staffQuery.error as AxiosError | null;
  if (branchErr?.response?.status === 403 || staffErr?.response?.status === 403) {
    return (
      <Alert
        type="error"
        title="You do not have permission to view staff for this branch."
        showIcon
      />
    );
  }

  if (branchesQuery.isError || staffQuery.isError) {
    return (
      <Alert
        type="error"
        title="Unable to load staff list. Please try again."
        showIcon
      />
    );
  }

  if (!branchId) {
    return (
      <Alert
        type="info"
        title="No active branch found. Create a branch first."
        showIcon
      />
    );
  }

  const items = staffQuery.data?.data?.items ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-gray-900">Staff Management</h1>

      <StaffTable
        items={items}
        loading={staffQuery.isFetching}
        currentUserRole="owner"
        currentUserId=""
        onAddClick={() => setAddOpen(true)}
        onCreateLoginClick={(staff) => setLoginTarget(staff)}
      />

      <StaffForm
        open={addOpen}
        loading={createStaff.isPending}
        onCancel={() => setAddOpen(false)}
        onSubmit={async (values) => {
          await createStaff.mutateAsync({ name: values.name, role: 'staff' });
          setAddOpen(false);
        }}
      />

      <CreateLoginModal
        open={Boolean(loginTarget)}
        staffName={loginTarget?.name ?? ''}
        loading={createLogin.isPending}
        onCancel={() => setLoginTarget(null)}
        onSubmit={async (values) => {
          return createLogin.mutateAsync({
            staffId: loginTarget!._id,
            input: values,
          });
        }}
      />
    </div>
  );
};
