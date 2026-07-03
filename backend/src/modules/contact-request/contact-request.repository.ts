import { queryHelper } from "../../database/dataPool";
import { ContactRequest } from "./contact-request.types";

export class ContactRequestRepository {
  async createContactRequest(
    fullName: string,
    email: string,
    businessType: string,
    message?: string,
  ): Promise<ContactRequest> {
    const result = await queryHelper(
      "INSERT INTO contact_requests (full_name, email, business_type, message) VALUES ($1, $2, $3, $4) RETURNING *",
      [fullName, email, businessType, message],
    );
    return result.rows[0];
  }

  async getAllContactRequests(): Promise<ContactRequest[]> {
    const result = await queryHelper("SELECT * FROM contact_requests");
    return result.rows;
  }

  async getContactRequestById(
    requestId: string,
  ): Promise<ContactRequest | null> {
    const result = await queryHelper(
      "SELECT * FROM contact_requests WHERE request_id = $1",
      [requestId],
    );
    return result.rows[0] || null;
  }

  async deleteContactRequest(requestId: string): Promise<{ deleted: number }> {
    const result = await queryHelper(
      "DELETE FROM contact_requests WHERE request_id = $1",
      [requestId],
    );
    return { deleted: result.rowCount ?? 0 };
  }
}
