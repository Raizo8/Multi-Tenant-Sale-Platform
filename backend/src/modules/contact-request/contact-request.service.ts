import { ContactRequestRepository } from "./contact-request.repository";
import {
  RequestBody,
  ResponseBody,
  ContactRequest,
} from "./contact-request.types";

export class ContactRequestService {
  private repository: ContactRequestRepository;

  constructor() {
    this.repository = new ContactRequestRepository();
  }

  async createContactRequest(data: RequestBody): Promise<ResponseBody> {
    if (!data.full_name || data.full_name.trim().length === 0) {
      throw new Error("Full name is required");
    }
    if (!data.email || data.email.trim().length === 0) {
      throw new Error("Email is required");
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new Error("Invalid email format");
    }
    if (!data.business_type || data.business_type.trim().length === 0) {
      throw new Error("Business type is required");
    }
    try {
      const contactRequest = await this.repository.createContactRequest(
        data.full_name,
        data.email,
        data.business_type,
        data.message ?? undefined,
      );
      return {
        requestId: contactRequest.request_id,
        message: "Contact request submitted successfully",
      };
    } catch (error) {
      throw new Error("Failed to submit contact request. Please try again.");
    }
  }

  async getAllContactRequests(): Promise<ContactRequest[]> {
    try {
      return await this.repository.getAllContactRequests();
    } catch (error) {
      throw new Error("Failed to retrieve contact requests. Please try again.");
    }
  }

  async getContactRequestById(requestId: string): Promise<ContactRequest> {
    if (!requestId || requestId.trim().length === 0) {
      throw new Error("Request ID is required");
    }
    try {
      const contactRequest =
        await this.repository.getContactRequestById(requestId);
      if (!contactRequest) {
        throw new Error("Contact not found");
      }
      return contactRequest;
    } catch (error) {
      if (error instanceof Error && error.message === "Contact not found") {
        throw error;
      }
      throw new Error("Failed to retrieve contact request. Please try again.");
    }
  }

  async deleteContactRequest(requestId: string): Promise<{ message: string }> {
    if (!requestId || requestId.trim().length === 0) {
      throw new Error("Request ID is required");
    }
    try {
      const contactRequest =
        await this.repository.getContactRequestById(requestId);
      if (!contactRequest) {
        throw new Error("Contact not found");
      }
      const deletedContact =
        await this.repository.deleteContactRequest(requestId);
      if (deletedContact.deleted === 0) {
        throw new Error("Failed to delete contact");
      }
      return { message: "Contact deleted successfully" };
    } catch (error) {
      if (
        error instanceof Error &&
        ["Contact not found", "Failed to delete contact"].includes(
          error.message,
        )
      ) {
        throw error;
      }
      throw new Error("Failed to delete contact request. Please try again.");
    }
  }
}
