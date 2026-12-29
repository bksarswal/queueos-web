'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from './axios';

export interface BranchItem {
  _id: string;
  name: string;
  status: 'active' | 'inactive';
}

export const getBranches = async (): Promise<BranchItem[]> => {
  const res = await apiClient.get<{ data: BranchItem[] }>('/branches');
  return res.data.data;
};

export const useBranches = (enabled = true, fetcher = getBranches) => {
  const query = useQuery({
    queryKey: ['branches'],
    queryFn: fetcher,
    enabled,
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
