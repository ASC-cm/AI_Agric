"use client";
import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({ children, allowedTypes = [] }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (
        allowedTypes.length > 0 &&
        !allowedTypes.includes(user.user_type)
      ) {
        router.push("/");
      }
    }
  }, [user, loading, router, allowedTypes]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (allowedTypes.length > 0 && !allowedTypes.includes(user.user_type)) {
    return null;
  }

  return children;
}
