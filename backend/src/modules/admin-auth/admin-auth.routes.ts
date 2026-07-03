import { Router } from "express";
import { AdminAuthController } from "./admin-auth.controller";
import { Request, Response, NextFunction } from "express";

export const adminAuthRoutes = Router();
const controller = new AdminAuthController();

adminAuthRoutes.post(
  "/login",
  (req: Request, res: Response, next: NextFunction) =>
    controller.login(req, res, next),
);
