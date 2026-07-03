"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BackToDashboardButton } from "@/components/BackToDashboardButton";
import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

interface Business {
  business_id: string;
  business_name: string;
  url_slug: string;
  schema_name: string;
  business_type: string | null;
  status: string;
  created_at: string;
}

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(
    null,
  );
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      const response = await fetch(`${BACKEND_API_URL}/api/business`);
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }
      const data = await response.json();
      setBusinesses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load businesses",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedBusiness) return;
    setDeleteLoading(true);
    try {
      const response = await fetch(
        `${BACKEND_API_URL}/api/business/${selectedBusiness.business_id}`,
        {
          method: "DELETE",
        },
      );
      if (!response.ok) {
        throw new Error("Failed to delete business");
      }
      await fetchBusinesses();
      setShowDeleteModal(false);
      setSelectedBusiness(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete businesses",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 flex items-center justify-center">
        <div className="text-lg text-blue-100">Loading...</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold text-white">
              Registered Businesses
            </h1>
            <div className="flex items-center gap-3">
              <BackToDashboardButton />
              <Link
                href="/admin/register-business"
                className="bg-white text-blue-800 px-4 py-2 rounded-lg hover:bg-blue-50 text-sm font-semibold"
              >
                + New Business
              </Link>
            </div>
          </div>
          <p className="text-blue-100/90 text-sm">
            Total Businesses — {businesses.length}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-400/50 text-red-100 p-4 mb-6 rounded-lg">
            <p>{error}</p>
          </div>
        )}

        {!error && businesses.length === 0 && (
          <div className="bg-blue-900/60 border border-blue-500/40 rounded-xl shadow-lg p-12 text-center">
            <h3 className="text-lg font-medium text-white mb-2">
              No businesses yet
            </h3>
            <p className="text-blue-100/90 mb-6">
              Get started by registering your first business.
            </p>
            <Link
              href="/admin/register-business"
              className="inline-block bg-white text-blue-800 px-6 py-2 rounded-lg hover:bg-blue-50 font-semibold"
            >
              Register First Business
            </Link>
          </div>
        )}

        {!error && businesses.length > 0 && (
          <div className="bg-blue-900/60 border border-blue-500/40 rounded-xl shadow-lg overflow-hidden">
            <table className="min-w-full divide-y divide-blue-500/30">
              <thead className="bg-blue-800/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                    Business Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                    Slug
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                    Register
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-blue-900/40 divide-y divide-blue-500/20">
                {businesses.map((business) => (
                  <tr
                    key={business.business_id}
                    className="hover:bg-blue-800/40"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">
                        {business.business_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <code className="text-sm bg-blue-800/60 px-2 py-1 rounded text-blue-200">
                        {business.url_slug}
                      </code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-blue-100">
                        {business.business_type || "—"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          business.status === "active"
                            ? "bg-green-500/30 text-green-100"
                            : "bg-blue-700/50 text-blue-100"
                        }`}
                      >
                        {business.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-200/90">
                      {new Date(business.created_at).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        },
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        href={`/admin/register-user?businessId=${business.business_id}`}
                        className="text-blue-200 hover:text-white hover:underline"
                      >
                        Register User
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedBusiness(business);
                          setShowDeleteModal(true);
                        }}
                        className="text-red-300 hover:text-red-100"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showDeleteModal && selectedBusiness && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-blue-900 border border-blue-500/50 rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-white mb-4">
              Delete Business
            </h3>

            <p className="text-blue-100/90 mb-6">
              Are you sure you want to delete this business?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedBusiness(null);
                  setError("");
                }}
                className="px-4 py-2 border border-blue-400/50 rounded-md text-blue-100 hover:bg-blue-800/60"
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-500 disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Yes, Delete Business"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
