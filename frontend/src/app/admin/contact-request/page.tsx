"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

interface ContactRequestRow {
  request_id: string;
  full_name: string;
  email: string;
  business_type: string;
  message: string | null;
  created_at: string;
  updated_at: string;
}

export default function AdminContactRequestPage() {
  const [list, setList] = useState<ContactRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selected, setSelected] = useState<ContactRequestRow | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchList = async () => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("adminToken")
          : null;
      if (!token) {
        setError("Please log in as admin.");
        setLoading(false);
        return;
      }
      const response = await fetch(`${BACKEND_API_URL}/api/contact-request`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        setError("Session expired or access denied. Please log in again.");
        setLoading(false);
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const json = await response.json();
      const data = json?.data ?? json;
      setList(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load contact requests",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const handleDelete = async () => {
    if (!selected) return;
    setDeleteLoading(true);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("adminToken")
          : null;
      const response = await fetch(
        `${BACKEND_API_URL}/api/contact-request/${selected.request_id}`,
        {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );
      if (!response.ok) throw new Error("Failed to delete");
      await fetchList();
      setShowDeleteModal(false);
      setSelected(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete contact request",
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
            <h1 className="text-2xl font-bold text-white">Contact Requests</h1>
            <Link
              href="/admin"
              className="bg-white text-blue-800 px-4 py-2 rounded-lg hover:bg-blue-50 text-sm font-semibold"
            >
              Back to Dashboard
            </Link>
          </div>
          <p className="text-blue-100/90 text-sm">
            Total contact requests — {list.length}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-400/50 text-red-100 p-4 mb-6 rounded-lg">
            <p>{error}</p>
          </div>
        )}

        {!error && list.length === 0 && (
          <div className="bg-blue-900/60 border border-blue-500/40 rounded-xl shadow-lg p-12 text-center">
            <h3 className="text-lg font-medium text-white mb-2">
              No contact requests yet
            </h3>
          </div>
        )}

        {!error && list.length > 0 && (
          <div className="bg-blue-900/60 border border-blue-500/40 rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-blue-500/30">
                <thead className="bg-blue-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                      Business Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                      Message
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-blue-900/40 divide-y divide-blue-500/20">
                  {list.map((row) => (
                    <tr key={row.request_id} className="hover:bg-blue-800/40">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">
                          {row.full_name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <a
                          href={`mailto:${row.email}`}
                          className="text-sm text-blue-200 hover:text-white"
                        >
                          {row.email}
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-blue-100">
                          {row.business_type}
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <div
                          className="text-sm text-blue-200/90 truncate"
                          title={row.message ?? undefined}
                        >
                          {row.message || "—"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-200/90">
                        {new Date(row.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(row);
                            setShowDeleteModal(true);
                          }}
                          className="text-red-300 hover:text-red-100 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showDeleteModal && selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-blue-900 border border-blue-500/50 rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-white mb-4">
              Delete contact request
            </h3>
            <p className="text-blue-100/90 mb-6">
              Remove the request from {selected.email}? This cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelected(null);
                  setError("");
                }}
                className="px-4 py-2 border border-blue-400/50 rounded-md text-blue-100 hover:bg-blue-800/60"
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-500 disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
