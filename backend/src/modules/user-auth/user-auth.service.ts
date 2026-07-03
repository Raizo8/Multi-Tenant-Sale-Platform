import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthRepository } from "./user-auth.repository";
import { LoginRequest, LoginResponse, JwtPayload } from "./user-auth.types";
import { env } from "../../config/env";
import { BusinessRepository } from "../business/business.repository";

export class AuthService {
  private authRepository: AuthRepository;
  private businessRepository: BusinessRepository;

  constructor() {
    this.authRepository = new AuthRepository();
    this.businessRepository = new BusinessRepository();
  }

  async login(data: LoginRequest): Promise<LoginResponse> {
    const business = await this.businessRepository.getBusinessByUrlSlug(
      data.businessSlug,
    );
    if (!business) {
      throw new Error("Business not found");
    }
    const user = await this.authRepository.findUserByEmail(
      business.schema_name,
      data.email,
    );
    if (!user) {
      throw new Error("User not found");
    }
    const isPasswordValid = await bcrypt.compare(
      data.password,
      user.password_hash,
    );
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }
    const payload: JwtPayload = {
      userId: user.user_id,
      email: user.email,
      role: user.role,
      businessId: business.business_id,
      businessSlug: business.url_slug,
      schemaName: business.schema_name,
    };
    const token = jwt.sign(payload, env.JWT_SECRET!, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);
    return {
      token,
      user: {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
      },
      business: {
        business_id: business.business_id,
        business_name: business.business_name,
        url_slug: business.url_slug,
      },
    };
  }
}
