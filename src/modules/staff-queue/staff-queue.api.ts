import { apiClient } from '@/shared/lib/axios';
import type { StaffTokenStatusInput } from './staff-queue.schema';

export type StaffQueueTokenStatus = 'waiting' | 'called' | 'in_service';

export interface StaffQueueTokenItem {
  tokenId?: string;
  token_number: string;
  status: StaffQueueTokenStatus;
  service_name: string;
  staff_id: string | null;
  called_at: string | null;
  started_at: string | null;
}

export interface StaffTokenResult {
  token_number: string;
  status: string;
  service_name: string;
  called_at: string | null;
  started_at: string | null;
  completed_at: string | null;
}

export const getCurrentQueue = async (
  branchId: string,
): Promise<StaffQueueTokenItem[]> => {
  const res = await apiClient.get<{ data: StaffQueueTokenItem[] }>(
    `/branches/${branchId}/queue/current`,
  );
  return res.data.data;
};

export const callNextToken = async (
  branchId: string,
): Promise<StaffTokenResult | null> => {
  const res = await apiClient.post<{ data: StaffTokenResult | null }>(
    `/branches/${branchId}/queue/call-next`,
    {},
  );
  return res.data.data;
};

export const updateTokenStatus = async (
  tokenId: string,
  payload: StaffTokenStatusInput,
): Promise<StaffTokenResult> => {
  const res = await apiClient.patch<{ data: StaffTokenResult }>(
    `/queue/${tokenId}/status`,
    payload,
  );
  return res.data.data;
};

export const toggleOwnBreakStatus = async (
  staffId: string,
  status: 'available' | 'on_break',
): Promise<void> => {
  await apiClient.patch(`/staff/${staffId}`, { status });
};

export interface StaffMeResponse {
  staff_id: string;
  branch_id: string;
  status: 'available' | 'busy' | 'on_break' | 'inactive';
}

export const getMyStaff = async (): Promise<StaffMeResponse> => {
  const res = await apiClient.get<{ data: StaffMeResponse }>('/staff/me');
  return res.data.data;
};
