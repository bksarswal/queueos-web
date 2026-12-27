'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  cancelToken,
  getLiveQueue,
  getTokenStatus,
  joinQueue,
  type QueueTokenStatus,
} from './public-queue.api';
import type { JoinQueueInput, TokenProofInput } from './public-queue.schema';
import { clearTokenProof, saveTokenProof } from './public-queue.storage';

const TERMINAL_STATUSES = new Set<QueueTokenStatus>([
  'completed',
  'cancelled',
  'no_show',
]);

export const isTerminalTokenStatus = (status?: QueueTokenStatus): boolean => {
  return Boolean(status && TERMINAL_STATUSES.has(status));
};

export const useLiveQueue = (branchId: string) => {
  return useQuery({
    queryKey: ['public-live-queue', branchId],
    queryFn: () => getLiveQueue(branchId),
    retry: false,
  });
};

export const useJoinQueue = (branchId: string) => {
  return useMutation({
    mutationFn: (payload: JoinQueueInput) => joinQueue(branchId, payload),
    onSuccess: (data, variables) => {
      saveTokenProof({
        tokenId: data.tokenId,
        phone: variables.phone,
        join_code: data.join_code,
      });
    },
  });
};

export const useTokenStatus = (
  tokenId: string,
  proof: TokenProofInput | null,
) => {
  const query = useQuery({
    queryKey: ['public-token-status', tokenId, proof?.phone, proof?.join_code],
    queryFn: () => getTokenStatus(tokenId, proof as TokenProofInput),
    enabled: Boolean(proof && (proof.phone || proof.join_code)),
    retry: false,
    refetchInterval: (q) => {
      if (isTerminalTokenStatus(q.state.data?.status)) {
        return false;
      }
      return 5000;
    },
  });

  useEffect(() => {
    if (isTerminalTokenStatus(query.data?.status)) {
      clearTokenProof(tokenId);
    }
  }, [query.data?.status, tokenId]);

  return query;
};

export const useCancelToken = (tokenId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (proof: TokenProofInput) => cancelToken(tokenId, proof),
    onSuccess: () => {
      clearTokenProof(tokenId);
      void queryClient.invalidateQueries({
        queryKey: ['public-token-status', tokenId],
      });
    },
  });
};
