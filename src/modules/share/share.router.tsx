'use client';

import { Alert, Spin } from 'antd';
import { useBranches } from '@/shared/lib/branch';
import { PUBLIC_APP_URL } from '@/shared/lib/public-url';
import { BranchQr } from './components/BranchQr';
import { buildBranchPublicUrl } from './share.utils';

export const ShareRouter = () => {
  const branchesQuery = useBranches();

  if (branchesQuery.isLoading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Spin />
      </div>
    );
  }

  if (!branchesQuery.firstBranchId) {
    return (
      <Alert
        type="info"
        message="No branch found. Create a branch first."
        showIcon
      />
    );
  }

  const url = buildBranchPublicUrl(PUBLIC_APP_URL, branchesQuery.firstBranchId);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-gray-900">
        Share Branch Queue
      </h1>
      <BranchQr url={url} />
    </div>
  );
};
