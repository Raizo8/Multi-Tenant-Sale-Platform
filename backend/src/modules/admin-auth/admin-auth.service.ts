import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AdminAuthRepository } from "./admin-auth.repository";
import { LoginRequest, LoginResponse, JwtPayload } from "./admin-auth.types";

export class AdminAuthService {
  private repository: AdminAuthRepository;

  constructor() {
    this.repository = new AdminAuthRepository();
  }

  async login(data: LoginRequest): Promise<LoginResponse> {
    if (!data.email || data.email.trim().length === 0) {
      throw new Error("Email is required");
    }
    if (!data.password || data.password.trim().length === 0) {
      throw new Error("Password is required");
    }
    const admin = await this.repository.findAdminByEmail(data.email);
    if (!admin) {
      throw new Error("User not found");
    }
    const isPasswordValid = await bcrypt.compare(
      data.password,
      admin.password_hash,
    );
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }
    const payload: JwtPayload = {
      admin_id: admin.admin_id,
      email: admin.email,
      role: admin.role,
      isAdmin: true,
    };
    const token = jwt.sign(payload, env.JWT_SECRET!, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);
    return {
      token,
      account: {
        admin_id: admin.admin_id,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role,
        isAdmin: true,
      },
    };
  }
}
