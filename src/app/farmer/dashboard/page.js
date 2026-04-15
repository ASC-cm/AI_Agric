"use client";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import ChatBox from "@/components/ChatBox";
import OrderDetailsModal from "@/components/OrderDetailsModal";
import {
  FaPlus,
  FaTrash,
  FaImage,
  FaTimes,
  FaSync,
  FaEdit,
  FaTractor,
  FaBox,
  FaMoneyBillWave,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaWeightHanging,
  FaShoppingBag,
  FaComment,
  FaGavel,
  FaCheckCircle,
  FaClock,
  FaEye,
  FaTruck,
  FaStar,
  FaChartLine,
  FaUsers,
  FaStore,
  FaLeaf,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [disputeResponse, setDisputeResponse] = useState("");
  const [resolving, setResolving] = useState(false);
  const [activeTab, setActiveTab] = useState("products");
  const fileInputRef = useRef(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    quantity_available: "",
    unit: "kg",
    quality_grade: "standard",
    location: "",
    harvest_date: "",
  });

  const [editProductData, setEditProductData] = useState({
    name: "",
    description: "",
    price: "",
    quantity_available: "",
    unit: "kg",
    quality_grade: "standard",
    location: "",
    harvest_date: "",
    is_available: true,
  });

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    fetchDisputes();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/api/products/", {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : data.results || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products");
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/api/orders/", {
        headers: { Authorization: `Token ${token}` },
      });
      const data = await response.json();
      setOrders(Array.isArray(data) ? data : data.results || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const fetchDisputes = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/api/disputes/", {
        headers: { Authorization: `Token ${token}` },
      });
      const data = await response.json();
      setDisputes(Array.isArray(data) ? data : data.results || []);
    } catch (error) {
      console.error("Error fetching disputes:", error);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", newProduct.name);
      formData.append("description", newProduct.description);
      formData.append("price", newProduct.price);
      formData.append("quantity_available", newProduct.quantity_available);
      formData.append("unit", newProduct.unit);
      formData.append("quality_grade", newProduct.quality_grade);
      formData.append("location", newProduct.location);
      formData.append("harvest_date", newProduct.harvest_date);
      if (selectedImage) formData.append("image", selectedImage);

      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/api/products/", {
        method: "POST",
        headers: { Authorization: `Token ${token}` },
        body: formData,
      });

      if (response.ok) {
        toast.success("Product added successfully!");
        setShowAddProduct(false);
        setNewProduct({
          name: "",
          description: "",
          price: "",
          quantity_available: "",
          unit: "kg",
          quality_grade: "standard",
          location: "",
          harvest_date: "",
        });
        setSelectedImage(null);
        setImagePreview(null);
        await fetchProducts();
      } else {
        const responseData = await response.json();
        toast.error(responseData.error || "Failed to add product");
      }
    } catch (error) {
      console.error("Error adding product:", error);
      toast.error("Error adding product");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setEditProductData({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity_available: product.quantity_available,
      unit: product.unit,
      quality_grade: product.quality_grade,
      location: product.location,
      harvest_date: product.harvest_date,
      is_available: product.is_available,
    });
    setSelectedImage(null);
    setImagePreview(null);
    setShowEditProduct(true);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", editProductData.name);
      formData.append("description", editProductData.description);
      formData.append("price", editProductData.price);
      formData.append("quantity_available", editProductData.quantity_available);
      formData.append("unit", editProductData.unit);
      formData.append("quality_grade", editProductData.quality_grade);
      formData.append("location", editProductData.location);
      formData.append("harvest_date", editProductData.harvest_date);
      formData.append("is_available", editProductData.is_available);
      if (selectedImage) formData.append("image", selectedImage);

      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${editingProduct.id}/`,
        {
          method: "PUT",
          headers: { Authorization: `Token ${token}` },
          body: formData,
        },
      );

      if (response.ok) {
        toast.success("Product updated successfully!");
        setShowEditProduct(false);
        setEditingProduct(null);
        setSelectedImage(null);
        setImagePreview(null);
        await fetchProducts();
      } else {
        const responseData = await response.json();
        toast.error(responseData.error || "Failed to update product");
      }
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error("Error updating product");
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (productId) => {
    if (confirm("Delete this product?")) {
      try {
        const token = localStorage.getItem("token");
        await fetch(`http://127.0.0.1:8000/api/products/${productId}/`, {
          method: "DELETE",
          headers: { Authorization: `Token ${token}` },
        });
        toast.success("Product deleted");
        await fetchProducts();
      } catch (error) {
        toast.error("Delete failed");
      }
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(
        `http://127.0.0.1:8000/api/orders/${orderId}/update_status/`,
        {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );
      toast.success(`Order ${status}`);
      fetchOrders();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const resolveDispute = async (disputeId, resolution) => {
    setResolving(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://127.0.0.1:8000/api/disputes/${disputeId}/resolve/`,
        {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ resolution, status: "resolved" }),
        },
      );

      if (response.ok) {
        toast.success("Dispute resolved successfully!");
        setShowDisputeModal(false);
        setDisputeResponse("");
        fetchDisputes();
      } else {
        toast.error("Failed to resolve dispute");
      }
    } catch (error) {
      console.error("Error resolving dispute:", error);
      toast.error("Failed to resolve dispute");
    } finally {
      setResolving(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;
    return `http://127.0.0.1:8000/media/${imagePath}`;
  };

  const toggleAvailability = async (product) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${product.id}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ is_available: !product.is_available }),
        },
      );
      if (response.ok) {
        toast.success(
          `Product ${!product.is_available ? "available" : "unavailable"}`,
        );
        await fetchProducts();
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-amber-100 text-amber-800",
      paid: "bg-blue-100 text-blue-800",
      processing: "bg-purple-100 text-purple-800",
      shipped: "bg-indigo-100 text-indigo-800",
      delivered: "bg-emerald-100 text-emerald-800",
      completed: "bg-green-600 text-white",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getDisputeStatusColor = (status) => {
    const colors = {
      open: "bg-rose-100 text-rose-800",
      investigating: "bg-amber-100 text-amber-800",
      resolved: "bg-emerald-100 text-emerald-800",
      closed: "bg-gray-100 text-gray-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const openChat = (order) => {
    const buyerId = order.buyer || order.buyer_id || order.buyer?.id;
    if (!buyerId) {
      toast.error("Unable to start chat: Buyer information missing");
      return;
    }
    setSelectedOrder({ ...order, buyer_id: buyerId });
    setShowChat(true);
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      icon: FaBox,
      color: "from-emerald-500 to-teal-500",
      bgColor: "bg-emerald-50",
    },
    {
      title: "Total Orders",
      value: orders.length,
      icon: FaShoppingBag,
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-50",
    },
    {
      title: "Active Disputes",
      value: disputes.filter((d) => d.status !== "resolved").length,
      icon: FaGavel,
      color: "from-rose-500 to-red-500",
      bgColor: "bg-rose-50",
    },
    {
      title: "Total Revenue",
      value: `₦${orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0).toLocaleString()}`,
      icon: FaMoneyBillWave,
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <ProtectedRoute allowedTypes={["farmer"]}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Welcome Banner */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-6 mb-8 text-white shadow-xl"
          >
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Welcome back, {user?.username}!
                </h1>
                <p className="text-green-100 mt-1">
                  Manage your farm products, track orders, and grow your
                  business
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={fetchProducts}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur px-4 py-2 rounded-xl flex items-center gap-2 transition"
                >
                  <FaSync className="text-sm" /> Refresh
                </button>
                <button
                  onClick={() => setShowAddProduct(true)}
                  className="bg-white text-green-600 hover:bg-gray-100 px-4 py-2 rounded-xl flex items-center gap-2 font-semibold transition shadow-lg"
                >
                  <FaPlus className="text-sm" /> Add Product
                </button>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`${stat.bgColor} rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs sm:text-sm">
                      {stat.title}
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-800 mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`bg-gradient-to-r ${stat.color} p-3 rounded-xl text-white shadow-lg`}
                  >
                    <stat.icon className="text-lg sm:text-xl" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mb-6 border-b border-gray-200">
            {[
              {
                id: "products",
                label: "Products",
                icon: FaBox,
                count: products.length,
              },
              {
                id: "orders",
                label: "Orders",
                icon: FaShoppingBag,
                count: orders.length,
              },
              {
                id: "disputes",
                label: "Disputes",
                icon: FaGavel,
                count: disputes.length,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-t-lg font-medium transition-all duration-200 ${activeTab === tab.id ? "bg-white text-green-600 border-b-2 border-green-600 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}
              >
                <tab.icon className="text-sm sm:text-base" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs ${activeTab === tab.id ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Products Tab */}
          {activeTab === "products" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100"
            >
              <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-white">
                <h2 className="text-lg font-semibold text-gray-800">
                  My Products
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Manage your product inventory
                </p>
              </div>
              <div className="overflow-x-auto">
                {products.length === 0 ? (
                  <div className="p-12 text-center">
                    <FaBox className="text-5xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">
                      No products yet. Click "Add Product" to get started.
                    </p>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Image
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Product
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Price
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Quantity
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Status
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product, idx) => (
                        <motion.tr
                          key={product.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="border-t hover:bg-gray-50 transition"
                        >
                          <td className="p-3">
                            {product.images?.[0] ? (
                              <img
                                src={getImageUrl(product.images[0])}
                                alt={product.name}
                                className="w-10 h-10 object-cover rounded-lg shadow-sm"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <FaImage className="text-gray-400" />
                              </div>
                            )}
                          </td>
                          <td className="p-3 font-medium text-gray-800">
                            {product.name}
                          </td>
                          <td className="p-3 font-semibold text-green-600">
                            ₦{parseFloat(product.price).toLocaleString()}
                          </td>
                          <td className="p-3 text-gray-600">
                            {product.quantity_available} {product.unit}
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => toggleAvailability(product)}
                              className={`px-2 py-1 rounded-full text-xs font-semibold transition ${product.is_available ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-rose-100 text-rose-700 hover:bg-rose-200"}`}
                            >
                              {product.is_available
                                ? "In Stock"
                                : "Out of Stock"}
                            </button>
                          </td>
                          <td className="p-3">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditClick(product)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              >
                                <FaEdit />
                              </button>
                              <button
                                onClick={() => deleteProduct(product.id)}
                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100"
            >
              <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-white">
                <h2 className="text-lg font-semibold text-gray-800">Orders</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Track and manage customer orders
                </p>
              </div>
              <div className="overflow-x-auto">
                {orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <FaShoppingBag className="text-5xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">
                      No orders yet. When customers order, they'll appear here.
                    </p>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Order #
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Buyer
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Amount
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Date
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Status
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order, idx) => (
                        <motion.tr
                          key={order.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="border-t hover:bg-gray-50 transition"
                        >
                          <td className="p-3 font-mono text-sm text-gray-600">
                            {order.order_number?.slice(-8)}
                          </td>
                          <td className="p-3 font-medium text-gray-800">
                            {order.buyer_name}
                          </td>
                          <td className="p-3 font-semibold text-green-600">
                            ₦{parseFloat(order.total_amount).toLocaleString()}
                          </td>
                          <td className="p-3 text-gray-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}
                            >
                              {order.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex gap-2 flex-wrap">
                              <button
                                onClick={() => viewOrderDetails(order)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition shadow-sm"
                              >
                                <FaEye size={12} /> View
                              </button>
                              <button
                                onClick={() => openChat(order)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition shadow-sm"
                              >
                                <FaComment size={12} /> Chat
                              </button>
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  updateOrderStatus(order.id, e.target.value)
                                }
                                className="border rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                              >
                                <option value="pending">Pending</option>
                                <option value="paid">Paid</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="completed">Completed</option>
                              </select>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          )}

          {/* Disputes Tab */}
          {activeTab === "disputes" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100"
            >
              <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-white">
                <h2 className="text-lg font-semibold text-gray-800">
                  Disputes
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Resolve customer disputes professionally
                </p>
              </div>
              <div className="overflow-x-auto">
                {disputes.length === 0 ? (
                  <div className="p-12 text-center">
                    <FaGavel className="text-5xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">
                      No disputes filed. Great job!
                    </p>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Order #
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Reason
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Description
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Status
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {disputes.map((dispute, idx) => (
                        <motion.tr
                          key={dispute.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="border-t hover:bg-gray-50 transition"
                        >
                          <td className="p-3 font-mono text-sm text-gray-600">
                            {dispute.order_id}
                          </td>
                          <td className="p-3 capitalize">
                            <span className="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                              {dispute.reason}
                            </span>
                          </td>
                          <td className="p-3 text-gray-600 max-w-xs truncate">
                            {dispute.description}
                          </td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${getDisputeStatusColor(dispute.status)}`}
                            >
                              {dispute.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3">
                            {dispute.status !== "resolved" && (
                              <button
                                onClick={() => {
                                  setSelectedDispute(dispute);
                                  setShowDisputeModal(true);
                                }}
                                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 transition shadow-sm"
                              >
                                <FaCheckCircle size={12} /> Resolve
                              </button>
                            )}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {showOrderDetails && selectedOrder && (
          <OrderDetailsModal
            order={selectedOrder}
            onClose={() => setShowOrderDetails(false)}
          />
        )}
      </AnimatePresence>

      {/* Chat Modal */}
      <AnimatePresence>
        {showChat && selectedOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-2xl h-[600px] max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="flex justify-between items-center p-4 border-b bg-gradient-to-r from-blue-600 to-blue-500">
                <div className="flex items-center gap-2">
                  <FaComment className="text-white" />
                  <h3 className="text-lg font-semibold text-white">
                    Chat with {selectedOrder.buyer_name || "Buyer"}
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
                  receiverId={selectedOrder.buyer_id}
                  orderId={selectedOrder.id}
                  onClose={() => setShowChat(false)}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Resolve Dispute Modal */}
      <AnimatePresence>
        {showDisputeModal && selectedDispute && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="bg-gradient-to-r from-emerald-600 to-green-600 p-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <FaGavel className="text-white" />
                    <h3 className="text-lg font-semibold text-white">
                      Resolve Dispute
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
                  Order #{selectedDispute.order_id}
                </p>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-rose-50 rounded-xl p-3 border border-rose-100">
                  <p className="text-sm font-semibold text-rose-800">
                    Issue: {selectedDispute.reason?.toUpperCase()}
                  </p>
                  <p className="text-sm text-rose-600 mt-1">
                    {selectedDispute.description}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Resolution *
                  </label>
                  <textarea
                    rows="4"
                    value={disputeResponse}
                    onChange={(e) => setDisputeResponse(e.target.value)}
                    placeholder="Explain how you will resolve this issue..."
                    className="w-full border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() =>
                      resolveDispute(selectedDispute.id, disputeResponse)
                    }
                    disabled={resolving || !disputeResponse.trim()}
                    className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                  >
                    {resolving ? "Resolving..." : "Submit Resolution"}
                  </button>
                  <button
                    onClick={() => setShowDisputeModal(false)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-semibold hover:bg-gray-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Product Modal - FULLY RESPONSIVE */}
      <AnimatePresence>
        {showAddProduct && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-[95%] sm:max-w-lg mx-auto my-4 shadow-2xl"
            >
              <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center rounded-t-2xl">
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">
                  Add New Product
                </h2>
                <button
                  onClick={() => setShowAddProduct(false)}
                  className="text-gray-400 hover:text-gray-600 transition p-2 rounded-full hover:bg-gray-100"
                >
                  <FaTimes className="text-base sm:text-lg md:text-xl" />
                </button>
              </div>
              <form
                onSubmit={handleAddProduct}
                className="p-4 sm:p-6 space-y-3 sm:space-y-4 max-h-[70vh] sm:max-h-[75vh] overflow-y-auto"
              >
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-3 sm:p-4 text-center hover:border-emerald-500 transition">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    id="productImage"
                  />
                  <label
                    htmlFor="productImage"
                    className="cursor-pointer block"
                  >
                    {imagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-h-28 sm:max-h-40 mx-auto rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 hover:bg-rose-600 transition"
                        >
                          <FaTimes size={12} />
                        </button>
                      </div>
                    ) : (
                      <div className="text-gray-500 py-2 sm:py-4">
                        <FaImage className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
                        <p className="mt-1 sm:mt-2 text-xs sm:text-sm">
                          Click to upload product image
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          PNG, JPG up to 5MB
                        </p>
                      </div>
                    )}
                  </label>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <input
                    type="text"
                    placeholder="Product Name"
                    required
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                  />
                  <textarea
                    placeholder="Description"
                    required
                    rows="3"
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        description: e.target.value,
                      })
                    }
                  />
                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <input
                      type="number"
                      placeholder="Price (₦)"
                      required
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, price: e.target.value })
                      }
                    />
                    <input
                      type="number"
                      placeholder="Quantity"
                      required
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          quantity_available: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <select
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, unit: e.target.value })
                      }
                    >
                      <option value="kg">Kilogram (kg)</option>
                      <option value="g">Gram (g)</option>
                      <option value="piece">Piece</option>
                      <option value="bunch">Bunch</option>
                      <option value="bag">Bag (50kg)</option>
                      <option value="basket">Basket</option>
                    </select>
                    <select
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          quality_grade: e.target.value,
                        })
                      }
                    >
                      <option value="premium">Premium - Grade A</option>
                      <option value="standard">Standard - Grade B</option>
                      <option value="economy">Economy - Grade C</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Location"
                    required
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, location: e.target.value })
                    }
                  />
                  <input
                    type="date"
                    required
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        harvest_date: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="flex gap-3 pt-2 sm:pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-emerald-600 text-white py-2 sm:py-2.5 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50 text-sm sm:text-base"
                  >
                    {loading ? "Adding..." : "Add Product"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2 sm:py-2.5 rounded-xl font-semibold hover:bg-gray-200 transition text-sm sm:text-base"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Product Modal - FULLY RESPONSIVE */}
      <AnimatePresence>
        {showEditProduct && editingProduct && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-[95%] sm:max-w-lg mx-auto my-4 shadow-2xl"
            >
              <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center rounded-t-2xl">
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">
                  Edit Product
                </h2>
                <button
                  onClick={() => setShowEditProduct(false)}
                  className="text-gray-400 hover:text-gray-600 transition p-2 rounded-full hover:bg-gray-100"
                >
                  <FaTimes className="text-base sm:text-lg md:text-xl" />
                </button>
              </div>
              <form
                onSubmit={handleUpdateProduct}
                className="p-4 sm:p-6 space-y-3 sm:space-y-4 max-h-[70vh] sm:max-h-[75vh] overflow-y-auto"
              >
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-3 sm:p-4 text-center hover:border-emerald-500 transition">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    id="editProductImage"
                  />
                  <label
                    htmlFor="editProductImage"
                    className="cursor-pointer block"
                  >
                    {imagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-h-28 sm:max-h-40 mx-auto rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 hover:bg-rose-600 transition"
                        >
                          <FaTimes size={12} />
                        </button>
                      </div>
                    ) : editingProduct.images?.[0] ? (
                      <img
                        src={getImageUrl(editingProduct.images[0])}
                        alt="Current"
                        className="max-h-28 sm:max-h-40 mx-auto rounded-lg"
                      />
                    ) : (
                      <div className="text-gray-500 py-2 sm:py-4">
                        <FaImage className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
                        <p className="mt-1 sm:mt-2 text-xs sm:text-sm">
                          Click to change image
                        </p>
                      </div>
                    )}
                  </label>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <input
                    type="text"
                    placeholder="Product Name"
                    required
                    value={editProductData.name}
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    onChange={(e) =>
                      setEditProductData({
                        ...editProductData,
                        name: e.target.value,
                      })
                    }
                  />
                  <textarea
                    placeholder="Description"
                    required
                    rows="3"
                    value={editProductData.description}
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    onChange={(e) =>
                      setEditProductData({
                        ...editProductData,
                        description: e.target.value,
                      })
                    }
                  />
                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <input
                      type="number"
                      placeholder="Price (₦)"
                      required
                      value={editProductData.price}
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      onChange={(e) =>
                        setEditProductData({
                          ...editProductData,
                          price: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      placeholder="Quantity"
                      required
                      value={editProductData.quantity_available}
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      onChange={(e) =>
                        setEditProductData({
                          ...editProductData,
                          quantity_available: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <select
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      value={editProductData.unit}
                      onChange={(e) =>
                        setEditProductData({
                          ...editProductData,
                          unit: e.target.value,
                        })
                      }
                    >
                      <option value="kg">Kilogram (kg)</option>
                      <option value="g">Gram (g)</option>
                      <option value="piece">Piece</option>
                      <option value="bunch">Bunch</option>
                      <option value="bag">Bag</option>
                    </select>
                    <select
                      className="w-full border rounded-xl px-2 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      value={editProductData.quality_grade}
                      onChange={(e) =>
                        setEditProductData({
                          ...editProductData,
                          quality_grade: e.target.value,
                        })
                      }
                    >
                      <option value="premium">Premium</option>
                      <option value="standard">Standard</option>
                      <option value="economy">Economy</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Location"
                    required
                    value={editProductData.location}
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    onChange={(e) =>
                      setEditProductData({
                        ...editProductData,
                        location: e.target.value,
                      })
                    }
                  />
                  <input
                    type="date"
                    required
                    value={editProductData.harvest_date}
                    className="w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    onChange={(e) =>
                      setEditProductData({
                        ...editProductData,
                        harvest_date: e.target.value,
                      })
                    }
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editProductData.is_available}
                      onChange={(e) =>
                        setEditProductData({
                          ...editProductData,
                          is_available: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <label className="text-sm text-gray-700">
                      Product Available for Sale
                    </label>
                  </div>
                </div>
                <div className="flex gap-3 pt-2 sm:pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-emerald-600 text-white py-2 sm:py-2.5 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50 text-sm sm:text-base"
                  >
                    {loading ? "Updating..." : "Update Product"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditProduct(false)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2 sm:py-2.5 rounded-xl font-semibold hover:bg-gray-200 transition text-sm sm:text-base"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ProtectedRoute>
  );
}
