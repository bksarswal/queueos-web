'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createStaff,
  createStaffLogin,
  listStaff,
  updateStaff,
} from './staff.api';
import type {
  CreateStaffInput,
  CreateStaffLoginInput,
  UpdateStaffInput,
} from './staff.schema';
import type { StaffStatus } from './staff.types';

export const useStaffList = (
  branchId: string,
  params?: { page?: number; limit?: number; status?: StaffStatus },
) => {
  return useQuery({
    queryKey: ['staff', branchId, params],
    queryFn: () => listStaff(branchId, params),
    enabled: Boolean(branchId),
  });
};

export const useCreateStaff = (branchId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStaffInput) => createStaff(branchId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['staff', branchId] });
    },
  });
};

export const useUpdateStaff = (branchId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      staffId,
      input,
    }: {
      staffId: string;
      input: UpdateStaffInput;
    }) => updateStaff(staffId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['staff', branchId] });
    },
  });
};

export const useCreateStaffLogin = (branchId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      staffId,
      input,
    }: {
      staffId: string;
      input: CreateStaffLoginInput;
    }) => createStaffLogin(branchId, staffId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['staff', branchId] });
    },
  });
};
