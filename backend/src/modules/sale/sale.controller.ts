import { Response, NextFunction } from "express";
import { SalesService } from "./sale.service";
import { CreateSaleRequest, SaleFilters } from "./sale.types";
import { UserAuthRequest } from "../../shared/middleware/user-auth.middleware";

export class SalesController {
  private service: SalesService;

  constructor() {
    this.service = new SalesService();
  }

  async getAllSales(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const filters: SaleFilters = {
        customer_name: req.query.customer_name as string,
        start_date: req.query.start_date as string,
        end_date: req.query.end_date as string,
        min_total: req.query.min_total
          ? parseFloat(req.query.min_total as string)
          : undefined,
        max_total: req.query.max_total
          ? parseFloat(req.query.max_total as string)
          : undefined,
      };
      const sales = await this.service.getAllSales(schemaName, filters);
      res.status(200).json({
        success: true,
        data: sales,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getSaleById(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const saleId = req.params.id;
      const sale = await this.service.getSaleById(saleId, schemaName);
      res.status(200).json({
        success: true,
        data: sale,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async createSale(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const data: CreateSaleRequest = req.body;
      const sale = await this.service.createSale(schemaName, data);
      res.status(201).json({
        success: true,
        data: sale,
        message: "Sale created successfully",
      });
    } catch (error: any) {
      next(error);
    }
  }

  async deleteSale(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const saleId = req.params.id;
      const result = await this.service.deleteSale(saleId, schemaName);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getSalesCount(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const filters: SaleFilters = {
        customer_name: req.query.customer_name as string,
        start_date: req.query.start_date as string,
        end_date: req.query.end_date as string,
        min_total: req.query.min_total
          ? parseFloat(req.query.min_total as string)
          : undefined,
        max_total: req.query.max_total
          ? parseFloat(req.query.max_total as string)
          : undefined,
      };
      const count = await this.service.getSalesCount(schemaName, filters);
      res.status(200).json({
        success: true,
        data: { count },
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getSalesStats(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const stats = await this.service.getSalesStats(schemaName);
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getSalesByDateRange(
    req: UserAuthRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const schemaName = req.user!.schemaName;
      const start_date = req.query.start_date as string;
      const end_date = req.query.end_date as string;
      const sales = await this.service.getSalesByDateRange(
        schemaName,
        start_date,
        end_date,
      );
      res.status(200).json({
        success: true,
        data: sales,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getTodaySales(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const sales = await this.service.getTodaySales(schemaName);
      res.status(200).json({
        success: true,
        data: sales,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async makePayment(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const saleId = req.params.id;
      const { amount } = req.body;

      const sale = await this.service.makePayment(saleId, schemaName, amount);

      res.status(200).json({
        success: true,
        data: sale,
        message: "Payment made successfully",
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getDailySalesSummary(
    req: UserAuthRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const schemaName = req.user!.schemaName;
      const summary = await this.service.getDailySalesSummary(schemaName);
      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
