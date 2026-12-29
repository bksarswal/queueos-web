'use client';

import Link from 'next/link';
import { Alert, Spin } from 'antd';
import type { AxiosError } from 'axios';
import { useBranches } from '@/shared/lib/branch';
import { useMyStaff } from './staff-queue.hooks';
import { QueueConsole } from './components/QueueConsole';

export const StaffQueueRouter = () => {
  const meQuery = useMyStaff();
  const branchesQuery = useBranches(Boolean(meQuery.data));

  if (meQuery.isLoading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Spin />
      </div>
    );
  }

  const meErr = meQuery.error as AxiosError | null;
  if (meErr?.response?.status === 403) {
    return (
      <Alert
        type="info"
        message="Queue console is for staff. Owners can see branch stats on the dashboard."
        description={
          <Link href="/dashboard" className="text-blue-600 underline">
            Go to Dashboard
          </Link>
        }
        showIcon
      />
    );
  }

  if (meQuery.isError || !meQuery.data) {
    return (
      <Alert
        type="error"
        message="Unable to load staff profile. Please try again."
        showIcon
      />
    );
  }

  if (branchesQuery.isLoading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Spin />
      </div>
    );
  }

  if (branchesQuery.branches.length === 0 || !branchesQuery.firstBranchId) {
    return (
      <Alert
        type="info"
        message="No branch is assigned to your account. Contact the salon owner."
        showIcon
      />
    );
  }

  return (
    <div className="space-y-4">
      <QueueConsole
        branchId={branchesQuery.firstBranchId}
        staffId={meQuery.data.staff_id}
      />
    </div>
  );
};
