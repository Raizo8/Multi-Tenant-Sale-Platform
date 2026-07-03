import { SalesRepository } from "./sale.repository";
import { Sale, CreateSaleRequest, SaleFilters, SaleStats } from "./sale.types";

export class SalesService {
  private repository: SalesRepository;

  constructor() {
    this.repository = new SalesRepository();
  }

  async getAllSales(
    schemaName: string,
    filters?: SaleFilters,
  ): Promise<Sale[]> {
    return await this.repository.getAllSales(schemaName, filters);
  }

  async getSaleById(saleId: string, schemaName: string): Promise<Sale> {
    if (!saleId || saleId.trim().length === 0) {
      throw new Error("Sale ID is required");
    }

    const sale = await this.repository.getSaleById(saleId, schemaName);

    if (!sale) {
      throw new Error("Sale not found");
    }

    return sale;
  }

  async createSale(schemaName: string, data: CreateSaleRequest): Promise<Sale> {
    if (!data.customer_name || data.customer_name.trim().length === 0) {
      throw new Error("Customer name is required");
    }

    if (!data.products || data.products.length === 0) {
      throw new Error("At least one product is required");
    }

    if (data.amount_paid === undefined || data.amount_paid < 0) {
      throw new Error("Amount paid cannot be negative");
    }

    let total = 0;

    for (const item of data.products) {
      if (!item.product_id || item.product_id.trim().length === 0) {
        throw new Error("Product ID is required for all items");
      }

      if (!item.quantity || item.quantity <= 0) {
        throw new Error("Quantity must be greater than 0");
      }

      if (item.price === undefined || item.price < 0) {
        throw new Error("Price cannot be negative");
      }

      const product = await this.repository.getProductById(
        schemaName,
        item.product_id,
      );

      if (!product) {
        throw new Error(`Product not found: ${item.product_id}`);
      }

      if (product.stock < item.quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock}, Required: ${item.quantity}`,
        );
      }

      total += item.price * item.quantity;
    }

    const balance_due = total - data.amount_paid;

    if (balance_due < 0) {
      throw new Error("Amount paid cannot exceed total");
    }

    const sale = await this.repository.createSale(
      schemaName,
      data.customer_name,
      total,
      data.amount_paid,
      balance_due,
    );

    for (const item of data.products) {
      await this.repository.updateProductStock(
        schemaName,
        item.product_id,
        item.quantity,
      );
    }

    return sale;
  }
  async makePayment(
    saleId: string,
    schemaName: string,
    amount: number,
  ): Promise<Sale> {
    if (!saleId || saleId.trim().length === 0) {
      throw new Error("Sale ID is required");
    }

    if (amount === undefined || amount <= 0) {
      throw new Error("Payment amount must be greater than 0");
    }

    const sale = await this.repository.getSaleById(saleId, schemaName);

    if (!sale) {
      throw new Error("Sale not found");
    }

    if (amount > sale.balance_due) {
      throw new Error(
        `Payment amount ($${amount.toFixed(
          2,
        )}) exceeds balance due ($${sale.balance_due.toFixed(2)})`,
      );
    }

    const updatedSale = await this.repository.updateSalePayment(
      saleId,
      schemaName,
      amount,
    );

    if (!updatedSale) {
      throw new Error("Failed to update payment");
    }

    return updatedSale;
  }
  async deleteSale(
    saleId: string,
    schemaName: string,
  ): Promise<{ message: string }> {
    if (!saleId || saleId.trim().length === 0) {
      throw new Error("Sale ID is required");
    }

    const sale = await this.repository.getSaleById(saleId, schemaName);

    if (!sale) {
      throw new Error("Sale not found");
    }

    const deleted = await this.repository.deleteSale(saleId, schemaName);

    if (!deleted) {
      throw new Error("Failed to delete sale");
    }

    return { message: "Sale deleted successfully" };
  }

  async getSalesCount(
    schemaName: string,
    filters?: SaleFilters,
  ): Promise<number> {
    return await this.repository.getSalesCount(schemaName, filters);
  }

  async getSalesStats(schemaName: string): Promise<SaleStats> {
    const stats = await this.repository.getSalesStats(schemaName);

    return {
      total_sales: stats.total_sales,
      total_revenue: stats.total_revenue,
      total_balance_due: stats.total_balance_due,
      sales_count: stats.sales_count,
    };
  }

  async getSalesByDateRange(
    schemaName: string,
    start_date: string,
    end_date: string,
  ): Promise<Sale[]> {
    if (!start_date || !end_date) {
      throw new Error("Start date and end date are required");
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(start_date) || !dateRegex.test(end_date)) {
      throw new Error("Invalid date format. Use YYYY-MM-DD");
    }

    if (new Date(start_date) > new Date(end_date)) {
      throw new Error("Start date must be before end date");
    }

    return await this.repository.getSalesByDateRange(
      schemaName,
      start_date,
      end_date,
    );
  }

  async getTodaySales(schemaName: string): Promise<Sale[]> {
    const today = new Date().toISOString().split("T")[0];
    return await this.repository.getSalesByDateRange(schemaName, today, today);
  }

  async getDailySalesSummary(schemaName: string): Promise<{
    date: string;
    total_sales: number;
    total_revenue: number;
    sales_count: number;
    pending_balance_today: number;
  }> {
    const todaySales = await this.getTodaySales(schemaName);

    const toNum = (v: unknown): number => {
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    };

    const total_sales = todaySales.reduce(
      (sum, sale) => sum + toNum(sale.total),
      0,
    );
    const total_revenue = todaySales.reduce(
      (sum, sale) => sum + toNum(sale.amount_paid),
      0,
    );
    const sales_count = todaySales.length;
    const pending_balance_today = todaySales.reduce(
      (sum, sale) => sum + toNum(sale.balance_due),
      0,
    );

    return {
      date: new Date().toISOString().split("T")[0],
      total_sales,
      total_revenue,
      sales_count,
      pending_balance_today,
    };
  }
}
