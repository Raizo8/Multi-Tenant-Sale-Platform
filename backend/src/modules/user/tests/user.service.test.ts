import { UserAuthService } from "../user.service";
import { UserAuthRepository } from "../user.repository";
import { BusinessRepository } from "../../business/business.repository";
import { RegisterUserRequest, User } from "../user.types";

jest.mock("../user.repository");
jest.mock("../../business/business.repository");

describe("UserAuthService", () => {
  let service: UserAuthService;
  let mockUserRepository: jest.Mocked<UserAuthRepository>;
  let mockBusinessRepository: jest.Mocked<BusinessRepository>;

  const mockBusiness = {
    business_id: "1",
    business_name: "Test Business",
    url_slug: "test-business",
    schema_name: "test_business",
    business_type: "Test Business",
    logo_url: null as string | null,
    description: null as string | null,
    status: "active",
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockUser: User = {
    user_id: "1",
    business_id: "1",
    email: "test@test.com",
    password_hash: "test123",
    full_name: "Test User",
    role: "owner",
    status: "active",
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockRegisterUserRequest: RegisterUserRequest = {
    businessId: "1",
    email: "test@test.com",
    password: "test123",
    fullName: "Test User",
    role: "owner",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UserAuthService();
    mockUserRepository = service[
      "userRepository"
    ] as jest.Mocked<UserAuthRepository>;
    mockBusinessRepository = service[
      "businessRepository"
    ] as jest.Mocked<BusinessRepository>;
  });

  it("should successfully register a user", async () => {
    mockBusinessRepository.getBusinessById.mockResolvedValue(mockBusiness);
    mockUserRepository.emailExists.mockResolvedValue(false);
    mockUserRepository.createUser.mockResolvedValue(mockUser);

    const result = await service.registerUser(mockRegisterUserRequest);

    expect(result).toEqual({
      userId: mockUser.user_id,
      email: mockUser.email,
      fullName: mockUser.full_name,
      role: mockUser.role,
      message: "User registered successfully",
    });
  });
});
