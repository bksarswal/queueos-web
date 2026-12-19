import { apiClient } from '@/shared/lib/axios';
import type { CreateStaffInput, UpdateStaffInput } from './staff.schema';
import type { StaffListResponse, StaffMember, StaffStatus } from './staff.types';

export const listStaff = async (
  branchId: string,
  params?: { page?: number; limit?: number; status?: StaffStatus },
): Promise<StaffListResponse> => {
  const { data } = await apiClient.get<StaffListResponse>(
    `/branches/${branchId}/staff`,
    { params },
  );
  return data;
};

export const createStaff = async (
  branchId: string,
  input: CreateStaffInput,
): Promise<StaffMember> => {
  const { data } = await apiClient.post<{ data: { staff: StaffMember } }>(
    `/branches/${branchId}/staff`,
    input,
  );
  return data.data.staff;
};

export const updateStaff = async (
  staffId: string,
  input: UpdateStaffInput,
): Promise<StaffMember> => {
  const { data } = await apiClient.patch<{ data: { staff: StaffMember } }>(
    `/staff/${staffId}`,
    input,
  );
  return data.data.staff;
};
