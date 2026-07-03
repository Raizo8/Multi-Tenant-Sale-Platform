import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import { env } from "./config/env";
import { businessRoutes } from "./modules/business/business.routes";
import { authRoutes } from "./modules/user-auth/user-auth.routes";
import { userAuthRoutes } from "./modules/user/user.routes";
import { productRoutes } from "./modules/product/product.routes";
import { salesRoutes } from "./modules/sale/sale.route";
import { aiAssistantRoutes } from "./modules/ai-assistant/ai-assistant.routes";
import { adminAuthRoutes } from "./modules/admin-auth/admin-auth.routes";
import { contactRequestRoutes } from "./modules/contact-request/contact-request.routes";
export class App {
  public app: Application;
  constructor() {
    this.app = express();
    this.middleware();
    this.routes();
    this.errorHandling();
  }
  private middleware(): void {
    this.app.use(
      cors({
        origin: env.FRONTEND_URL,
        credentials: true,
      }),
    );
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }
  private errorHandling(): void {
    this.app.use(
      (err: Error, _req: Request, res: Response, _next: NextFunction) => {
        res.status(500).json({
          success: false,
          error: err.message || "Internal server error",
        });
      },
    );
  }
  private routes(): void {
    this.app.get("/health", (req: Request, res: Response) => {
      res.json({
        status: "ok",
        message: "Server is running!",
        timestamp: new Date().toISOString(),
      });
    });
    this.app.get("/", (req: Request, res: Response) => {
      res.json({
        message: "Welcome to Myanmar Sales Platform",
      });
    });
    this.app.use("/api/business", businessRoutes);
    this.app.use("/api/auth", authRoutes);
    this.app.use("/api/user", userAuthRoutes);
    this.app.use("/api/products", productRoutes);
    this.app.use("/api/sales", salesRoutes);
    this.app.use("/api/ai-assistant", aiAssistantRoutes);
    this.app.use("/api/admin", adminAuthRoutes);
    this.app.use("/api/contact-request", contactRequestRoutes);
    this.app.use((req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        message: "Route not found",
        path: req.path,
      });
    });
  }
  public listen(port: number): void {
    this.app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });
  }
}
