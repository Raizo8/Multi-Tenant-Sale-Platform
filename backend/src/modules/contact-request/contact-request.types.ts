export interface ContactRequest {
  request_id: string;
  full_name: string;
  email: string;
  business_type: string;
  message: string;
  created_at: Date;
  updated_at: Date;
}

export interface RequestBody {
  full_name: string;
  email: string;
  business_type: string;
  message?: string;
}

export interface ResponseBody {
  requestId: string;
  message: string;
}
