import { Request, Response, NextFunction } from "express";
import { AuthService } from "./user-auth.service";
import { LoginRequest } from "./user-auth.types";

export class AuthController {
  private service: AuthService;

  constructor() {
    this.service = new AuthService();
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data: LoginRequest = req.body;
      const result = await this.service.login(data);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
