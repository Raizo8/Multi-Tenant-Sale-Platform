import bcrypt from "bcrypt";
import { AuthService } from "../user-auth.service";
import { AuthRepository } from "../user-auth.repository";
import { BusinessRepository } from "../../business/business.repository";
import { Business } from "../../business/business.types";
import { User } from "../user-auth.types";

jest.mock("../user-auth.repository");
jest.mock("../../business/business.repository");
jest.mock("bcrypt");

describe("UserAuthService", () => {
  let service: AuthService;
  let mockAuthRepository: jest.Mocked<AuthRepository>;
  let mockBusinessRepository: jest.Mocked<BusinessRepository>;

  const mockBusiness = {
    business_id: "1",
    business_name: "Test Business",
    url_slug: "test-business",
    schema_name: "test_business",
    business_type: "Test Business",
    status: "active",
    created_at: new Date(),
    updated_at: new Date(),
  } as Business;

  const mockUser: User = {
    user_id: "1",
    business_id: "1",
    email: "test@test.com",
    password_hash: "hashed-password",
    full_name: "Test User",
    role: "owner",
    status: "active",
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockLoginRequest = {
    email: "test@test.com",
    password: "test123",
    businessSlug: "test-business",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService();
    mockAuthRepository = service[
      "authRepository"
    ] as jest.Mocked<AuthRepository>;
    mockBusinessRepository = service[
      "businessRepository"
    ] as jest.Mocked<BusinessRepository>;
  });

  it("should successfully login a user", async () => {
    mockBusinessRepository.getBusinessByUrlSlug.mockResolvedValue(mockBusiness);
    mockAuthRepository.findUserByEmail.mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await service.login({
      email: mockLoginRequest.email,
      password: mockLoginRequest.password,
      businessSlug: mockBusiness.url_slug,
    });

    expect(result).toEqual({
      token: expect.any(String),
      user: expect.objectContaining({
        user_id: mockUser.user_id,
        email: mockUser.email,
        role: mockUser.role,
      }),
      business: expect.objectContaining({
        business_id: mockBusiness.business_id,
        business_name: mockBusiness.business_name,
        url_slug: mockBusiness.url_slug,
      }),
    });
  });
});
