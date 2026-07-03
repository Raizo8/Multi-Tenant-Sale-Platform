import { queryHelper } from "../../database/dataPool";
import { User } from "./user.types";

export class UserAuthRepository {
  async createUser(
    schemaName: string,
    businessId: string,
    email: string,
    hashedPassword: string,
    fullName: string,
    role: string,
  ): Promise<User> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `INSERT INTO users (business_id, email, password_hash, full_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [businessId, email, hashedPassword, fullName, role],
    );

    return result.rows[0];
  }

  async emailExists(schemaName: string, email: string): Promise<boolean> {
    await queryHelper(`SET search_path TO "${schemaName}", public`);

    const result = await queryHelper(
      `SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)`,
      [email],
    );

    return result.rows[0].exists;
  }
}
