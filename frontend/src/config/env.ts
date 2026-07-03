/**
 * Frontend environment config.
 * Only NEXT_PUBLIC_* variables are available in the browser.
 */

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  /** Backend API base URL (e.g. http://localhost:3001) */
  BACKEND_API_URL:
    process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:3001",
} as const;
