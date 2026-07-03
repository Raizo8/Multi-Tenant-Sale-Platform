"use client";

import { useState, useEffect, FormEvent } from "react";
import { BackToDashboardButton } from "@/components/BackToDashboardButton";
import { env } from "@/config/env";
import { useRouter } from "next/navigation";

const BACKEND_API_URL = env.BACKEND_API_URL;

interface Business {
  business_id: string;
  business_name: string;
  url_slug: string;
}

export default function RegisterUserPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [formData, setFormData] = useState({
    businessId: "",
    email: "",
    password: "",
    fullName: "",
    role: "owner",
  });
  const [loading, setLoading] = useState(false);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      const response = await fetch(`${BACKEND_API_URL}/api/business`);
      if (!response.ok) {
        throw new Error("Failed to fetch businesses");
      }
      const data = await response.json();
      setBusinesses(Array.isArray(data) ? data : []);
    } catch {
      setError("Failed to load businesses");
    } finally {
      setLoadingBusinesses(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      const response = await fetch(`${BACKEND_API_URL}/api/user/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          businessId: formData.businessId,
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          role: formData.role,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }
      setSuccess(true);
      setFormData({
        businessId: "",
        email: "",
        password: "",
        fullName: "",
        role: "owner",
      });
      router.push("/admin");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const businessSelectField = loadingBusinesses ? (
    <div className="text-blue-200/80 text-sm">Loading businesses...</div>
  ) : (
    <select
      required
      value={formData.businessId}
      onChange={(e) =>
        setFormData({ ...formData, businessId: e.target.value })
      }
      className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
    >
      <option value="">-- Choose a business --</option>
      {businesses.map((business) => (
        <option key={business.business_id} value={business.business_id}>
          {business.business_name} ({business.url_slug})
        </option>
      ))}
    </select>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Register User</h1>
            <p className="text-blue-100/90 mt-1">
              Create a user for a business
            </p>
          </div>
          <BackToDashboardButton />
        </div>

        <div className="bg-blue-900/60 border border-blue-500/40 rounded-xl shadow-lg p-8">
          {error && (
            <div className="bg-red-500/20 border border-red-400/50 text-red-100 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-500/20 border border-green-400/50 text-green-100 px-4 py-3 rounded mb-6">
              User registered successfully!
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Select Business *
              </label>
              {businessSelectField}
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Email *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Role *
              </label>
              <select
                required
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="owner">Owner</option>
                <option value="staff">Staff</option>
                <option value="cashier">Cashier</option>
                <option value="other">Other</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading || loadingBusinesses}
              className="w-full bg-white text-blue-800 py-3 px-4 rounded-md hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {loading ? "Registering..." : "Register User"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
