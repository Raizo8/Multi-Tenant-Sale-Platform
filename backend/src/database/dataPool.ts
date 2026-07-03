import { Pool } from "pg";
import { env } from "../config/env";

export const dataPool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  max: 30,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const dbConnection = async () => {
  try {
    const client = await dataPool.connect();
    console.log("Database connected successfully");
    client.release();
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};

export const queryHelper = async (text: string, params?: any[]) => {
  try {
    const result = await dataPool.query(text, params);
    return result;
  } catch (error) {
    console.error("Query error:", error);
    throw error;
  }
};
