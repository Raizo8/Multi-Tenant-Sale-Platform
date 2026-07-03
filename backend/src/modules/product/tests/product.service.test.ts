import { ProductService } from "../product.service";
import { ProductRepository } from "../product.repository";
import {
  Product,
  CreateProductRequest,
  UpdateProductRequest,
} from "../product.types";

jest.mock("../product.repository");

describe("ProductService", () => {
  let service: ProductService;
  let mockRepository: jest.Mocked<ProductRepository>;

  const PRODUCT_ID = "1";
  const SCHEMA_NAME = "product_test";

  const mockProduct: Product = {
    product_id: PRODUCT_ID,
    name: "Cappuccino",
    category: "Coffee",
    price: 4.5,
    stock: 50,
    sku: "C-001",
    status: "active",
    created_at: new Date(),
    updated_at: new Date(),
  };

  const createdProductRequest: CreateProductRequest = {
    name: mockProduct.name,
    category: mockProduct.category ?? "",
    price: mockProduct.price,
    stock: mockProduct.stock,
    sku: mockProduct.sku ?? "",
    status: mockProduct.status,
  };

  const updatedProductRequest: UpdateProductRequest = {
    name: mockProduct.name,
    category: mockProduct.category ?? "",
    price: 5,
    stock: 100,
    sku: mockProduct.sku ?? "",
    status: mockProduct.status,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ProductService();
    mockRepository = service["repository"] as jest.Mocked<ProductRepository>;
  });

  it("should successfully create a product", async () => {
    mockRepository.getAllProducts.mockResolvedValue([]);
    mockRepository.createProduct.mockResolvedValue(mockProduct);

    const result = await service.createProduct(
      SCHEMA_NAME,
      createdProductRequest,
    );

    expect(result).toEqual(mockProduct);
    expect(mockRepository.getAllProducts).toHaveBeenCalledWith(SCHEMA_NAME, {
      search: createdProductRequest.sku,
    });
    expect(mockRepository.createProduct).toHaveBeenCalledWith(
      SCHEMA_NAME,
      createdProductRequest,
    );
  });

  it("should successfully update a product", async () => {
    const updatedProduct = { ...mockProduct, ...updatedProductRequest };
    mockRepository.getProductById.mockResolvedValue(mockProduct);
    mockRepository.getAllProducts.mockResolvedValue([]);
    mockRepository.updateProduct.mockResolvedValue(updatedProduct);
    const result = await service.updateProduct(
      PRODUCT_ID,
      SCHEMA_NAME,
      updatedProductRequest,
    );
    expect(result).toEqual(updatedProduct);
    expect(mockRepository.getProductById).toHaveBeenCalledWith(
      PRODUCT_ID,
      SCHEMA_NAME,
    );
    expect(mockRepository.getAllProducts).toHaveBeenCalledWith(SCHEMA_NAME, {
      search: updatedProductRequest.sku,
    });
    expect(mockRepository.updateProduct).toHaveBeenCalledWith(
      PRODUCT_ID,
      SCHEMA_NAME,
      updatedProductRequest,
    );
  });

  it("should successfully delete a product", async () => {
    mockRepository.getProductById.mockResolvedValue(mockProduct);
    mockRepository.deleteProduct.mockResolvedValue(true);
    const result = await service.deleteProduct(PRODUCT_ID, SCHEMA_NAME);
    expect(result).toEqual({ message: "Product deleted successfully" });
    expect(mockRepository.getProductById).toHaveBeenCalledWith(
      PRODUCT_ID,
      SCHEMA_NAME,
    );
    expect(mockRepository.deleteProduct).toHaveBeenCalledWith(
      PRODUCT_ID,
      SCHEMA_NAME,
    );
  });

  it("should successfully get product categories", async () => {
    mockRepository.getProductCategories.mockResolvedValue(["Coffee", "Tea"]);
    const result = await service.getProductCategories(SCHEMA_NAME);
    expect(result).toEqual(["Coffee", "Tea"]);
    expect(mockRepository.getProductCategories).toHaveBeenCalledWith(
      SCHEMA_NAME,
    );
  });

  it("should successfully get product count", async () => {
    mockRepository.getProductCount.mockResolvedValue(mockProduct.stock);
    const result = await service.getProductCount(SCHEMA_NAME, {
      search: "Cappuccino",
    });
    expect(result).toEqual(50);
    expect(mockRepository.getProductCount).toHaveBeenCalledWith(SCHEMA_NAME, {
      search: "Cappuccino",
    });
  });
});
