'use client';

import { useQuery } from '@tanstack/react-query';
import { getBranches, getTodayStats } from './dashboard.api';

export const useBranches = () => {
  const query = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
    retry: false,
  });

  const branches = query.data ?? [];
  const firstBranchId = branches[0]?._id ?? null;

  return {
    ...query,
    branches,
    firstBranchId,
  };
};

export const useTodayStats = (branchId: string | null) => {
  return useQuery({
    queryKey: ['dashboard', 'stats', 'today', branchId],
    queryFn: () => getTodayStats(branchId as string),
    enabled: Boolean(branchId),
    refetchInterval: 60000,
    retry: false,
  });
};
