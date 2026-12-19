export type UserRole = 'customer' | 'staff' | 'owner' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenant_id: string;
  must_change_password?: boolean;
}

export interface SignupResponse {
  success: true;
  message: string;
  data: {
    user: AuthUser;
    business: {
      id: string;
      name: string;
      template: 'hair_salon';
    };
    branch: {
      id: string;
      name: string;
    };
    servicesCount: number;
  };
}

export interface LoginResponse {
  success: true;
  message: string;
  data: {
    user: AuthUser;
  };
}
