"use client";

import { useState, FormEvent, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";

import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

interface BusinessInfo {
  business_id: string;
  business_name: string;
  url_slug: string;
  logo_url: string | null;
}

export default function LoginPage() {
  const params = useParams();
  const router = useRouter();
  const businessSlug = params.businessSlug as string;

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo | null>(null);
  const [loadingBusiness, setLoadingBusiness] = useState(true);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const response = await fetch(
          `${BACKEND_API_URL}/api/business/url-slug/${businessSlug}`,
        );
        if (response.ok) {
          const data = await response.json();
          setBusinessInfo(data);
        }
      } catch {
        setLoadingBusiness(false);
      } finally {
        setLoadingBusiness(false);
      }
    };

    fetchBusiness();
  }, [businessSlug]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${BACKEND_API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          businessSlug,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      localStorage.setItem("token", data.data.token);
      localStorage.setItem("user", JSON.stringify(data.data.user));
      localStorage.setItem("business", JSON.stringify(data.data.business));

      router.push(`/${businessSlug}/dashboard`);
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <div className="flex flex-col items-center mb-6">
          {loadingBusiness ? (
            <div className="w-24 h-24 bg-gray-200 rounded-full animate-pulse"></div>
          ) : (
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200 shadow-md">
              <Image
                src={businessInfo?.logo_url || "/default_logo.png"}
                alt={businessInfo?.business_name || "Business Logo"}
                width={96}
                height={96}
                priority
                className="object-cover w-full h-full"
                onError={(e) => {
                  e.currentTarget.src = "/default_logo.png";
                }}
              />
            </div>
          )}
          <h2 className="text-xl font-semibold text-gray-700 mt-4">
            {loadingBusiness ? (
              <span className="text-gray-400">Loading...</span>
            ) : (
              businessInfo?.business_name
            )}
          </h2>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors mt-6"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
