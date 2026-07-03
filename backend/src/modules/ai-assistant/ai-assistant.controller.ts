import { Response, NextFunction } from "express";
import { UserAuthRequest } from "../../shared/middleware/user-auth.middleware";
import { AIAssistantService } from "./ai-assistant.service";
import { AskAssistantRequest } from "./ai-assistant.types";

export class AIAssistantController {
  private service: AIAssistantService;

  constructor() {
    this.service = new AIAssistantService();
  }

  async askAssistant(req: UserAuthRequest, res: Response, next: NextFunction) {
    try {
      const schemaName = req.user!.schemaName;
      const data: AskAssistantRequest = req.body;

      if (!data.message || data.message.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: "Message is required",
        });
      }

      const result = await this.service.askAssistant(schemaName, data);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error("AI Assistant error:", error);
      next(error);
    }
  }
}
