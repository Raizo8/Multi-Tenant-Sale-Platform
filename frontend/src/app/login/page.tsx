"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

export default function AdminLoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${BACKEND_API_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }
      localStorage.setItem("adminToken", data.data.token);
      localStorage.setItem("admin", JSON.stringify(data.data.admin));
      router.push("/admin");
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-blue-900/60 border border-blue-500/40 rounded-xl shadow-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-white mb-6 text-center">
              SALES PLATFORM
            </h1>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-blue-100 mb-1"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder=""
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-blue-100 mb-1"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder=""
            />
          </div>
          <div>
            {error && (
              <div className="bg-red-500/20 border border-red-400/50 text-red-100 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-blue-800 py-2 px-4 rounded-md hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-6 font-semibold"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-blue-200/80">
          <p>Authorized users only</p>
        </div>
      </div>
    </div>
  );
}
