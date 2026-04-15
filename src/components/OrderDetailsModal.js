"use client";
import {
  FaTimes,
  FaUser,
  FaMapMarkerAlt,
  FaCalendar,
  FaBox,
  FaMoneyBillWave,
  FaClock,
  FaTruck,
} from "react-icons/fa";
import { useAuth } from "@/contexts/AuthContext";

export default function OrderDetailsModal({ order, onClose }) {
  const { user } = useAuth();

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      paid: "bg-blue-100 text-blue-800",
      processing: "bg-purple-100 text-purple-800",
      shipped: "bg-indigo-100 text-indigo-800",
      delivered: "bg-green-100 text-green-800",
      completed: "bg-gray-600 text-white",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <FaClock className="text-yellow-500" />;
      case "paid":
        return <FaMoneyBillWave className="text-blue-500" />;
      case "processing":
        return <FaBox className="text-purple-500" />;
      case "shipped":
        return <FaBox className="text-indigo-500" />;
      case "delivered":
        return <FaBox className="text-green-500" />;
      default:
        return <FaBox className="text-gray-500" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-500 p-4 sm:p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Order Details
              </h2>
              <p className="text-white/80 text-sm mt-1">
                Order #{order.order_number}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition p-2 rounded-full hover:bg-white/10"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Order Status */}
          <div className="mb-6">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2">
                {getStatusIcon(order.status)}
                <span className="font-semibold">Current Status:</span>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}
              >
                {order.status.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Customer Information */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FaUser className="text-green-600" /> Customer Information
            </h3>
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <p>
                <span className="font-medium">Buyer Name:</span>{" "}
                {order.buyer_name}
              </p>
              <p>
                <span className="font-medium">Delivery Address:</span>{" "}
                {order.delivery_address}
              </p>
              {order.notes && (
                <p>
                  <span className="font-medium">Order Notes:</span>{" "}
                  {order.notes}
                </p>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FaBox className="text-green-600" /> Order Items
            </h3>
            <div className="bg-gray-50 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">Product</th>
                    <th className="p-3 text-left">Quantity</th>
                    <th className="p-3 text-left">Unit Price</th>
                    <th className="p-3 text-left">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="p-3">{item.product_name}</td>
                      <td className="p-3">{item.quantity}</td>
                      <td className="p-3">
                        ₦{parseFloat(item.price_at_purchase).toLocaleString()}
                      </td>
                      <td className="p-3">
                        ₦{parseFloat(item.subtotal).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-100">
                  <tr>
                    <td colSpan="3" className="p-3 text-right font-semibold">
                      Total:
                    </td>
                    <td className="p-3 font-bold text-green-600">
                      ₦{parseFloat(order.total_amount).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FaMapMarkerAlt className="text-green-600" /> Delivery Information
            </h3>
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <p>
                <span className="font-medium">Expected Delivery:</span>{" "}
                {order.expected_delivery_date}
              </p>
              {order.actual_delivery_date && (
                <p>
                  <span className="font-medium">Actual Delivery:</span>{" "}
                  {order.actual_delivery_date}
                </p>
              )}
              {order.tracking_number && (
                <p>
                  <span className="font-medium">Tracking Number:</span>{" "}
                  {order.tracking_number}
                </p>
              )}
            </div>
          </div>

          {/* Order Timeline */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <FaCalendar className="text-green-600" /> Order Timeline
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <FaClock className="text-green-600 text-sm" />
                </div>
                <div>
                  <p className="font-medium">Order Placed</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              {order.status !== "pending" && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaMoneyBillWave className="text-blue-600 text-sm" />
                  </div>
                  <div>
                    <p className="font-medium">Payment Confirmed</p>
                    <p className="text-sm text-gray-500">
                      Payment received and order confirmed
                    </p>
                  </div>
                </div>
              )}
              {order.status === "shipped" && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaBox className="text-purple-600 text-sm" />
                  </div>
                  <div>
                    <p className="font-medium">Order Shipped</p>
                    <p className="text-sm text-gray-500">
                      Your order is on the way
                    </p>
                  </div>
                </div>
              )}
              {order.status === "delivered" && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaBox className="text-green-600 text-sm" />
                  </div>
                  <div>
                    <p className="font-medium">Order Delivered</p>
                    <p className="text-sm text-gray-500">
                      Order has been delivered to customer
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Book Delivery Button - ONLY for FARMERS and when order is PAID */}
          {user?.user_type === "farmer" && order.status === "paid" && (
            <div className="mt-6">
              <button
                onClick={() => {
                  window.location.href = `/delivery/book/${order.id}`;
                }}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2 shadow-md"
              >
                <FaTruck className="text-lg" /> Book Delivery
              </button>
              <p className="text-xs text-gray-500 text-center mt-2">
                Book a transport company to deliver this order
              </p>
            </div>
          )}

          {/* Track Delivery Button - Shows for both farmers and buyers if delivery exists */}
          {order.delivery_bookings && order.delivery_bookings.length > 0 && (
            <div className="mt-4">
              <button
                onClick={() => {
                  window.location.href = `/delivery/track/${order.delivery_bookings[0].booking_number}`;
                }}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                <FaTruck /> Track Delivery
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
