export type StaffStatus = 'available' | 'busy' | 'on_break' | 'inactive';
export type StaffRole = 'owner' | 'staff';

export interface StaffMember {
  _id: string;
  tenant_id: string;
  branch_id: string;
  user_id?: string;
  name: string;
  role: StaffRole;
  status: StaffStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StaffListResponse {
  success: true;
  message: string;
  data: {
    items: StaffMember[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}
