import { apiClient } from '@/shared/lib/axios';

export interface BranchItem {
  _id: string;
  name: string;
  status: 'active' | 'inactive';
}

export interface TodayStatsResponse {
  served_count: number;
  no_show_count: number;
  avg_wait_mins: number | null;
  staff_summary: {
    available: number;
    busy: number;
    on_break: number;
    inactive: number;
  };
}

export const getBranches = async (): Promise<BranchItem[]> => {
  const res = await apiClient.get<{ data: BranchItem[] }>('/branches');
  return res.data.data;
};

export const getTodayStats = async (
  branchId: string,
): Promise<TodayStatsResponse> => {
  const res = await apiClient.get<{ data: TodayStatsResponse }>(
    `/branches/${branchId}/stats/today`,
  );
  return res.data.data;
};
