"use client";
import { useState, useEffect } from "react";
import { orderAPI, disputeAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import ChatBox from "@/components/ChatBox";
import {
  FaShoppingBag,
  FaTractor,
  FaMoneyBillWave,
  FaClock,
  FaCheckCircle,
  FaTruck,
  FaBox,
  FaComment,
  FaExclamationTriangle,
  FaTimes,
  FaStar,
} from "react-icons/fa";
import toast from "react-hot-toast";

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeData, setDisputeData] = useState({
    orderId: null,
    reason: "quality",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAll();
      const ordersData = res.data.results || res.data || [];
      console.log("Fetched orders:", ordersData);
      setOrders(ordersData);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const createDispute = async () => {
    if (!disputeData.description.trim()) {
      toast.error("Please provide a description");
      return;
    }

    setSubmitting(true);
    try {
      await disputeAPI.create({
        order_id: disputeData.orderId,
        reason: disputeData.reason,
        description: disputeData.description,
      });
      toast.success("Dispute created successfully! We'll review it shortly.");
      setShowDisputeModal(false);
      setDisputeData({ orderId: null, reason: "quality", description: "" });
    } catch (error) {
      console.error("Error creating dispute:", error);
      toast.error("Failed to create dispute. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelivery = async (orderId) => {
    if (confirm("Confirm delivery? Payment will be released to the farmer.")) {
      try {
        await orderAPI.updateStatus(orderId, "completed");
        toast.success("Delivery confirmed! Payment released to farmer.");
        fetchOrders();
      } catch (error) {
        toast.error("Failed to confirm delivery");
      }
    }
  };

  const openChat = (order) => {
    console.log("Opening chat for order:", order);
    // The farmer_id might be in different places
    const farmerId = order.farmer || order.farmer_id || order.farmer?.id;
    if (!farmerId) {
      toast.error("Unable to start chat: Farmer information missing");
      return;
    }
    setSelectedOrder({
      ...order,
      farmer_id: farmerId,
    });
    setShowChat(true);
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
        return <FaTruck className="text-indigo-500" />;
      case "delivered":
        return <FaCheckCircle className="text-green-500" />;
      case "completed":
        return <FaStar className="text-green-600" />;
      default:
        return <FaBox className="text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      paid: "bg-blue-100 text-blue-800",
      processing: "bg-purple-100 text-purple-800",
      shipped: "bg-indigo-100 text-indigo-800",
      delivered: "bg-green-100 text-green-800",
      completed: "bg-green-600 text-white",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    totalSpent: orders.reduce(
      (sum, o) => sum + parseFloat(o.total_amount || 0),
      0,
    ),
  };

  return (
    <ProtectedRoute allowedTypes={["buyer"]}>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              My Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Track your orders and manage your purchases
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Total Orders</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.total}
                  </p>
                </div>
                <FaShoppingBag className="text-3xl text-green-100" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {stats.pending}
                  </p>
                </div>
                <FaClock className="text-3xl text-yellow-100" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">On the Way</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {stats.shipped}
                  </p>
                </div>
                <FaTruck className="text-3xl text-indigo-100" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Total Spent</p>
                  <p className="text-xl font-bold text-green-600">
                    ₦{stats.totalSpent.toLocaleString()}
                  </p>
                </div>
                <FaMoneyBillWave className="text-3xl text-green-100" />
              </div>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 sm:p-6 border-b bg-gradient-to-r from-green-50 to-white">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                My Orders ({stats.total})
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                View and track all your orders
              </p>
            </div>

            {loading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center">
                <FaShoppingBag className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No orders yet</p>
                <button
                  onClick={() => (window.location.href = "/marketplace")}
                  className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-4 text-left text-sm font-semibold text-gray-600">
                        Order ID
                      </th>
                      <th className="p-4 text-left text-sm font-semibold text-gray-600">
                        Farmer
                      </th>
                      <th className="p-4 text-left text-sm font-semibold text-gray-600">
                        Amount
                      </th>
                      <th className="p-4 text-left text-sm font-semibold text-gray-600">
                        Date
                      </th>
                      <th className="p-4 text-left text-sm font-semibold text-gray-600">
                        Status
                      </th>
                      <th className="p-4 text-left text-sm font-semibold text-gray-600">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      // Get farmer ID from order object (check multiple possible locations)
                      const farmerId =
                        order.farmer || order.farmer_id || order.farmer?.id;
                      console.log(`Order ${order.id}: farmerId =`, farmerId);

                      return (
                        <tr
                          key={order.id}
                          className="border-t hover:bg-gray-50 transition"
                        >
                          <td className="p-4">
                            <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                              {order.order_number?.slice(-8)}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <FaTractor className="text-gray-400" />
                              <span className="font-medium">
                                {order.farmer_name || "Farmer"}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="font-bold text-green-600">
                              ₦{parseFloat(order.total_amount).toLocaleString()}
                            </span>
                          </td>
                          <td className="p-4 text-gray-600">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              {getStatusIcon(order.status)}
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.status)}`}
                              >
                                {order.status.toUpperCase()}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => openChat(order)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition"
                              >
                                <FaComment size={12} /> Chat
                              </button>
                              {order.status === "delivered" && (
                                <button
                                  onClick={() => confirmDelivery(order.id)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition"
                                >
                                  <FaCheckCircle size={12} /> Confirm
                                </button>
                              )}
                              {order.status !== "delivered" &&
                                order.status !== "completed" &&
                                order.status !== "cancelled" && (
                                  <button
                                    onClick={() => {
                                      setDisputeData({
                                        orderId: order.id,
                                        reason: "quality",
                                        description: "",
                                      });
                                      setShowDisputeModal(true);
                                    }}
                                    className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition"
                                  >
                                    <FaExclamationTriangle size={12} /> Dispute
                                  </button>
                                )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Chat Modal */}
        {showChat && selectedOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl h-[600px] max-h-[90vh] overflow-hidden flex flex-col">
              <div className="flex justify-between items-center p-4 border-b bg-gradient-to-r from-green-600 to-green-500">
                <div className="flex items-center gap-2">
                  <FaComment className="text-white" />
                  <h3 className="text-lg font-semibold text-white">
                    Chat with {selectedOrder.farmer_name || "Farmer"}
                  </h3>
                </div>
                <button
                  onClick={() => setShowChat(false)}
                  className="text-white/80 hover:text-white transition"
                >
                  <FaTimes />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <ChatBox
                  receiverId={selectedOrder.farmer_id}
                  orderId={selectedOrder.id}
                  onClose={() => setShowChat(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Dispute Modal */}
        {showDisputeModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-red-500 p-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <FaExclamationTriangle className="text-white" />
                    <h3 className="text-lg font-semibold text-white">
                      File a Dispute
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowDisputeModal(false)}
                    className="text-white/80 hover:text-white transition"
                  >
                    <FaTimes />
                  </button>
                </div>
                <p className="text-white/80 text-sm mt-1">
                  Please provide details about the issue
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Dispute *
                  </label>
                  <select
                    value={disputeData.reason}
                    onChange={(e) =>
                      setDisputeData({ ...disputeData, reason: e.target.value })
                    }
                    className="w-full border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="quality">Quality Issue</option>
                    <option value="quantity">Quantity Mismatch</option>
                    <option value="delivery">Delivery Problem</option>
                    <option value="payment">Payment Issue</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    rows="4"
                    value={disputeData.description}
                    onChange={(e) =>
                      setDisputeData({
                        ...disputeData,
                        description: e.target.value,
                      })
                    }
                    placeholder="Please describe the issue in detail..."
                    className="w-full border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  />
                </div>

                <div className="bg-yellow-50 rounded-xl p-3">
                  <p className="text-xs text-yellow-800">
                    Our team will review your dispute within 24-48 hours and get
                    back to you.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={createDispute}
                    disabled={submitting || !disputeData.description.trim()}
                    className="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-semibold hover:bg-red-700 transition disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Dispute"}
                  </button>
                  <button
                    onClick={() => setShowDisputeModal(false)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-semibold hover:bg-gray-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
