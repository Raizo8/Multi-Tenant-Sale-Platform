import { queryHelper } from "../../database/dataPool";
import {
  Product,
  UpdateProductRequest,
  ProductFilters,
  CreateProductRequest,
} from "./product.types";

export class ProductRepository {
  async createProduct(
    schemaName: string,
    product: CreateProductRequest,
  ): Promise<Product> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);
    const result = await queryHelper(
      `INSERT INTO products (name, category, price, stock, sku, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        product.name,
        product.category || null,
        product.price,
        product.stock || 0,
        product.sku || null,
        product.status || "active",
      ],
    );
    return result.rows[0];
  }

  async getAllProducts(
    schemaName: string,
    productFilters?: ProductFilters,
  ): Promise<Product[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);
    let sql = `SELECT * FROM products WHERE 1=1`;
    const params: any[] = [];
    let index = 1;
    if (productFilters?.search) {
      sql += ` AND name ILIKE $${index}`;
      params.push(`%${productFilters.search}%`);
      index++;
    }
    if (productFilters?.category) {
      sql += ` AND category = $${index}`;
      params.push(productFilters.category);
      index++;
    }
    if (productFilters?.status) {
      sql += ` AND status = $${index}`;
      params.push(productFilters.status);
      index++;
    }
    if (productFilters?.minPrice !== undefined) {
      sql += ` AND price >= $${index}`;
      params.push(productFilters.minPrice);
      index++;
    }
    if (productFilters?.maxPrice !== undefined) {
      sql += ` AND price <= $${index}`;
      params.push(productFilters.maxPrice);
      index++;
    }
    sql += ` ORDER BY created_at DESC`;
    const result = await queryHelper(sql, params);
    return result.rows;
  }

  async getProductById(
    productId: string,
    schemaName: string,
  ): Promise<Product | null> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);
    const result = await queryHelper(
      `SELECT * FROM products WHERE product_id = $1`,
      [productId],
    );
    return result.rows[0] || null;
  }

  async updateProduct(
    productId: string,
    schemaName: string,
    product: UpdateProductRequest,
  ): Promise<Product | null> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);
    const updates: string[] = [];
    const params: any[] = [];
    let index = 1;
    if (product.name !== undefined) {
      updates.push(`name = $${index}`);
      params.push(product.name);
      index++;
    }
    if (product.category !== undefined) {
      updates.push(`category = $${index}`);
      params.push(product.category || null);
      index++;
    }
    if (product.price !== undefined) {
      updates.push(`price = $${index}`);
      params.push(product.price);
      index++;
    }
    if (product.stock !== undefined) {
      updates.push(`stock = $${index}`);
      params.push(product.stock);
      index++;
    }
    if (product.sku !== undefined) {
      updates.push(`sku = $${index}`);
      params.push(product.sku || null);
      index++;
    }
    if (product.status !== undefined) {
      updates.push(`status = $${index}`);
      params.push(product.status);
      index++;
    }
    if (updates.length === 0) {
      return await this.getProductById(productId, schemaName);
    }
    updates.push(`updated_at = NOW()`);
    params.push(productId);
    const result = await queryHelper(
      `UPDATE products SET ${updates.join(
        ", ",
      )} WHERE product_id = $${index} RETURNING *`,
      params,
    );
    return result.rows[0] || null;
  }

  async deleteProduct(productId: string, schemaName: string): Promise<boolean> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);
    const result = await queryHelper(
      `DELETE FROM products WHERE product_id = $1`,
      [productId],
    );
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async getProductCount(
    schemaName: string,
    productFilters?: ProductFilters,
  ): Promise<number> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);
    let sql = `SELECT COUNT(*) FROM products WHERE 1=1`;
    const params: any[] = [];
    let index = 1;
    if (productFilters?.search) {
      sql += ` AND (name ILIKE $${index} OR sku ILIKE $${index})`;
      params.push(`%${productFilters.search}%`);
      index++;
    }
    if (productFilters?.category) {
      sql += ` AND category = $${index}`;
      params.push(productFilters.category);
      index++;
    }
    if (productFilters?.status) {
      sql += ` AND status = $${index}`;
      params.push(productFilters.status);
      index++;
    }
    if (productFilters?.minPrice !== undefined) {
      sql += ` AND price >= $${index}`;
      params.push(productFilters.minPrice);
      index++;
    }
    if (productFilters?.maxPrice !== undefined) {
      sql += ` AND price <= $${index}`;
      params.push(productFilters.maxPrice);
      index++;
    }
    const result = await queryHelper(sql, params);
    return parseInt(result.rows[0].count);
  }

  async getProductCategories(schemaName: string): Promise<string[]> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);
    const result = await queryHelper(
      `SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category ASC`,
    );
    return result.rows.map((row: any) => row.category);
  }
}
