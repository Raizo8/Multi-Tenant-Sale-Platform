import { ProductRepository } from "./product.repository";
import {
  Product,
  CreateProductRequest,
  UpdateProductRequest,
  ProductFilters,
} from "./product.types";

export class ProductService {
  private repository: ProductRepository;

  constructor() {
    this.repository = new ProductRepository();
  }

  async getAllProducts(
    schemaName: string,
    filters?: ProductFilters
  ): Promise<Product[]> {
    return await this.repository.getAllProducts(schemaName, filters);
  }

  async getProductById(
    productId: string,
    schemaName: string
  ): Promise<Product> {
    if (!productId || productId.trim().length === 0) {
      throw new Error("Product ID is required");
    }
    const product = await this.repository.getProductById(productId, schemaName);
    if (!product) {
      throw new Error("Product not found");
    }
    return product;
  }

  async createProduct(
    schemaName: string,
    product: CreateProductRequest
  ): Promise<Product> {
    if (!product.name || product.name.trim().length === 0) {
      throw new Error("Product name is required");
    }
    if (product.price === undefined || product.price === null) {
      throw new Error("Price is required");
    }
    if (product.price < 0) {
      throw new Error("Price cannot be negative");
    }
    if (product.stock !== undefined && product.stock < 0) {
      throw new Error("Stock cannot be negative");
    }
    if (product.sku && product.sku.trim().length > 0) {
      const isSkuExists = await this.isSkuExists(schemaName, product.sku);
      if (isSkuExists) {
        throw new Error("SKU already exists");
      }
    }
    return await this.repository.createProduct(schemaName, product);
  }

  async updateProduct(
    productId: string,
    schemaName: string,
    product: UpdateProductRequest
  ): Promise<Product> {
    if (!productId || productId.trim().length === 0) {
      throw new Error("Product ID is required");
    }
    const existingProduct = await this.repository.getProductById(
      productId,
      schemaName
    );
    if (!existingProduct) {
      throw new Error("Product not found");
    }
    if (product.name !== undefined && product.name.trim().length === 0) {
      throw new Error("Product name cannot be empty");
    }
    if (product.price !== undefined && product.price < 0) {
      throw new Error("Price cannot be negative");
    }
    if (product.stock !== undefined && product.stock < 0) {
      throw new Error("Stock cannot be negative");
    }
    if (product.sku !== undefined && product.sku.trim().length > 0) {
      const isSkuExists = await this.isSkuExists(schemaName, product.sku);
      if (isSkuExists) {
        throw new Error("SKU already exists");
      }
    }
    const updatedProduct = await this.repository.updateProduct(
      productId,
      schemaName,
      product
    );
    if (!updatedProduct) {
      throw new Error("Failed to update product");
    }
    return updatedProduct;
  }

  async deleteProduct(
    productId: string,
    schemaName: string
  ): Promise<{ message: string }> {
    if (!productId || productId.trim().length === 0) {
      throw new Error("Product ID is required");
    }
    const product = await this.repository.getProductById(productId, schemaName);
    if (!product) {
      throw new Error("Product not found");
    }
    const deleted = await this.repository.deleteProduct(productId, schemaName);
    if (!deleted) {
      throw new Error("Failed to delete product");
    }
    return { message: "Product deleted successfully" };
  }

  async getProductCount(
    schemaName: string,
    filters?: ProductFilters
  ): Promise<number> {
    return await this.repository.getProductCount(schemaName, filters);
  }

  async getProductCategories(schemaName: string): Promise<string[]> {
    return await this.repository.getProductCategories(schemaName);
  }

  private async isSkuExists(schemaName: string, sku: string): Promise<boolean> {
    const products = await this.repository.getAllProducts(schemaName, {
      search: sku,
    });
    return products.some((p) => p.sku === sku);
  }

  async getProductStats(schemaName: string): Promise<{
    total: number;
    active: number;
    inactive: number;
    lowStock: number;
    outOfStock: number;
  }> {
    const allProducts = await this.repository.getAllProducts(schemaName);
    const stats = {
      total: allProducts.length,
      active: allProducts.filter((p) => p.status === "active").length,
      inactive: allProducts.filter((p) => p.status === "inactive").length,
      lowStock: allProducts.filter((p) => p.stock > 0 && p.stock <= 10).length,
      outOfStock: allProducts.filter((p) => p.stock === 0).length,
    };
    return stats;
  }
}
