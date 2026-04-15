"use client";
import { useParams } from "next/navigation";
import DeliveryTracker from "@/components/DeliveryTracker";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";

export default function TrackDeliveryPage() {
  const { bookingNumber } = useParams();

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 mb-6 transition group"
        >
          <FaArrowLeft className="text-sm group-hover:-translate-x-1 transition" />
          <span>Back to Orders</span>
        </Link>
        <DeliveryTracker bookingNumber={bookingNumber} />
      </div>
    </ProtectedRoute>
  );
}
