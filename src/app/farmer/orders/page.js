"use client";
import { useState, useEffect } from "react";
import { orderAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import OrderDetailsModal from "@/components/OrderDetailsModal";
import Link from "next/link";
import { FaEye, FaTruck } from "react-icons/fa";
import toast from "react-hot-toast";

export default function FarmerOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await orderAPI.getAll();
      setOrders(res.data.results || res.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      toast.success(`Order ${status}`);
      fetchOrders();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      paid: "bg-blue-100 text-blue-800",
      processing: "bg-purple-100 text-purple-800",
      shipped: "bg-indigo-100 text-indigo-800",
      delivered: "bg-green-100 text-green-800",
      completed: "bg-green-600 text-white",
      cancelled: "bg-red-100 text-red-800",
      disputed: "bg-orange-100 text-orange-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  if (loading) {
    return <div className="text-center py-12">Loading orders...</div>;
  }

  return (
    <ProtectedRoute allowedTypes={["farmer"]}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Orders Received</h1>
        <p className="text-gray-600 mb-6">Manage orders from customers</p>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600 mb-4">No orders received yet.</p>
            <Link
              href="/marketplace"
              className="bg-green-600 text-white px-6 py-2 rounded-lg inline-block"
            >
              Continue Selling
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4 flex-wrap gap-3">
                  <div>
                    <h3 className="font-semibold text-lg">
                      Order #{order.order_number}
                    </h3>
                    <p className="text-sm text-gray-500">
                      From: {order.buyer_name} |{" "}
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}
                  >
                    {order.status.toUpperCase()}
                  </span>
                </div>

                <div className="border-t pt-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Buyer:</span>{" "}
                        {order.buyer_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Delivery:</span>{" "}
                        {order.expected_delivery_date}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Items:</span>{" "}
                        {order.items?.length || 0} products
                      </p>
                      <p className="text-2xl font-bold text-green-600">
                        ₦{parseFloat(order.total_amount).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2 justify-end items-center flex-wrap">
                      {/* Status Update Dropdown */}
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value)
                        }
                        className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="completed">Completed</option>
                      </select>

                      {/* View Details Button */}
                      <button
                        onClick={() => viewOrderDetails(order)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition flex items-center gap-2"
                      >
                        <FaEye /> View
                      </button>

                      {/* Book Delivery Button - ONLY for paid orders */}
                      {order.status === "paid" && (
                        <button
                          onClick={() => {
                            window.location.href = `/delivery/book/${order.id}`;
                          }}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition flex items-center gap-2"
                        >
                          <FaTruck /> Book Delivery
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Order Details Modal */}
        {showModal && selectedOrder && (
          <OrderDetailsModal
            order={selectedOrder}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
