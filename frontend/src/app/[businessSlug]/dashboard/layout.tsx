"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const params = useParams();
  const businessSlug = params.businessSlug as string;
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const businessData = localStorage.getItem("business");

    if (!token) {
      router.replace(`/${businessSlug}/login`);
      return;
    }

    if (businessData) {
      const business = JSON.parse(businessData);
      if (business.url_slug !== businessSlug) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("business");
        router.replace(`/${businessSlug}/login`);
        return;
      }
    }
    setTimeout(() => {
      setIsCheckingAuth(false);
    }, 1000);
  }, [businessSlug, router]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}
