import { apiClient } from '@/shared/lib/axios';
import type { JoinQueueInput, TokenProofInput } from './public-queue.schema';

export interface PublicServiceItem {
  _id: string;
  name: string;
  duration_mins: number;
  price: number;
}

export interface LiveQueueResponse {
  queue_status: 'open' | 'unavailable';
  estimated_wait_mins: number | null;
  customers_ahead: number;
  fastest_available_staff: { id: string; name: string } | null;
  recommended_arrival_time: string | null;
  services: PublicServiceItem[];
}

export interface JoinQueueResponse {
  tokenId: string;
  join_code: string;
  token_number: string;
  status: 'waiting';
  estimated_wait_mins: number | null;
  recommended_arrival_time: string | null;
  service_name: string;
}

export type QueueTokenStatus =
  | 'waiting'
  | 'called'
  | 'in_service'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface TokenStatusResponse {
  token_number: string;
  status: QueueTokenStatus;
  service_name: string;
  estimated_wait_mins: number | null;
  customers_ahead: number;
}

export interface CancelTokenResponse {
  token_number: string;
  status: 'cancelled';
}

export const getLiveQueue = async (
  branchId: string,
): Promise<LiveQueueResponse> => {
  const res = await apiClient.get<{ data: LiveQueueResponse }>(
    `/public/branches/${branchId}/live-queue`,
  );
  return res.data.data;
};

export const joinQueue = async (
  branchId: string,
  payload: JoinQueueInput,
): Promise<JoinQueueResponse> => {
  const res = await apiClient.post<{ data: JoinQueueResponse }>(
    `/public/branches/${branchId}/queue/join`,
    payload,
  );
  return res.data.data;
};

export const getTokenStatus = async (
  tokenId: string,
  proof: TokenProofInput,
): Promise<TokenStatusResponse> => {
  const res = await apiClient.post<{ data: TokenStatusResponse }>(
    `/public/queue/${tokenId}/status`,
    proof,
  );
  return res.data.data;
};

export const cancelToken = async (
  tokenId: string,
  proof: TokenProofInput,
): Promise<CancelTokenResponse> => {
  const res = await apiClient.post<{ data: CancelTokenResponse }>(
    `/public/queue/${tokenId}/cancel`,
    proof,
  );
  return res.data.data;
};
