import { Router } from "express";
import { ContactRequestController } from "./contact-request.controller";
import { Request, Response, NextFunction } from "express";
import { adminAuthMiddleware } from "../../shared/middleware/admin-auth.middleware";

export const contactRequestRoutes = Router();
const controller = new ContactRequestController();

contactRequestRoutes.use(adminAuthMiddleware);
contactRequestRoutes.post(
  "/",
  (req: Request, res: Response, next: NextFunction) =>
    controller.createContactRequest(req, res, next),
);

contactRequestRoutes.get(
  "/",
  (req: Request, res: Response, next: NextFunction) =>
    controller.getAllContactRequests(req, res, next),
);

contactRequestRoutes.get(
  "/:id",
  (req: Request, res: Response, next: NextFunction) =>
    controller.getContactRequestById(req, res, next),
);

contactRequestRoutes.delete(
  "/:id",
  (req: Request, res: Response, next: NextFunction) =>
    controller.deleteContactRequest(req, res, next),
);
