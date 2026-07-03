import { Router } from "express";
import { AIAssistantController } from "./ai-assistant.controller";
import { Request, Response, NextFunction } from "express";
import { userAuthMiddleware } from "../../shared/middleware/user-auth.middleware";

export const aiAssistantRoutes = Router();
const controller = new AIAssistantController();

aiAssistantRoutes.use(userAuthMiddleware);

aiAssistantRoutes.post(
  "/ask",
  (req: Request, res: Response, next: NextFunction) =>
    controller.askAssistant(req, res, next),
);

export * from "./ai-assistant.types";
