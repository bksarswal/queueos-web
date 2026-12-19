'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createService,
  listServices,
  updateService,
} from './service.api';
import type { CreateServiceInput, UpdateServiceInput } from './service.schema';
import type { ServiceStatus } from './service.types';

export const useServiceList = (
  branchId: string,
  params?: { page?: number; limit?: number; status?: ServiceStatus },
) => {
  return useQuery({
    queryKey: ['services', branchId, params],
    queryFn: () => listServices(branchId, params),
    enabled: Boolean(branchId),
  });
};

export const useCreateService = (branchId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateServiceInput) => createService(branchId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['services', branchId] });
    },
  });
};

export const useUpdateService = (branchId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      serviceId,
      input,
    }: {
      serviceId: string;
      input: UpdateServiceInput;
    }) => updateService(serviceId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['services', branchId] });
    },
  });
};
