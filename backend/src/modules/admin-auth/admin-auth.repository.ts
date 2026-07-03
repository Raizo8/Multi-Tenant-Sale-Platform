import { queryHelper } from "../../database/dataPool";
import { AccountInfo } from "./admin-auth.types";

export class AdminAuthRepository {
  async findAdminByEmail(email: string): Promise<AccountInfo | null> {
    const result = await queryHelper(
      "SELECT * FROM admins WHERE email = $1 AND status = 'active'",
      [email],
    );
    return result.rows[0] || null;
  }
}
