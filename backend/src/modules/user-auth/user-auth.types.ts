export interface User {
  user_id: string;
  business_id: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
  businessSlug: string;
}

export interface LoginResponse {
  token: string;
  user: {
    user_id: string;
    email: string;
    role: string;
  };
  business: {
    business_id: string;
    business_name: string;
    url_slug: string;
  };
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  businessId: string;
  businessSlug: string;
  schemaName: string;
}
