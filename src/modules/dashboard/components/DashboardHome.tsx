'use client';

import { Alert, Card, Spin, Typography } from 'antd';
import type { AxiosError } from 'axios';
import { useBranches, useTodayStats } from '../dashboard.hooks';

export const DashboardHome = () => {
  const branchesQuery = useBranches();
  const branch = branchesQuery.branches[0] ?? null;
  const statsQuery = useTodayStats(branchesQuery.firstBranchId);

  if (
    branchesQuery.isLoading ||
    (Boolean(branchesQuery.firstBranchId) && statsQuery.isLoading)
  ) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Spin />
      </div>
    );
  }

  if (branchesQuery.branches.length === 0) {
    return (
      <Alert
        type="info"
        message="No active branch. Add a branch to see today's stats."
        showIcon
      />
    );
  }

  const axiosErr = statsQuery.error as AxiosError | null;
  const errStatus = axiosErr?.response?.status;
  if (errStatus === 403) {
    return (
      <Alert
        type="error"
        message="You do not have permission to view dashboard stats."
        showIcon
      />
    );
  }
  if (errStatus === 404) {
    return <Alert type="error" message="Branch not found" showIcon />;
  }

  const stats = statsQuery.data;
  if (!stats) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Typography.Title level={3}>{branch?.name}</Typography.Title>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card title="Served today">
          <Typography.Title level={2}>{stats.served_count}</Typography.Title>
        </Card>
        <Card title="No-shows today">
          <Typography.Title level={2}>{stats.no_show_count}</Typography.Title>
        </Card>
        <Card title="Avg wait">
          <Typography.Title level={2}>
            {stats.avg_wait_mins !== null ? `${stats.avg_wait_mins} mins` : '—'}
          </Typography.Title>
        </Card>
      </div>

      <Card title="Staff Status Overview">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <Typography.Text type="secondary">Available</Typography.Text>
            <div className="text-xl font-semibold">
              {stats.staff_summary.available}
            </div>
          </div>
          <div>
            <Typography.Text type="secondary">Busy</Typography.Text>
            <div className="text-xl font-semibold">
              {stats.staff_summary.busy}
            </div>
          </div>
          <div>
            <Typography.Text type="secondary">On break</Typography.Text>
            <div className="text-xl font-semibold">
              {stats.staff_summary.on_break}
            </div>
          </div>
          <div>
            <Typography.Text type="secondary">Inactive</Typography.Text>
            <div className="text-xl font-semibold">
              {stats.staff_summary.inactive}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
