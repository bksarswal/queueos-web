import { apiClient } from '@/shared/lib/axios';
import type { CreateServiceInput, UpdateServiceInput } from './service.schema';
import type {
  PublicServiceItem,
  ServiceItem,
  ServiceListResponse,
  ServiceStatus,
} from './service.types';

export const listServices = async (
  branchId: string,
  params?: { page?: number; limit?: number; status?: ServiceStatus },
): Promise<ServiceListResponse> => {
  const { data } = await apiClient.get<ServiceListResponse>(
    `/branches/${branchId}/services`,
    { params },
  );
  return data;
};

export const createService = async (
  branchId: string,
  input: CreateServiceInput,
): Promise<ServiceItem> => {
  const { data } = await apiClient.post<{ data: { service: ServiceItem } }>(
    `/branches/${branchId}/services`,
    input,
  );
  return data.data.service;
};

export const updateService = async (
  serviceId: string,
  input: UpdateServiceInput,
): Promise<ServiceItem> => {
  const { data } = await apiClient.patch<{ data: { service: ServiceItem } }>(
    `/services/${serviceId}`,
    input,
  );
  return data.data.service;
};

export const listPublicServices = async (
  branchId: string,
): Promise<PublicServiceItem[]> => {
  const { data } = await apiClient.get<{
    data: { services: PublicServiceItem[] };
  }>(`/public/branches/${branchId}/services`);
  return data.data.services;
};
