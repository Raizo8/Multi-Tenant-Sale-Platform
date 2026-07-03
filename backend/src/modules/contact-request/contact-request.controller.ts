import { Request, Response, NextFunction } from "express";
import { ContactRequestService } from "./contact-request.service";
import { RequestBody } from "./contact-request.types";

export class ContactRequestController {
  private service: ContactRequestService;

  constructor() {
    this.service = new ContactRequestService();
  }

  async createContactRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const data: RequestBody = req.body;
      const result = await this.service.createContactRequest(data);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getAllContactRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const contactRequests = await this.service.getAllContactRequests();
      res.status(200).json({
        success: true,
        data: contactRequests,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getContactRequestById(req: Request, res: Response, next: NextFunction) {
    try {
      const requestId = req.params.id;
      const contactRequest =
        await this.service.getContactRequestById(requestId);
      res.status(200).json({
        success: true,
        data: contactRequest,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async deleteContactRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const requestId = req.params.id;
      const result = await this.service.deleteContactRequest(requestId);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
