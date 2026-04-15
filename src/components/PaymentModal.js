"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { paymentAPI } from "@/lib/api";
import toast from "react-hot-toast";

export default function PaymentModal({ order, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleFlutterwavePayment = async () => {
    setLoading(true);
    try {
      // Initialize payment with backend
      const response = await paymentAPI.initializePayment(order.id);

      if (response.data.success) {
        // Redirect to Flutterwave payment page
        window.location.href = response.data.payment_link;
      } else {
        toast.error("Failed to initialize payment");
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Payment initialization failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">💰</div>
          <h2 className="text-2xl font-bold">Complete Payment</h2>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-gray-600">Order Number:</span>
            <span className="font-semibold">{order.order_number}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-600">Total Amount:</span>
            <span className="text-2xl font-bold text-green-600">
              ₦{parseFloat(order.total_amount).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <button
            onClick={handleFlutterwavePayment}
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 transition"
          >
            {loading ? "Processing..." : "Pay with Flutterwave"}
          </button>

          <div className="text-center text-sm text-gray-500">
            <p>Secure payment powered by Flutterwave</p>
            <div className="flex justify-center gap-3 mt-2 text-xs">
              <span>💳 Cards</span>
              <span>📱 USSD</span>
              <span>🏦 Bank Transfer</span>
              <span>📲 Mobile Money</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full text-gray-600 py-2 hover:text-gray-800 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
