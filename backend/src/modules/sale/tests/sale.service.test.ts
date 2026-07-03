import { SalesService } from "../sale.service";
import { SalesRepository } from "../sale.repository";
import { Sale, CreateSaleRequest, SaleStats, SaleFilters } from "../sale.types";
import { Product } from "../../product/product.types";

jest.mock("../sale.repository");

describe("SalesService", () => {
  let service: SalesService;
  let mockRepository: jest.Mocked<SalesRepository>;

  const SALE_ID = "1";
  const SCHEMA_NAME = "sale_test";

  const mockProduct: Product = {
    product_id: "1",
    name: "Cappuccino",
    category: "Coffee",
    price: 100,
    stock: 100,
    sku: "C-001",
    status: "active",
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockSale: Sale = {
    sale_id: SALE_ID,
    customer_name: "John",
    total: mockProduct.price * 1,
    amount_paid: 100,
    balance_due: 0,
    sale_date: new Date(),
    created_at: new Date(),
  };

  const mockCreateSaleRequest: CreateSaleRequest = {
    customer_name: mockSale.customer_name,
    products: [
      {
        product_id: mockProduct.product_id,
        quantity: 1,
        price: mockProduct.price,
      },
    ],
    amount_paid: mockSale.amount_paid,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new SalesService();
    mockRepository = service["repository"] as jest.Mocked<SalesRepository>;
  });

  it("should successfully get all sales", async () => {
    mockRepository.getAllSales.mockResolvedValue([mockSale]);

    const result = await service.getAllSales(SCHEMA_NAME, undefined);

    expect(result).toEqual([mockSale]);
    expect(mockRepository.getAllSales).toHaveBeenCalledWith(
      SCHEMA_NAME,
      undefined,
    );
  });

  it("should successfully get a sale by id", async () => {
    mockRepository.getSaleById.mockResolvedValue(mockSale);

    const result = await service.getSaleById(SALE_ID, SCHEMA_NAME);

    expect(result).toEqual(mockSale);
    expect(mockRepository.getSaleById).toHaveBeenCalledWith(
      SALE_ID,
      SCHEMA_NAME,
    );
  });

  it("should successfully create a sale", async () => {
    mockRepository.getProductById.mockResolvedValue(mockProduct);
    mockRepository.createSale.mockResolvedValue(mockSale);
    mockRepository.updateProductStock.mockResolvedValue(undefined);

    const result = await service.createSale(SCHEMA_NAME, mockCreateSaleRequest);

    expect(result).toEqual(mockSale);
    expect(mockRepository.getProductById).toHaveBeenCalledWith(
      SCHEMA_NAME,
      mockProduct.product_id,
    );
    expect(mockRepository.createSale).toHaveBeenCalledWith(
      SCHEMA_NAME,
      mockSale.customer_name,
      mockSale.total,
      mockSale.amount_paid,
      mockSale.balance_due,
    );
    expect(mockRepository.updateProductStock).toHaveBeenCalledWith(
      SCHEMA_NAME,
      mockProduct.product_id,
      1,
    );
  });

  it("should successfully make payment", async () => {
    const debtInvoice = { ...mockSale, balance_due: 50 };
    const updatedSale = { ...mockSale, balance_due: 0, amount_paid: 150 };

    mockRepository.getSaleById.mockResolvedValue(debtInvoice);
    mockRepository.updateSalePayment.mockResolvedValue(updatedSale);

    const result = await service.makePayment(SALE_ID, SCHEMA_NAME, 50);

    expect(result).toEqual(updatedSale);
    expect(mockRepository.updateSalePayment).toHaveBeenCalledWith(
      SALE_ID,
      SCHEMA_NAME,
      50,
    );
  });

  it("should successfully delete a sale", async () => {
    mockRepository.getSaleById.mockResolvedValue(mockSale);
    mockRepository.deleteSale.mockResolvedValue(true);

    const result = await service.deleteSale(SALE_ID, SCHEMA_NAME);

    expect(result).toEqual({ message: "Sale deleted successfully" });
    expect(mockRepository.deleteSale).toHaveBeenCalledWith(
      SALE_ID,
      SCHEMA_NAME,
    );
  });

  it("should successfully get sales stats", async () => {
    const mockSaleStats: SaleStats = {
      total_sales: 500,
      total_revenue: 400,
      total_balance_due: 100,
      sales_count: 5,
    };
    mockRepository.getSalesStats.mockResolvedValue(mockSaleStats);

    const result = await service.getSalesStats(SCHEMA_NAME);

    expect(result).toEqual(mockSaleStats);
    expect(mockRepository.getSalesStats).toHaveBeenCalledWith(SCHEMA_NAME);
  });
});
