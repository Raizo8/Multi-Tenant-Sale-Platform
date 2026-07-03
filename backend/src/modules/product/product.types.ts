export interface Product {
  product_id: string;
  name: string;
  category: string | null;
  price: number;
  stock: number;
  sku: string | null;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateProductRequest {
  name: string;
  category?: string;
  price: number;
  stock?: number;
  sku?: string;
  status?: string;
}

export interface UpdateProductRequest {
  name?: string;
  category?: string;
  price?: number;
  stock?: number;
  sku?: string;
  status?: string;
}

export interface ProductFilters {
  search?: string;
  category?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
}
