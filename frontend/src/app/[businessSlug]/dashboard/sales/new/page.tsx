"use client";

import { useState, useEffect, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { env } from "@/config/env";

const BACKEND_API_URL = env.BACKEND_API_URL;

interface Product {
  product_id: string;
  name: string;
  price: number;
  stock: number;
  category: string | null;
  sku?: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function NewSalePage() {
  const params = useParams();
  const router = useRouter();
  const businessSlug = params.businessSlug as string;

  const [customerName, setCustomerName] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [amountPaid, setAmountPaid] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const [loading, setLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => {
    return localStorage.getItem("token");
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      const token = getToken();
      const response = await fetch(
        `${BACKEND_API_URL}/api/products?status=active`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setProducts(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setProductsLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (value.trim().length > 0) {
      const results = products.filter(
        (p) =>
          p.name.toLowerCase().includes(value.toLowerCase()) ||
          (p.sku && p.sku.toLowerCase().includes(value.toLowerCase())) ||
          (p.category && p.category.toLowerCase().includes(value.toLowerCase()))
      );
      setSearchResults(results.slice(0, 10));
      setShowSearchResults(true);
    } else {
      setSearchResults([]);
      setShowSearchResults(false);
    }
  };

  const addToCart = (product: Product) => {
    const existingItem = cart.find(
      (item) => item.product.product_id === product.product_id
    );

    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCart(
          cart.map((item) =>
            item.product.product_id === product.product_id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        );
      } else {
        alert(`Only ${product.stock} in stock`);
      }
    } else {
      if (product.stock > 0) {
        setCart([...cart, { product, quantity: 1 }]);
      } else {
        alert("Product out of stock");
      }
    }

    setSearchTerm("");
    setSearchResults([]);
    setShowSearchResults(false);
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    const item = cart.find((item) => item.product.product_id === productId);

    if (!item) return;

    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else if (newQuantity <= item.product.stock) {
      setCart(
        cart.map((item) =>
          item.product.product_id === productId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    } else {
      alert(`Only ${item.product.stock} in stock`);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.product_id !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0
    );
  };

  const calculateBalanceDue = () => {
    const total = calculateTotal();
    const paid = parseFloat(amountPaid) || 0;
    return total - paid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      setError("Customer name is required");
      return;
    }

    if (cart.length === 0) {
      setError("Please add at least one product");
      return;
    }

    const paid = parseFloat(amountPaid) || 0;
    const total = calculateTotal();

    if (paid > total) {
      setError("Amount paid cannot exceed total");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = getToken();

      const response = await fetch(`${BACKEND_API_URL}/api/sales`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customer_name: customerName,
          products: cart.map((item) => ({
            product_id: item.product.product_id,
            quantity: item.quantity,
            price: item.product.price,
          })),
          amount_paid: paid,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create sale");
      }

      router.push(`/${businessSlug}/dashboard/sales`);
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

  const total = calculateTotal();
  const balanceDue = calculateBalanceDue();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-gray-900">New Sale</h1>
            <Link
              href={`/${businessSlug}/dashboard`}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md transition-colors text-sm font-medium"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Add Products
              </h2>

              {productsLoading ? (
                <p className="text-gray-500 text-sm">Loading products...</p>
              ) : products.length === 0 ? (
                <p className="text-gray-500 text-sm">No products available</p>
              ) : (
                <p className="text-gray-500 text-sm mb-2">
                  {products.length} products available
                </p>
              )}

              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  onFocus={() =>
                    searchResults.length > 0 && setShowSearchResults(true)
                  }
                  placeholder="Search by name, SKU, or category..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={productsLoading}
                />

                {showSearchResults && searchResults.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-gray-300 rounded-md shadow-lg max-h-96 overflow-y-auto">
                    {searchResults.map((product) => (
                      <div
                        key={product.product_id}
                        onClick={() => addToCart(product)}
                        className="p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-200 last:border-b-0"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">
                              {product.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {product.sku && `SKU: ${product.sku} • `}
                              {product.category}
                            </p>
                            <p className="text-sm text-gray-500">
                              Stock: {product.stock}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-blue-600">
                              ${Number(product.price).toFixed(2)}
                            </p>
                            <button className="text-sm text-blue-600 hover:text-blue-800 mt-1">
                              + Add
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {showSearchResults &&
                  searchResults.length === 0 &&
                  searchTerm.length > 0 && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-300 rounded-md shadow-lg p-4">
                      <p className="text-gray-500 text-center">
                        No products found
                      </p>
                    </div>
                  )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Cart ({cart.length} items)
              </h2>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No products added yet
                </p>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.product.product_id}
                      className="flex items-center justify-between border-b border-gray-200 pb-4 last:border-b-0"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {item.product.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          ${Number(item.product.price).toFixed(2)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.product_id,
                                item.quantity - 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                          >
                            -
                          </button>
                          <span className="w-12 text-center font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.product_id,
                                item.quantity + 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                          >
                            +
                          </button>
                        </div>

                        <div className="w-24 text-right">
                          <p className="font-semibold text-gray-900">
                            $
                            {(
                              Number(item.product.price) * item.quantity
                            ).toFixed(2)}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            removeFromCart(item.product.product_id)
                          }
                          className="text-red-600 hover:text-red-700"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Summary
              </h2>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="John Doe"
                  />
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount Paid
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>

                <div className="bg-gray-50 p-3 rounded">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">
                      Balance Due:
                    </span>
                    <span
                      className={`font-bold ${
                        balanceDue > 0
                          ? "text-orange-600"
                          : balanceDue < 0
                          ? "text-red-600"
                          : "text-green-600"
                      }`}
                    >
                      ${balanceDue.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || cart.length === 0}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  {loading ? "Processing..." : "Complete Sale"}
                </button>

                <button
                  type="button"
                  onClick={() => router.back()}
                  className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
