import { Response, NextFunction } from "express";
import { ProductService } from "./product.service";
import {
  CreateProductRequest,
  UpdateProductRequest,
  ProductFilters,
} from "./product.types";
import { UserAuthRequest } from "../../shared/middleware/user-auth.middleware";

export class ProductController {
  private service: ProductService;
  constructor() {
    this.service = new ProductService();
  }

  async getAllProducts(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const filters: ProductFilters = {
        search: req.query.search as string,
        category: req.query.category as string,
        status: req.query.status as string,
        minPrice: req.query.minPrice
          ? parseFloat(req.query.minPrice as string)
          : undefined,
        maxPrice: req.query.maxPrice
          ? parseFloat(req.query.maxPrice as string)
          : undefined,
      };
      const products = await this.service.getAllProducts(schemaName, filters);
      res.status(200).json({
        success: true,
        data: products,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getProductById(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const productId = req.params.id;
      const product = await this.service.getProductById(productId, schemaName);
      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async createProduct(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const data: CreateProductRequest = req.body;
      const product = await this.service.createProduct(schemaName, data);
      res.status(201).json({
        success: true,
        data: product,
        message: "Product created successfully",
      });
    } catch (error: any) {
      next(error);
    }
  }

  async updateProduct(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const productId = req.params.id;
      const data: UpdateProductRequest = req.body;
      const product = await this.service.updateProduct(
        productId,
        schemaName,
        data,
      );
      res.status(200).json({
        success: true,
        data: product,
        message: "Product updated successfully",
      });
    } catch (error: any) {
      next(error);
    }
  }

  async deleteProduct(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const productId = req.params.id;
      const result = await this.service.deleteProduct(productId, schemaName);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getProductCount(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const filters: ProductFilters = {
        search: req.query.search as string,
        category: req.query.category as string,
        status: req.query.status as string,
        minPrice: req.query.minPrice
          ? parseFloat(req.query.minPrice as string)
          : undefined,
        maxPrice: req.query.maxPrice
          ? parseFloat(req.query.maxPrice as string)
          : undefined,
      };
      const count = await this.service.getProductCount(schemaName, filters);
      res.status(200).json({
        success: true,
        data: { count },
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getProductCategories(
    req: UserAuthRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const schemaName = req.user!.schemaName;
      const categories = await this.service.getProductCategories(schemaName);
      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getProductStats(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const stats = await this.service.getProductStats(schemaName);
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
