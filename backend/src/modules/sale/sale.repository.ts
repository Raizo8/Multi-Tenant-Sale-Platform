import { queryHelper } from "../../database/dataPool";
import {
  Sale,
  CreateSaleRequest,
  SaleFilters,
  SaleProduct,
} from "./sale.types";

export class SalesRepository {
  async getAllSales(
    schemaName: string,
    filters?: SaleFilters,
  ): Promise<Sale[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    let sql = `SELECT * FROM sales WHERE 1=1`;
    const params: any[] = [];
    let index = 1;

    if (filters?.customer_name) {
      sql += ` AND customer_name ILIKE $${index}`;
      params.push(`%${filters.customer_name}%`);
      index++;
    }

    if (filters?.start_date) {
      sql += ` AND sale_date::date >= $${index}::date`;
      params.push(filters.start_date);
      index++;
    }

    if (filters?.end_date) {
      sql += ` AND sale_date::date <= $${index}::date`;
      params.push(filters.end_date);
      index++;
    }

    if (filters?.min_total !== undefined) {
      sql += ` AND total >= $${index}`;
      params.push(filters.min_total);
      index++;
    }

    if (filters?.max_total !== undefined) {
      sql += ` AND total <= $${index}`;
      params.push(filters.max_total);
      index++;
    }

    sql += ` ORDER BY sale_date DESC, created_at DESC`;

    const result = await queryHelper(sql, params);
    return result.rows;
  }

  async getSaleById(saleId: string, schemaName: string): Promise<Sale | null> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(`SELECT * FROM sales WHERE sale_id = $1`, [
      saleId,
    ]);

    return result.rows[0] || null;
  }

  async createSale(
    schemaName: string,
    customer_name: string,
    total: number,
    amount_paid: number,
    balance_due: number,
  ): Promise<Sale> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `INSERT INTO sales (customer_name, total, amount_paid, balance_due, sale_date)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING *`,
      [customer_name, total, amount_paid, balance_due],
    );

    return result.rows[0];
  }

  async updateProductStock(
    schemaName: string,
    product_id: string,
    quantity: number,
  ): Promise<void> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    await queryHelper(
      `UPDATE products 
       SET stock = stock - $1, updated_at = NOW()
       WHERE product_id = $2`,
      [quantity, product_id],
    );
  }

  async getProductById(
    schemaName: string,
    product_id: string,
  ): Promise<any | null> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT * FROM products WHERE product_id = $1 AND (status = 'active' OR status IS NULL)`,
      [product_id],
    );

    return result.rows[0] || null;
  }
  async updateSalePayment(
    saleId: string,
    schemaName: string,
    additionalPayment: number,
  ): Promise<Sale | null> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `UPDATE sales 
       SET amount_paid = amount_paid + $1,
           balance_due = balance_due - $1
       WHERE sale_id = $2
       RETURNING *`,
      [additionalPayment, saleId],
    );

    return result.rows[0] || null;
  }

  async getSalesCount(
    schemaName: string,
    filters?: SaleFilters,
  ): Promise<number> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    let sql = `SELECT COUNT(*) FROM sales WHERE 1=1`;
    const params: any[] = [];
    let index = 1;

    if (filters?.customer_name) {
      sql += ` AND customer_name ILIKE $${index}`;
      params.push(`%${filters.customer_name}%`);
      index++;
    }

    if (filters?.start_date) {
      sql += ` AND sale_date::date >= $${index}::date`;
      params.push(filters.start_date);
      index++;
    }

    if (filters?.end_date) {
      sql += ` AND sale_date::date <= $${index}::date`;
      params.push(filters.end_date);
      index++;
    }

    const result = await queryHelper(sql, params);
    return parseInt(result.rows[0].count);
  }

  async getSalesStats(schemaName: string): Promise<{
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

  async getSalesByDateRange(
    schemaName: string,
    start_date: string,
    end_date: string,
  ): Promise<Sale[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT * FROM sales 
       WHERE sale_date::date >= $1::date AND sale_date::date <= $2::date
       ORDER BY sale_date DESC`,
      [start_date, end_date],
    );

    return result.rows;
  }

  async deleteSale(saleId: string, schemaName: string): Promise<boolean> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(`DELETE FROM sales WHERE sale_id = $1`, [
      saleId,
    ]);

    return result.rowCount ? result.rowCount > 0 : false;
  }
}
