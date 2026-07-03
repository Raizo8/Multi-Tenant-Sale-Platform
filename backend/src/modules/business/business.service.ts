import { BusinessRepository } from "./business.repository";
import {
  Business,
  RegisterBusinessRequest,
  RegisterBusinessResponse,
} from "./business.types";

export class BusinessService {
  private repository: BusinessRepository;

  constructor() {
    this.repository = new BusinessRepository();
  }

  async registerBusiness(
    data: RegisterBusinessRequest
  ): Promise<RegisterBusinessResponse> {
    if (!data.businessName || data.businessName.trim().length === 0) {
      throw new Error("Business name is required");
    }

    if (!data.urlSlug || data.urlSlug.trim().length === 0) {
      throw new Error("URL slug is required");
    }

    if (!data.businessType || data.businessType.trim().length === 0) {
      throw new Error("Business type is required");
    }

    const slugValidation = /^[a-z0-9-]+$/;
    if (!slugValidation.test(data.urlSlug)) {
      throw new Error(
        "URL slug must contain only lowercase letters, numbers, and hyphens"
      );
    }

    if (data.urlSlug.length < 3 || data.urlSlug.length > 20) {
      throw new Error("URL slug must be between 3 and 20 characters");
    }

    if (await this.repository.urlSlugExists(data.urlSlug)) {
      throw new Error("URL slug already exists");
    }

    const business = await this.repository.registerBusiness(data);
    return {
      businessId: business.business_id,
      businessName: business.business_name,
      urlSlug: business.url_slug,
      schemaName: business.schema_name,
      message: "Business registered successfully",
    };
  }

  async getBusinessByUrlSlug(urlSlug: string): Promise<Business | null> {
    return await this.repository.getBusinessByUrlSlug(urlSlug);
  }

  async getAllBusinesses(): Promise<Business[]> {
    return await this.repository.getAllBusinesses();
  }

  async getBusinessById(businessId: string): Promise<Business> {
    if (!businessId || businessId.trim().length === 0) {
      throw new Error("Business ID is required");
    }
    const business = await this.repository.getBusinessById(businessId);
    if (!business) {
      throw new Error("Business not found");
    }
    return business;
  }

  async deleteBusiness(businessId: string): Promise<{ message: string }> {
    if (!businessId || businessId.trim().length === 0) {
      throw new Error("Business ID is required");
    }
    const business = await this.repository.getBusinessById(businessId);

    if (!business) {
      throw new Error("Business not found");
    }
    const deleted = await this.repository.deleteBusiness(businessId);
    if (!deleted) {
      throw new Error("Failed to delete business");
    }
    return {
      message: `Business "${business.business_name}" and all related data deleted successfully`,
    };
  }
}
