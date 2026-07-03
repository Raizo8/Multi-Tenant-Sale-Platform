import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";

export interface AdminAuthRequest extends Request {
  user?: {
    adminId: string;
    email: string;
    role: string;
    isAdmin: boolean;
  };
}

export const adminAuthMiddleware = (
  req: AdminAuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Access token required",
    });
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET!) as any;
    if (!decoded.isAdmin) {
      return res.status(403).json({
        success: false,
        error: "Admin access required",
      });
    }
    req.user = {
      adminId: decoded.adminId,
      email: decoded.email,
      role: decoded.role,
      isAdmin: decoded.isAdmin,
    };
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      error: "Invalid or expired token",
    });
  }
};
