export interface RegisterUserRequest {
  businessId: string;
  email: string;
  password: string;
  fullName: string;
  role: string;
}

export interface RegisterUserResponse {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  message: string;
}

export interface User {
  user_id: string;
  business_id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}
