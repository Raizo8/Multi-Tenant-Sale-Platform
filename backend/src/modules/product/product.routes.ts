import { Router } from "express";
import { ProductController } from "./product.controller";
import { Request, Response, NextFunction } from "express";
import { userAuthMiddleware } from "../../shared/middleware/user-auth.middleware";

export const productRoutes = Router();
const controller = new ProductController();

productRoutes.use(userAuthMiddleware);

productRoutes.get("/stats", (req: Request, res: Response, next: NextFunction) =>
  controller.getProductStats(req, res, next),
);

productRoutes.get("/count", (req: Request, res: Response, next: NextFunction) =>
  controller.getProductCount(req, res, next),
);

productRoutes.get(
  "/categories",
  (req: Request, res: Response, next: NextFunction) =>
    controller.getProductCategories(req, res, next),
);

productRoutes.get("/", (req: Request, res: Response, next: NextFunction) =>
  controller.getAllProducts(req, res, next),
);

productRoutes.get("/:id", (req: Request, res: Response, next: NextFunction) =>
  controller.getProductById(req, res, next),
);

productRoutes.post("/", (req: Request, res: Response, next: NextFunction) =>
  controller.createProduct(req, res, next),
);

productRoutes.put("/:id", (req: Request, res: Response, next: NextFunction) =>
  controller.updateProduct(req, res, next),
);

productRoutes.delete(
  "/:id",
  (req: Request, res: Response, next: NextFunction) =>
    controller.deleteProduct(req, res, next),
);

export * from "./product.types";
