'use client';

import { useQuery } from '@tanstack/react-query';
import { useBranches as useSharedBranches } from '@/shared/lib/branch';
import { getBranches, getTodayStats } from './dashboard.api';

export const useBranches = () => useSharedBranches(true, getBranches);

export const useTodayStats = (branchId: string | null) => {
  return useQuery({
    queryKey: ['dashboard', 'stats', 'today', branchId],
    queryFn: () => getTodayStats(branchId as string),
    enabled: Boolean(branchId),
    refetchInterval: 60000,
    retry: false,
  });
};
