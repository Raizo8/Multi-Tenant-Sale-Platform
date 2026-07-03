import { Request, Response, NextFunction } from "express";
import { BusinessService } from "./business.service";
import { RegisterBusinessRequest } from "./business.types";

export class BusinessController {
  private service: BusinessService;

  constructor() {
    this.service = new BusinessService();
  }
  async registerBusiness(req: Request, res: Response, next: NextFunction) {
    try {
      const businessData: RegisterBusinessRequest = req.body;
      const result = await this.service.registerBusiness(businessData);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      next(error);
    }
  }
  async getBusinessByUrlSlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { urlSlug } = req.params;
      const business = await this.service.getBusinessByUrlSlug(urlSlug);
      if (!business) {
        return res.status(404).json({
          success: false,
          message: "Business is not registered",
        });
      }
      res.json(business);
    } catch (error: any) {
      next(error);
    }
  }
  async getAllBusinesses(req: Request, res: Response, next: NextFunction) {
    try {
      const businesses = await this.service.getAllBusinesses();
      res.json(businesses);
    } catch (error: any) {
      next(error);
    }
  }
  async getBusinessById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const business = await this.service.getBusinessById(id);
      res.status(200).json({
        success: true,
        data: business,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async deleteBusiness(req: Request, res: Response, next: NextFunction) {
    try {
      const businessId = req.params.id;

      const result = await this.service.deleteBusiness(businessId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
