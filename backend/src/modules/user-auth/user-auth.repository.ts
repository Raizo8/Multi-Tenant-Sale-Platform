import { queryHelper } from "../../database/dataPool";
import { User } from "./user-auth.types";

export class AuthRepository {
  async findUserByEmail(
    schemaName: string,
    email: string,
  ): Promise<User | null> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT * FROM users WHERE email = $1 AND status = 'active'`,
      [email],
    );
    return result.rows[0] || null;
  }
}
