import { Router } from "express";
import { BusinessController } from "./business.controller";
import { Request, Response, NextFunction } from "express";

export const businessRoutes = Router();

const controller = new BusinessController();

businessRoutes.post(
  "/register",
  (req: Request, res: Response, next: NextFunction) =>
    controller.registerBusiness(req, res, next)
);
businessRoutes.get(
  "/url-slug/:urlSlug",
  (req: Request, res: Response, next: NextFunction) =>
    controller.getBusinessByUrlSlug(req, res, next)
);
businessRoutes.get("/", (req: Request, res: Response, next: NextFunction) =>
  controller.getAllBusinesses(req, res, next)
);
businessRoutes.get(
  "/id/:id",
  (req: Request, res: Response, next: NextFunction) =>
    controller.getBusinessById(req, res, next)
);
businessRoutes.delete(
  "/:id",
  (req: Request, res: Response, next: NextFunction) =>
    controller.deleteBusiness(req, res, next)
);
