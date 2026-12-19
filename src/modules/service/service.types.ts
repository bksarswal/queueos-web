export type ServiceStatus = 'active' | 'inactive';

export interface ServiceItem {
  _id: string;
  tenant_id: string;
  branch_id: string;
  name: string;
  duration_mins: number;
  price: number;
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceListResponse {
  success: true;
  message: string;
  data: {
    items: ServiceItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface PublicServiceItem {
  _id: string;
  name: string;
  duration_mins: number;
  price: number;
}
