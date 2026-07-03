"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { env } from "@/config/env";
import { useRouter } from "next/navigation";

const BUSINESS_TYPES = [
  "Retail",
  "Restaurant",
  "Technology",
  "Healthcare",
  "Professional Services",
  "E-commerce",
  "Manufacturing",
  "Education",
  "Other",
];

const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 20);
};

export default function RegisterBusinessPage() {
  const [formData, setFormData] = useState({
    businessName: "",
    urlSlug: "",
    businessType: "",
    logoUrl: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const handleChangeBusinessName = (name: string) => {
    setFormData({
      ...formData,
      businessName: name,
      urlSlug: generateSlug(name),
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      const response = await fetch(
        `${env.BACKEND_API_URL}/api/business/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Business registration failed");
      }
      setSuccess(true);
      setFormData({
        businessName: "",
        urlSlug: "",
        businessType: "",
        logoUrl: "",
        description: "",
      });
      router.push("/admin/businesses");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-blue-900/60 border border-blue-500/40 rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-white mb-6">
          Register Your Business
        </h1>
        {error && (
          <div className="bg-red-500/20 border border-red-400/50 text-red-100 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500/20 border border-green-400/50 text-green-100 px-4 py-3 rounded mb-4">
            Business registered successfully!
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">
              Business Name *
            </label>
            <input
              type="text"
              required
              value={formData.businessName}
              onChange={(e) => handleChangeBusinessName(e.target.value)}
              className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={formData.urlSlug}
              onChange={(e) =>
                setFormData({ ...formData, urlSlug: e.target.value })
              }
              className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <p className="text-xs text-blue-200/70 mt-1">
              Lowercase letters, numbers, and hyphens only (3-20 chars)
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">
              Business Type *
            </label>
            <select
              required
              value={formData.businessType}
              onChange={(e) =>
                setFormData({ ...formData, businessType: e.target.value })
              }
              className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Select a business type</option>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">
              Logo URL (Optional)
            </label>
            <input
              type="url"
              value={formData.logoUrl}
              onChange={(e) =>
                setFormData({ ...formData, logoUrl: e.target.value })
              }
              className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
              rows={3}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-blue-800 py-2 px-4 rounded-md hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
          >
            {loading ? "Registering..." : "Register Business"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/admin/businesses"
            className="text-blue-200 hover:text-white hover:underline"
          >
            View All Businesses →
          </Link>
        </div>
      </div>
    </div>
  );
}
