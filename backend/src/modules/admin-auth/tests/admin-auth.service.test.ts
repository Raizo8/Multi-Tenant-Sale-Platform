import bcrypt from "bcrypt";
import { AdminAuthService } from "../admin-auth.service";
import { AdminAuthRepository } from "../admin-auth.repository";
import { AccountInfo } from "../admin-auth.types";

jest.mock("../admin-auth.repository");
jest.mock("bcrypt");

describe("AdminAuthService", () => {
  let service: AdminAuthService;
  let mockRepository: jest.Mocked<AdminAuthRepository>;

  const mockAdmin: AccountInfo = {
    admin_id: "1",
    email: "admin@test.com",
    password_hash: "hashed-password",
    full_name: "Test Admin",
    role: "admin",
    status: "active",
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockLoginRequest = {
    email: "admin@test.com",
    password: "admin12345@",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AdminAuthService();
    mockRepository = service["repository"] as jest.Mocked<AdminAuthRepository>;
  });

  it("should successfully login as admin", async () => {
    mockRepository.findAdminByEmail.mockResolvedValue(mockAdmin);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await service.login({
      email: mockLoginRequest.email,
      password: mockLoginRequest.password,
    });

    expect(result).toEqual({
      token: expect.any(String),
      account: expect.objectContaining({
        admin_id: mockAdmin.admin_id,
        email: mockAdmin.email,
        full_name: mockAdmin.full_name,
        role: mockAdmin.role,
        isAdmin: true,
      }),
    });
  });
});
