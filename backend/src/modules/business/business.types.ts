export interface Business {
  business_id: string;
  business_name: string;
  url_slug: string;
  schema_name: string;
  business_type: string | null;
  logo_url: string | null;
  description: string | null;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface RegisterBusinessRequest {
  businessName: string;
  urlSlug: string;
  businessType: string;
  logoUrl?: string;
  description?: string;
}

export interface RegisterBusinessResponse {
  businessId: string;
  businessName: string;
  urlSlug: string;
  schemaName: string;
  message: string;
}
