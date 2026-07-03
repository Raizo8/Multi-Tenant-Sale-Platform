export interface Sale {
  sale_id: string;
  customer_name: string;
  total: number;
  amount_paid: number;
  balance_due: number;
  sale_date: Date;
  created_at: Date;
}

export interface CreateSaleRequest {
  customer_name: string;
  products: SaleProduct[];
  amount_paid: number;
}

export interface SaleProduct {
  product_id: string;
  quantity: number;
  price: number;
}

export interface SaleResponse {
  sale_id: string;
  customer_name: string;
  total: number;
  amount_paid: number;
  balance_due: number;
  sale_date: Date;
  created_at: Date;
}

export interface SaleFilters {
  customer_name?: string;
  start_date?: string;
  end_date?: string;
  min_total?: number;
  max_total?: number;
}

export interface SaleStats {
  total_sales: number;
  total_revenue: number;
  total_balance_due: number;
  sales_count: number;
}
