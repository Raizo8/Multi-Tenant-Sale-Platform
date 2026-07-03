import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";

export interface UserAuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    businessSlug: string;
    schemaName: string;
    role: string;
  };
}

export const userAuthMiddleware = (
  req: UserAuthRequest,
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
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      businessSlug: decoded.businessSlug,
      schemaName: decoded.schemaName,
      role: decoded.role,
    };
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      error: "Invalid or expired token",
    });
  }
};
