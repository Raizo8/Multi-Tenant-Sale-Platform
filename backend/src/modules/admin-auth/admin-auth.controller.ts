import { Request, Response, NextFunction } from "express";
import { AdminAuthService } from "./admin-auth.service";
import { LoginRequest } from "./admin-auth.types";

export class AdminAuthController {
  private service: AdminAuthService;

  constructor() {
    this.service = new AdminAuthService();
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data: LoginRequest = req.body;
      const result = await this.service.login(data);
      res.status(200).json({
        success: true,
        data: result,
        message: "Login successful",
      });
    } catch (error: any) {
      next(error);
    }
  }
}
