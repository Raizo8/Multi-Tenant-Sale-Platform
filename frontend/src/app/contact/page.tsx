"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

export default function ContactPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    business_type: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      const response = await fetch(`${BACKEND_API_URL}/api/contact-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit request");
      }
      setSuccess(true);
      setFormData({
        full_name: "",
        email: "",
        business_type: "",
        message: "",
      });
      setTimeout(() => {
        router.push("/info");
      }, 3000);
    } catch (err: unknown) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 text-white py-12 px-4 flex items-center justify-center">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Contact Us</h1>
          <p className="text-blue-100/90">
            {
              "Interested in our platform? Fill out the form below and we'll get back to you soon."
            }
          </p>
        </div>
        <div className="bg-blue-900/60 border border-blue-500/40 rounded-lg shadow-lg p-8">
          {success && (
            <div className="bg-green-500/20 border border-green-400/50 text-green-100 px-4 py-3 rounded mb-6">
              {
                "Thank you! Your request has been submitted successfully. We'll contact you soon."
              }
            </div>
          )}

          {error && (
            <div className="bg-red-500/20 border border-red-400/50 text-red-100 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) =>
                  setFormData({ ...formData, full_name: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">
                Business Type *
              </label>
              <input
                type="text"
                required
                value={formData.business_type}
                onChange={(e) =>
                  setFormData({ ...formData, business_type: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">
                Message (Optional)
              </label>
              <textarea
                rows={4}
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                className="w-full px-3 py-2 border border-blue-400/50 rounded-md bg-blue-950/40 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer bg-white text-blue-800 py-3 px-4 rounded-md hover:bg-blue-50 disabled:bg-blue-900/60 disabled:text-blue-400/70 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {loading ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
