import bcrypt from "bcrypt";
import { UserAuthRepository } from "./user.repository";
import { RegisterUserRequest, RegisterUserResponse } from "./user.types";
import { BusinessRepository } from "../business/business.repository";

export class UserAuthService {
  private userRepository: UserAuthRepository;
  private businessRepository: BusinessRepository;

  constructor() {
    this.userRepository = new UserAuthRepository();
    this.businessRepository = new BusinessRepository();
  }

  async registerUser(data: RegisterUserRequest): Promise<RegisterUserResponse> {
    if (!data.businessId || data.businessId.trim().length === 0) {
      throw new Error("Business ID is required");
    }

    if (!data.email || data.email.trim().length === 0) {
      throw new Error("Email is required");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new Error("Invalid email format");
    }

    if (!data.password || data.password.length < 6) {
      throw new Error("Password must be at least 6 characters");
    }

    if (!data.fullName || data.fullName.trim().length === 0) {
      throw new Error("Full name is required");
    }

    const validRoles = ["owner", "staff", "cashier"];
    if (!validRoles.includes(data.role)) {
      throw new Error("Invalid role. Must be owner, staff, or cashier");
    }

    const business = await this.businessRepository.getBusinessById(
      data.businessId,
    );

    if (!business) {
      throw new Error("Business not found");
    }

    const emailExists = await this.userRepository.emailExists(
      business.schema_name,
      data.email,
    );

    if (emailExists) {
      throw new Error("Email already exists in this business");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await this.userRepository.createUser(
      business.schema_name,
      business.business_id,
      data.email,
      hashedPassword,
      data.fullName,
      data.role,
    );

    return {
      userId: user.user_id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      message: "User registered successfully",
    };
  }
}
