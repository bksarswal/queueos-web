import { apiClient } from '@/shared/lib/axios';
export { getBranches, type BranchItem } from '@/shared/lib/branch';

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

export const getTodayStats = async (
  branchId: string,
): Promise<TodayStatsResponse> => {
  const res = await apiClient.get<{ data: TodayStatsResponse }>(
    `/branches/${branchId}/stats/today`,
  );
  return res.data.data;
};
