export interface AccountInfo {
  admin_id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  account: {
    admin_id: string;
    email: string;
    full_name: string;
    role: string;
    isAdmin: boolean;
  };
}

export interface JwtPayload {
  admin_id: string;
  email: string;
  role: string;
  isAdmin: boolean;
}
