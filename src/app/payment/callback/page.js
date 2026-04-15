"use client";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { paymentAPI } from "@/lib/api";
import toast from "react-hot-toast";

export default function PaymentCallback() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState("processing");
  const [message, setMessage] = useState("Verifying your payment...");

  useEffect(() => {
    const transactionId = searchParams.get("transaction_id");
    const txRef = searchParams.get("tx_ref");
    const statusParam = searchParams.get("status");

    const verifyPayment = async () => {
      if (statusParam === "successful" && transactionId) {
        try {
          const response = await paymentAPI.verifyPayment(transactionId, txRef);
          if (response.data.success) {
            setStatus("success");
            setMessage("Payment successful! Your order is being processed.");
            toast.success("Payment successful!");
            setTimeout(() => {
              router.push("/buyer/orders");
            }, 3000);
          } else {
            setStatus("failed");
            setMessage("Payment verification failed. Please contact support.");
          }
        } catch (error) {
          setStatus("failed");
          setMessage("Error verifying payment. Please contact support.");
        }
      } else {
        setStatus("failed");
        setMessage("Payment was not successful. Please try again.");
      }
    };

    verifyPayment();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-center">
        {status === "processing" && (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold mb-2">Processing Payment</h2>
            <p className="text-gray-600">{message}</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              Payment Successful!
            </h2>
            <p className="text-gray-600 mb-4">{message}</p>
            <button
              onClick={() => router.push("/orders")}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              View My Orders
            </button>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-red-600 mb-2">
              Payment Failed
            </h2>
            <p className="text-gray-600 mb-4">{message}</p>
            <button
              onClick={() => router.push("/marketplace")}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 mr-2"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => router.back()}
              className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400"
            >
              Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
