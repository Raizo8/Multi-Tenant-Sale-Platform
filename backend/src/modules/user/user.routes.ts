import { Router } from "express";
import { UserAuthController } from "./user.controller";
import { Request, Response, NextFunction } from "express";
import { userAuthMiddleware } from "../../shared/middleware/user-auth.middleware";

export const userAuthRoutes = Router();
const controller = new UserAuthController();

userAuthRoutes.post(
  "/register",
  (req: Request, res: Response, next: NextFunction) =>
    controller.registerUser(req, res, next),
);
