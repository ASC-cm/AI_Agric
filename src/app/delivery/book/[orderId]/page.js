"use client";
import { useParams } from "next/navigation";
import DeliveryCalculator from "@/components/DeliveryCalculator";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";

export default function BookDeliveryPage() {
  const { orderId } = useParams();

  return (
    <ProtectedRoute>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link
          href="/farmer/orders"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 mb-6 transition group"
        >
          <FaArrowLeft className="text-sm group-hover:-translate-x-1 transition" />
          <span>Back to Orders</span>
        </Link>
        <DeliveryCalculator
          orderId={orderId}
          onDeliveryBooked={(booking) => {
            window.location.href = `/delivery/track/${booking.booking_number}`;
          }}
        />
      </div>
    </ProtectedRoute>
  );
}
