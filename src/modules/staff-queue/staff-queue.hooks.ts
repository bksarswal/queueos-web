'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  callNextToken,
  getCurrentQueue,
  getMyStaff,
  toggleOwnBreakStatus,
  updateTokenStatus,
} from './staff-queue.api';
import type { StaffTokenStatusInput } from './staff-queue.schema';

export const staffQueueQueryKey = (branchId: string) => [
  'staff-queue',
  branchId,
];

export const useMyStaff = () => {
  return useQuery({
    queryKey: ['staff', 'me'],
    queryFn: getMyStaff,
    retry: false,
  });
};

export const useCurrentQueue = (branchId: string) => {
  return useQuery({
    queryKey: staffQueueQueryKey(branchId),
    queryFn: () => getCurrentQueue(branchId),
    enabled: Boolean(branchId),
    refetchInterval: 10000,
  });
};

export const useCallNextToken = (branchId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => callNextToken(branchId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: staffQueueQueryKey(branchId),
      });
    },
  });
};

export const useUpdateTokenStatus = (branchId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      tokenId,
      payload,
    }: {
      tokenId: string;
      payload: StaffTokenStatusInput;
    }) => updateTokenStatus(tokenId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: staffQueueQueryKey(branchId),
      });
    },
  });
};

export const useToggleOwnBreak = (branchId: string, staffId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: 'available' | 'on_break') =>
      toggleOwnBreakStatus(staffId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: staffQueueQueryKey(branchId),
      });
    },
  });
};
