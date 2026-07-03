import { Router } from "express";
import { SalesController } from "./sale.controller";
import { Request, Response, NextFunction } from "express";
import { userAuthMiddleware } from "../../shared/middleware/user-auth.middleware";

export const salesRoutes = Router();
const controller = new SalesController();

salesRoutes.use(userAuthMiddleware);

salesRoutes.get("/stats", (req: Request, res: Response, next: NextFunction) =>
  controller.getSalesStats(req, res, next),
);

salesRoutes.get("/count", (req: Request, res: Response, next: NextFunction) =>
  controller.getSalesCount(req, res, next),
);

salesRoutes.post(
  "/:id/payment",
  (req: Request, res: Response, next: NextFunction) =>
    controller.makePayment(req, res, next),
);

salesRoutes.get("/today", (req: Request, res: Response, next: NextFunction) =>
  controller.getTodaySales(req, res, next),
);

salesRoutes.get(
  "/daily-summary",
  (req: Request, res: Response, next: NextFunction) =>
    controller.getDailySalesSummary(req, res, next),
);

salesRoutes.get(
  "/date-range",
  (req: Request, res: Response, next: NextFunction) =>
    controller.getSalesByDateRange(req, res, next),
);

salesRoutes.get("/", (req: Request, res: Response, next: NextFunction) =>
  controller.getAllSales(req, res, next),
);

salesRoutes.get("/:id", (req: Request, res: Response, next: NextFunction) =>
  controller.getSaleById(req, res, next),
);

salesRoutes.post("/", (req: Request, res: Response, next: NextFunction) =>
  controller.createSale(req, res, next),
);

salesRoutes.delete("/:id", (req: Request, res: Response, next: NextFunction) =>
  controller.deleteSale(req, res, next),
);

export * from "./sale.types";
