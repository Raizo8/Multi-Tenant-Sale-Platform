"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import AIChatbot from "./components/AIChatbot";

import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

interface User {
  user_id: string;
  email: string;
  role: string;
}

interface Business {
  business_id: string;
  business_name: string;
  url_slug: string;
}

interface ProductStats {
  total: number;
  active: number;
  inactive: number;
  lowStock: number;
  outOfStock: number;
}

interface SaleStats {
  total_sales: number;
  total_revenue: number;
  total_balance_due: number;
  sales_count: number;
}

interface DailySummary {
  date: string;
  total_sales: number;
  total_revenue: number;
  sales_count: number;
  pending_balance_today: number;
}

interface RecentSale {
  sale_id: string;
  customer_name: string;
  total: number;
  balance_due: number;
  sale_date: string;
}

interface LowStockProduct {
  product_id: string;
  name: string;
  stock: number;
  price: number;
}

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const businessSlug = params.businessSlug as string;

  const [user] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    const userData = localStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  });

  const [business] = useState<Business | null>(() => {
    if (typeof window === "undefined") return null;
    const businessData = localStorage.getItem("business");
    return businessData ? JSON.parse(businessData) : null;
  });

  const [loading, setLoading] = useState(true);
  const [productStats, setProductStats] = useState<ProductStats | null>(null);
  const [salesStats, setSalesStats] = useState<SaleStats | null>(null);
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [recentSales, setRecentSales] = useState<RecentSale[]>([]);

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const fetchProductStats = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${BACKEND_API_URL}/api/products/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProductStats(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch product stats:", err);
    }
  };

  const fetchSalesStats = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${BACKEND_API_URL}/api/sales/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setSalesStats(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch sales stats:", err);
    }
  };

  const fetchDailySummary = async () => {
    try {
      const token = getToken();
      const response = await fetch(
        `${BACKEND_API_URL}/api/sales/daily-summary`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setDailySummary(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch daily summary:", err);
    }
  };

  const fetchRecentSales = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${BACKEND_API_URL}/api/sales`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setRecentSales(data.data.slice(0, 5));
      }
    } catch (err) {
      console.error("Failed to fetch recent sales:", err);
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      await Promise.all([
        fetchProductStats(),
        fetchSalesStats(),
        fetchDailySummary(),
        fetchRecentSales(),
      ]);
      setLoading(false);
    };

    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessSlug]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("business");
    router.push(`/${businessSlug}/login`);
  };

  const formatCurrency = (amount: number | string | undefined | null) => {
    const n = Number(amount);
    const safe = Number.isFinite(n) ? n : 0;
    const rounded = Math.round((safe + Number.EPSILON) * 100) / 100;
    return `${rounded.toLocaleString("en-US", { maximumFractionDigits: 2 })} $`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  if (!user || !business) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {business.business_name}
              </h1>
              <p className="text-sm text-gray-600">User - {user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {dailySummary && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              📊 Today&apos;s Summary -{" "}
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                    <Image
                      src="/icons/dashboard.svg"
                      alt="dashboard"
                      width={24}
                      height={24}
                    />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      Sales Today
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dailySummary.sales_count}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                    <Image
                      src="/icons/dollar.svg"
                      alt="revenue"
                      width={24}
                      height={24}
                    />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      Revenue Today
                    </p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(dailySummary.total_revenue)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-orange-100 rounded-md p-3">
                    <Image
                      src="/icons/dollar.svg"
                      alt="pending payments"
                      width={24}
                      height={24}
                    />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      Today&apos;s pending payments
                    </p>
                    <p className="text-2xl font-bold text-orange-600">
                      {formatCurrency(dailySummary.pending_balance_today ?? 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <AIChatbot />
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center ">
            <Image
              src="/icons/stats-chart.svg"
              alt="sales"
              width={24}
              height={24}
              className="mr-2"
            />
            Overall Business Stats
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {productStats && (
              <>
                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Products
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {productStats.total}
                  </p>
                  <p className="text-xs text-green-600 mt-2">
                    ✓ {productStats.active} active
                  </p>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Low Stock Alert
                  </p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {productStats.lowStock}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    ⚠️ Need restocking
                  </p>
                </div>
              </>
            )}

            {salesStats && (
              <>
                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Revenue
                  </p>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(salesStats.total_revenue)}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    💰 {salesStats.sales_count} orders
                  </p>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Pending Payments
                  </p>
                  <p className="text-3xl font-bold text-orange-600">
                    {formatCurrency(salesStats.total_balance_due)}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">📋 Balance due</p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              ⚡ Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Link
                href={`/${businessSlug}/dashboard/sales/new`}
                className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all"
              >
                <svg
                  className="h-10 w-10 text-blue-600 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                <span className="text-sm font-semibold text-gray-900">
                  New Sale
                </span>
              </Link>

              <Link
                href={`/${businessSlug}/dashboard/products`}
                className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg hover:from-green-100 hover:to-green-200 transition-all"
              >
                <svg
                  className="h-10 w-10 text-green-600 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
                <span className="text-sm font-semibold text-gray-900">
                  Products
                </span>
              </Link>

              <Link
                href={`/${businessSlug}/dashboard/sales`}
                className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-all"
              >
                <svg
                  className="h-10 w-10 text-purple-600 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                <span className="text-sm font-semibold text-gray-900">
                  View Sales
                </span>
              </Link>

              <button className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg hover:from-yellow-100 hover:to-yellow-200 transition-all opacity-60 cursor-not-allowed">
                <svg
                  className="h-10 w-10 text-yellow-600 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                <span className="text-sm font-semibold text-gray-900">
                  Reports
                </span>
                <span className="text-xs text-gray-500 mt-1">Coming Soon</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                💵 Recent Sales
              </h2>
              <Link
                href={`/${businessSlug}/dashboard/sales`}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All →
              </Link>
            </div>

            {recentSales.length === 0 ? (
              <div className="text-center py-12 flex flex-col items-center justify-center">
                <Image
                  src="/icons/empty-folder.png"
                  alt="no sales"
                  width={100}
                  height={100}
                />
                <p className="text-gray-500 mb-3">No sales yet</p>
                <Link
                  href={`/${businessSlug}/dashboard/sales/new`}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Create your first sale →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSales.map((sale) => (
                  <Link
                    key={sale.sale_id}
                    href={`/${businessSlug}/dashboard/sales/${sale.sale_id}`}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {sale.customer_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(sale.sale_date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(sale.total)}
                      </p>
                      {Number(sale.balance_due) > 0 && (
                        <p className="text-xs text-orange-600 font-medium">
                          Due: {formatCurrency(sale.balance_due)}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
