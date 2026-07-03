import { BusinessService } from "../business.service";
import { BusinessRepository } from "../business.repository";
import { RegisterBusinessRequest } from "../business.types";

jest.mock("../business.repository");

describe("BusinessService", () => {
  let service: BusinessService;
  let mockRepository: jest.Mocked<BusinessRepository>;

  const businessInfo: RegisterBusinessRequest = {
    businessName: "Coffee Shop",
    urlSlug: "coffee-shop",
    businessType: "Cafe",
    logoUrl: "https://example.com/logo.png",
    description: "A test coffee shop",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BusinessService();
    mockRepository = service["repository"] as jest.Mocked<BusinessRepository>;
  });

  it("should successfully register a business", async () => {
    const mockResponse = {
      business_id: "123e4567-e89b-12d3-a456-426614174000",
      business_name: "Coffee Shop",
      url_slug: "coffee-shop",
      schema_name: "coffee_shop",
      business_type: "Cafe",
      logo_url: "https://example.com/logo.png",
      description: "A test coffee shop",
      status: "active",
      created_at: new Date(),
      updated_at: new Date(),
    };

    mockRepository.urlSlugExists.mockResolvedValue(false);
    mockRepository.registerBusiness.mockResolvedValue(mockResponse);

    const result = await service.registerBusiness(businessInfo);

    expect(result).toHaveProperty("businessId");
    expect(result).toHaveProperty("businessName", "Coffee Shop");
    expect(result).toHaveProperty("urlSlug", "coffee-shop");
    expect(result).toHaveProperty("schemaName", "coffee_shop");
    expect(mockRepository.urlSlugExists).toHaveBeenCalledWith("coffee-shop");
    expect(mockRepository.registerBusiness).toHaveBeenCalledWith(businessInfo);
  });

  it("should throw error if URL slug already exists", async () => {
    mockRepository.urlSlugExists.mockResolvedValue(true);

    await expect(service.registerBusiness(businessInfo)).rejects.toThrow(
      "URL slug already exists"
    );
    expect(mockRepository.urlSlugExists).toHaveBeenCalledWith("coffee-shop");
    expect(mockRepository.registerBusiness).not.toHaveBeenCalled();
  });

  it("should return list of all businesses", async () => {
    const businesses = [
      {
        business_id: "123",
        business_name: "Business 1",
        url_slug: "business-1",
        schema_name: "business_1",
        business_type: "Retail",
        logo_url: null,
        description: null,
        status: "active",
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        business_id: "456",
        business_name: "Business 2",
        url_slug: "business-2",
        schema_name: "business_2",
        business_type: "Cafe",
        logo_url: null,
        description: null,
        status: "active",
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    mockRepository.getAllBusinesses.mockResolvedValue(businesses);

    const result = await service.getAllBusinesses();

    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty("business_name", "Business 1");
    expect(mockRepository.getAllBusinesses).toHaveBeenCalled();
  });

  it("should successfully delete a business", async () => {
    const businessId = "123e4567-e89b-12d3-a456-426614174000";
    const business = {
      business_id: businessId,
      business_name: "Coffee Shop",
      url_slug: "coffee-shop",
      schema_name: "coffee_shop",
      business_type: "Retail",
      logo_url: null,
      description: null,
      status: "active",
      created_at: new Date(),
      updated_at: new Date(),
    };

    mockRepository.getBusinessById.mockResolvedValue(business);
    mockRepository.deleteBusiness.mockResolvedValue(true);

    const result = await service.deleteBusiness(businessId);

    expect(result).toHaveProperty("message");
    expect(result.message).toContain("Coffee Shop");
    expect(mockRepository.getBusinessById).toHaveBeenCalledWith(businessId);
    expect(mockRepository.deleteBusiness).toHaveBeenCalledWith(businessId);
  });

  it("should throw error if deletion fails", async () => {
    const businessId = "123e4567-e89b-12d3-a456-426614174000";
    const business = {
      business_id: businessId,
      business_name: "Coffee Shop",
      url_slug: "coffee-shop",
      schema_name: "coffee_shop",
      business_type: "Retail",
      logo_url: null,
      description: null,
      status: "active",
      created_at: new Date(),
      updated_at: new Date(),
    };

    mockRepository.getBusinessById.mockResolvedValue(business);
    mockRepository.deleteBusiness.mockResolvedValue(false);

    await expect(service.deleteBusiness(businessId)).rejects.toThrow(
      "Failed to delete business"
    );
  });
});
