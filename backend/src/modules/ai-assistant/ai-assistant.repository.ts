import { queryHelper } from "../../database/dataPool";

export class AIAssistantRepository {
  async getCustomersWithPendingPayments(
    schemaName: string,
    filters?: {
      customer_name?: string;
      min_balance?: number;
      limit?: number;
    },
  ): Promise<any[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    let sql = `SELECT
      customer_name,
      ROUND(COALESCE(SUM(balance_due), 0)::numeric, 2) AS total_pending_balance,
      COUNT(*) AS sales_with_pending,
      MAX(sale_date) AS latest_sale_date
    FROM sales
    WHERE balance_due > 0`;
    const params: any[] = [];
    let index = 1;

    if (filters?.customer_name) {
      sql += ` AND customer_name ILIKE $${index}`;
      params.push(`%${filters.customer_name}%`);
      index++;
    }

    if (filters?.min_balance !== undefined) {
      sql += ` AND balance_due >= $${index}`;
      params.push(filters.min_balance);
      index++;
    }

    sql += ` GROUP BY customer_name
      ORDER BY total_pending_balance DESC`;

    if (filters?.limit !== undefined) {
      sql += ` LIMIT $${index}`;
      params.push(Math.max(1, Math.min(filters.limit, 100)));
    }

    const result = await queryHelper(sql, params);
    return result.rows;
  }

  async getTodaySales(schemaName: string): Promise<{
    total_sales: number;
    total_revenue: number;
    sales_count: number;
  }> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const today = new Date().toISOString().split("T")[0];

    const result = await queryHelper(
      `SELECT 
        COALESCE(SUM(total), 0) as total_sales,
        COALESCE(SUM(amount_paid), 0) as total_revenue,
        COUNT(*) as sales_count
       FROM sales
       WHERE DATE(sale_date) = $1`,
      [today],
    );

    return {
      total_sales: parseFloat(result.rows[0].total_sales),
      total_revenue: parseFloat(result.rows[0].total_revenue),
      sales_count: parseInt(result.rows[0].sales_count),
    };
  }

  async getProductStock(
    schemaName: string,
    searchTerm: string,
  ): Promise<any[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT product_id, name, sku, stock, price, status, category
       FROM products
       WHERE name ILIKE $1 OR sku ILIKE $1
       ORDER BY name
       LIMIT 10`,
      [`%${searchTerm}%`],
    );

    return result.rows;
  }

  async getAllProductsStock(schemaName: string): Promise<any[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT product_id, name, sku, stock, price, status, category
       FROM products
       ORDER BY name`,
    );

    return result.rows;
  }

  async getLowStockProducts(schemaName: string): Promise<any[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT product_id, name, sku, stock, price, category
       FROM products
       WHERE stock > 0 AND stock <= 10 AND status = 'active'
       ORDER BY stock ASC`,
    );

    return result.rows;
  }

  async getOutOfStockProducts(schemaName: string): Promise<any[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT product_id, name, sku, stock, price, category
       FROM products
       WHERE stock = 0 AND status = 'active'
       ORDER BY name`,
    );

    return result.rows;
  }

  async getSalesByDateRange(
    schemaName: string,
    startDate: string,
    endDate: string,
  ): Promise<{
    sales: any[];
    summary: {
      total_sales: number;
      total_revenue: number;
      sales_count: number;
    };
  }> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const salesResult = await queryHelper(
      `SELECT sale_id, customer_name, total, amount_paid, balance_due, sale_date
       FROM sales
       WHERE DATE(sale_date) BETWEEN $1 AND $2
       ORDER BY sale_date DESC`,
      [startDate, endDate],
    );

    const summaryResult = await queryHelper(
      `SELECT 
        COALESCE(SUM(total), 0) as total_sales,
        COALESCE(SUM(amount_paid), 0) as total_revenue,
        COUNT(*) as sales_count
       FROM sales
       WHERE DATE(sale_date) BETWEEN $1 AND $2`,
      [startDate, endDate],
    );

    return {
      sales: salesResult.rows,
      summary: {
        total_sales: parseFloat(summaryResult.rows[0].total_sales),
        total_revenue: parseFloat(summaryResult.rows[0].total_revenue),
        sales_count: parseInt(summaryResult.rows[0].sales_count),
      },
    };
  }

  async getBestSellingProducts(
    schemaName: string,
    limit: number = 10,
  ): Promise<any[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT 
        si.product_name,
        SUM(si.quantity) as total_quantity_sold,
        SUM(si.subtotal) as total_revenue,
        COUNT(DISTINCT si.sale_id) as number_of_orders,
        ROUND(AVG(si.price), 2) as average_price
       FROM sale_items si
       GROUP BY si.product_name
       ORDER BY total_quantity_sold DESC
       LIMIT $1`,
      [limit],
    );

    return result.rows;
  }

  async getBusinessInfo(schemaName: string): Promise<any> {
    const result = await queryHelper(
      `SELECT business_id, business_name, url_slug, business_type, description
       FROM public.businesses
       WHERE schema_name = $1`,
      [schemaName],
    );

    return result.rows[0];
  }

  async getProductCategories(schemaName: string): Promise<string[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT DISTINCT category
       FROM products
       WHERE category IS NOT NULL
       ORDER BY category`,
    );

    return result.rows.map((row) => row.category);
  }

  async getProductsByCategory(
    schemaName: string,
    category: string,
  ): Promise<any[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT product_id, name, sku, stock, price, category
       FROM products
       WHERE category = $1
       ORDER BY name`,
      [category],
    );

    return result.rows;
  }

  async getSalesStatistics(schemaName: string): Promise<{
    total_sales: number;
    total_revenue: number;
    total_balance_due: number;
    sales_count: number;
  }> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT 
        COALESCE(SUM(total), 0) as total_sales,
        COALESCE(SUM(amount_paid), 0) as total_revenue,
        COALESCE(SUM(balance_due), 0) as total_balance_due,
        COUNT(*) as sales_count
       FROM sales`,
    );

    return {
      total_sales: parseFloat(result.rows[0].total_sales),
      total_revenue: parseFloat(result.rows[0].total_revenue),
      total_balance_due: parseFloat(result.rows[0].total_balance_due),
      sales_count: parseInt(result.rows[0].sales_count),
    };
  }

  async getProductStatistics(schemaName: string): Promise<{
    total_products: number;
    active_products: number;
    low_stock_count: number;
    out_of_stock_count: number;
    total_inventory_value: number;
  }> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT 
        COUNT(*) as total_products,
        COUNT(*) FILTER (WHERE status = 'active') as active_products,
        COUNT(*) FILTER (WHERE stock > 0 AND stock <= 10 AND status = 'active') as low_stock_count,
        COUNT(*) FILTER (WHERE stock = 0 AND status = 'active') as out_of_stock_count,
        COALESCE(SUM(stock * price), 0) as total_inventory_value
       FROM products`,
    );

    return {
      total_products: parseInt(result.rows[0].total_products),
      active_products: parseInt(result.rows[0].active_products),
      low_stock_count: parseInt(result.rows[0].low_stock_count),
      out_of_stock_count: parseInt(result.rows[0].out_of_stock_count),
      total_inventory_value: parseFloat(result.rows[0].total_inventory_value),
    };
  }
}
