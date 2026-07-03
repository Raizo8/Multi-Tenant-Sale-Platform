"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

interface Sale {
  sale_id: string;
  customer_name: string;
  total: number;
  amount_paid: number;
  balance_due: number;
  sale_date: string;
  created_at: string;
}

interface Business {
  business_id: string;
  business_name: string;
  url_slug: string;
}

export default function SaleInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const saleId = params.saleId as string;

  const [sale, setSale] = useState<Sale | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    const businessData = localStorage.getItem("business");

    if (businessData) {
      const business = JSON.parse(businessData);
      setBusiness(business);
    }

    fetchSale();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saleId]);

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const fetchSale = async () => {
    try {
      setLoading(true);
      const token = getToken();

      const response = await fetch(`${BACKEND_API_URL}/api/sales/${saleId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch sale");
      }

      const data = await response.json();
      setSale(data.data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentLoading(true);
    setPaymentError("");

    try {
      const amount = parseFloat(paymentAmount);

      if (isNaN(amount) || amount <= 0) {
        throw new Error("Please enter a valid amount");
      }

      if (sale && amount > Number(sale.balance_due)) {
        throw new Error("Amount exceeds balance due");
      }

      const token = getToken();

      const response = await fetch(
        `${BACKEND_API_URL}/api/sales/${saleId}/payment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ amount }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment failed");
      }

      setSale(data.data);
      setShowPaymentModal(false);
      setPaymentAmount("");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setPaymentError(err.message);
      } else {
        setPaymentError("An unknown error occurred");
      }
    } finally {
      setPaymentLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (amount: number | string) => {
    return `$${Number(amount).toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading invoice...</div>
      </div>
    );
  }

  if (error || !sale) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-600">{error || "Sale not found"}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              ← Back to Sales
            </button>
          </div>
          <div className="flex gap-3">
            {Number(sale.balance_due) > 0 && (
              <button
                onClick={() => setShowPaymentModal(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              >
                Make Payment
              </button>
            )}
            <button
              onClick={handlePrint}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Print Invoice
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          <div className="border-b border-gray-200 pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  INVOICE
                </h1>
                <p className="text-gray-600">
                  Invoice #: {sale.sale_id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              {business && (
                <div className="text-right">
                  <h2 className="text-xl font-bold text-gray-900">
                    {business.business_name}
                  </h2>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">CUSTOMER</p>
              <p className="text-lg font-semibold text-gray-900">
                {sale.customer_name}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-600 mb-1">
                SALE DATE
              </p>
              <p className="text-lg font-semibold text-gray-900">
                {formatDate(sale.sale_date)}
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <div className="space-y-3">
              <div className="flex justify-between text-lg">
                <span className="font-medium text-gray-700">Subtotal:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(sale.total)}
                </span>
              </div>
              <div className="flex justify-between text-lg border-t border-gray-300 pt-3">
                <span className="font-medium text-gray-700">Total:</span>
                <span className="font-bold text-gray-900 text-xl">
                  {formatCurrency(sale.total)}
                </span>
              </div>
              <div className="flex justify-between text-lg">
                <span className="font-medium text-gray-700">Amount Paid:</span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(sale.amount_paid)}
                </span>
              </div>
              <div className="flex justify-between text-lg border-t border-gray-300 pt-3">
                <span className="font-medium text-gray-700">Balance Due:</span>
                <span
                  className={`font-bold text-xl ${
                    Number(sale.balance_due) > 0
                      ? "text-orange-600"
                      : "text-green-600"
                  }`}
                >
                  {formatCurrency(sale.balance_due)}
                </span>
              </div>
            </div>
          </div>

          <div className="text-center mb-6">
            <span
              className={`inline-block px-6 py-3 rounded-full text-lg font-semibold ${
                Number(sale.balance_due) === 0
                  ? "bg-green-100 text-green-800"
                  : "bg-orange-100 text-orange-800"
              }`}
            >
              {Number(sale.balance_due) === 0
                ? "FULLY PAID"
                : "PAYMENT PENDING"}
            </span>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 print:hidden">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Make Payment
            </h3>

            {paymentError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                {paymentError}
              </div>
            )}

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Balance Due:{" "}
                <span className="font-bold text-orange-600">
                  {formatCurrency(sale.balance_due)}
                </span>
              </p>
            </div>

            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Amount *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={Number(sale.balance_due)}
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="0.00"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowPaymentModal(false);
                    setPaymentAmount("");
                    setPaymentError("");
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  disabled={paymentLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
                >
                  {paymentLoading ? "Processing..." : "Make Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
