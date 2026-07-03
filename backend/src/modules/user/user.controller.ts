import { Request, Response, NextFunction } from "express";
import { UserAuthService } from "./user.service";
import { RegisterUserRequest } from "./user.types";

export class UserAuthController {
  private service: UserAuthService;

  constructor() {
    this.service = new UserAuthService();
  }

  async registerUser(req: Request, res: Response, next: NextFunction) {
    try {
      const data: RegisterUserRequest = req.body;

      const result = await this.service.registerUser(data);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
