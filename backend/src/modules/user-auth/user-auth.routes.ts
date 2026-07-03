import { Router } from "express";
import { AuthController } from "./user-auth.controller";
import { Request, Response, NextFunction } from "express";

export const authRoutes = Router();
const controller = new AuthController();

authRoutes.post("/login", (req: Request, res: Response, next: NextFunction) =>
  controller.login(req, res, next)
);
