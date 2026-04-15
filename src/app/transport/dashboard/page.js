"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaTruck,
  FaBox,
  FaMoneyBillWave,
  FaMapMarkerAlt,
  FaTimes,
  FaCheckCircle,
  FaClock,
  FaChartLine,
  FaUsers,
  FaCalendarAlt,
  FaRoute,
  FaCity,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

export default function TransportDashboard() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [deliveryZones, setDeliveryZones] = useState([]);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showAddZone, setShowAddZone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("vehicles");
  const [newVehicle, setNewVehicle] = useState({
    vehicle_type: "van",
    plate_number: "",
    capacity_kg: "",
    base_price_per_km: "",
    price_per_extra_km: "",
    operating_cities: [],
  });
  const [newZone, setNewZone] = useState({
    name: "",
    base_city: "",
    destination_city: "",
    distance_km: "",
    base_price: "",
    price_per_km: "",
    estimated_days: 2,
  });

  const CITIES = [
    "Lagos",
    "Abuja",
    "Port Harcourt",
    "Kano",
    "Ibadan",
    "Benin City",
    "Enugu",
    "Aba",
    "Jos",
    "Kaduna",
    "Warri",
    "Onitsha",
  ];

  useEffect(() => {
    fetchVehicles();
    fetchBookings();
    fetchDeliveryZones();
  }, []);

  const fetchVehicles = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://127.0.0.1:8000/api/transport/my-vehicles/",
        {
          headers: { Authorization: `Token ${token}` },
        },
      );
      const data = await response.json();
      setVehicles(data);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    }
  };

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://127.0.0.1:8000/api/transport/bookings/",
        {
          headers: { Authorization: `Token ${token}` },
        },
      );
      const data = await response.json();
      setBookings(data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
  };

  const fetchDeliveryZones = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://127.0.0.1:8000/api/delivery/zones/",
        {
          headers: { Authorization: `Token ${token}` },
        },
      );
      const data = await response.json();
      setDeliveryZones(data);
    } catch (error) {
      console.error("Error fetching delivery zones:", error);
    }
  };

  const addVehicle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://127.0.0.1:8000/api/transport/add-vehicle/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(newVehicle),
        },
      );
      if (response.ok) {
        toast.success("Vehicle added successfully!");
        setShowAddVehicle(false);
        setNewVehicle({
          vehicle_type: "van",
          plate_number: "",
          capacity_kg: "",
          base_price_per_km: "",
          price_per_extra_km: "",
          operating_cities: [],
        });
        fetchVehicles();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to add vehicle");
      }
    } catch (error) {
      toast.error("Error adding vehicle");
    } finally {
      setLoading(false);
    }
  };

  const addDeliveryZone = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://127.0.0.1:8000/api/delivery/zones/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(newZone),
        },
      );
      if (response.ok) {
        toast.success("Delivery zone added successfully!");
        setShowAddZone(false);
        setNewZone({
          name: "",
          base_city: "",
          destination_city: "",
          distance_km: "",
          base_price: "",
          price_per_km: "",
          estimated_days: 2,
        });
        fetchDeliveryZones();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to add delivery zone");
      }
    } catch (error) {
      toast.error("Error adding delivery zone");
    } finally {
      setLoading(false);
    }
  };

  const deleteDeliveryZone = async (zoneId) => {
    if (confirm("Delete this delivery route?")) {
      try {
        const token = localStorage.getItem("token");
        await fetch(`http://127.0.0.1:8000/api/delivery/zones/${zoneId}/`, {
          method: "DELETE",
          headers: { Authorization: `Token ${token}` },
        });
        toast.success("Delivery zone deleted");
        fetchDeliveryZones();
      } catch (error) {
        toast.error("Delete failed");
      }
    }
  };

  const deleteVehicle = async (vehicleId) => {
    if (confirm("Delete this vehicle?")) {
      try {
        const token = localStorage.getItem("token");
        await fetch(
          `http://127.0.0.1:8000/api/transport/delete-vehicle/${vehicleId}/`,
          {
            method: "DELETE",
            headers: { Authorization: `Token ${token}` },
          },
        );
        toast.success("Vehicle deleted");
        fetchVehicles();
      } catch (error) {
        toast.error("Delete failed");
      }
    }
  };

  const updateDeliveryStatus = async (bookingId, status) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://127.0.0.1:8000/api/delivery/update-status/${bookingId}/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );
      if (response.ok) {
        toast.success(`Delivery ${status}`);
        fetchBookings();
      }
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      picked_up: "bg-purple-100 text-purple-800",
      in_transit: "bg-indigo-100 text-indigo-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const stats = [
    {
      title: "Total Vehicles",
      value: vehicles.length,
      icon: FaTruck,
      color: "from-green-600 to-emerald-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Total Deliveries",
      value: bookings.length,
      icon: FaBox,
      color: "from-blue-600 to-cyan-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Pending Deliveries",
      value: bookings.filter((b) => b.status === "pending").length,
      icon: FaClock,
      color: "from-yellow-600 to-orange-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "Delivery Routes",
      value: deliveryZones.length,
      icon: FaRoute,
      color: "from-purple-600 to-pink-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Transport Dashboard
            </h1>
            <p className="text-gray-500 mt-1">
              Manage your fleet, delivery routes, and track deliveries
            </p>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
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
            <button
              onClick={() => setActiveTab("vehicles")}
              className={`flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-t-lg font-medium transition-all duration-200 ${activeTab === "vehicles" ? "bg-white text-green-600 border-b-2 border-green-600 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}
            >
              <FaTruck /> Vehicles
            </button>
            <button
              onClick={() => setActiveTab("routes")}
              className={`flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-t-lg font-medium transition-all duration-200 ${activeTab === "routes" ? "bg-white text-green-600 border-b-2 border-green-600 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}
            >
              <FaRoute /> Delivery Routes
            </button>
            <button
              onClick={() => setActiveTab("deliveries")}
              className={`flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-t-lg font-medium transition-all duration-200 ${activeTab === "deliveries" ? "bg-white text-green-600 border-b-2 border-green-600 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}
            >
              <FaBox /> Deliveries
            </button>
          </div>

          {/* Vehicles Tab */}
          {activeTab === "vehicles" && (
            <div>
              <div className="flex justify-end mb-6">
                <button
                  onClick={() => setShowAddVehicle(true)}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-md"
                >
                  <FaPlus className="text-sm" /> Add Vehicle
                </button>
              </div>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                <div className="p-4 sm:p-6 border-b bg-gradient-to-r from-gray-50 to-white">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                    My Vehicles ({vehicles.length})
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Manage your delivery fleet
                  </p>
                </div>
                <div className="overflow-x-auto">
                  {vehicles.length === 0 ? (
                    <div className="p-12 text-center">
                      <FaTruck className="text-5xl text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">
                        No vehicles added yet. Click "Add Vehicle" to get
                        started.
                      </p>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Type
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Plate Number
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Capacity (kg)
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Price/km
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Operating Cities
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {vehicles.map((vehicle, idx) => (
                          <tr
                            key={vehicle.id}
                            className="border-t hover:bg-gray-50 transition"
                          >
                            <td className="p-3 capitalize text-sm">
                              {vehicle.vehicle_type?.replace("_", " ")}
                            </td>
                            <td className="p-3 font-mono text-sm">
                              {vehicle.plate_number}
                            </td>
                            <td className="p-3 text-sm">
                              {vehicle.capacity_kg?.toLocaleString()} kg
                            </td>
                            <td className="p-3 text-sm">
                              ₦{vehicle.base_price_per_km?.toLocaleString()}
                            </td>
                            <td className="p-3 text-sm">
                              {vehicle.operating_cities?.slice(0, 2).join(", ")}
                              {vehicle.operating_cities?.length > 2
                                ? "..."
                                : ""}
                            </td>
                            <td className="p-3">
                              <button
                                onClick={() => deleteVehicle(vehicle.id)}
                                className="text-red-600 hover:text-red-800 transition p-2 hover:bg-red-50 rounded-lg"
                              >
                                <FaTrash />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Delivery Routes Tab */}
          {activeTab === "routes" && (
            <div>
              <div className="flex justify-end mb-6">
                <button
                  onClick={() => setShowAddZone(true)}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-md"
                >
                  <FaPlus className="text-sm" /> Add Delivery Route
                </button>
              </div>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                <div className="p-4 sm:p-6 border-b bg-gradient-to-r from-gray-50 to-white">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                    Delivery Routes ({deliveryZones.length})
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Define routes for price calculation
                  </p>
                </div>
                <div className="overflow-x-auto">
                  {deliveryZones.length === 0 ? (
                    <div className="p-12 text-center">
                      <FaRoute className="text-5xl text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">
                        No delivery routes added. Add routes to enable delivery
                        price calculation.
                      </p>
                      <button
                        onClick={() => setShowAddZone(true)}
                        className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg"
                      >
                        Add Your First Route
                      </button>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Route
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Distance
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Base Price
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Price/km
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Est. Days
                          </th>
                          <th className="p-3 text-left text-sm font-semibold text-gray-600">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {deliveryZones.map((zone, idx) => (
                          <tr
                            key={zone.id}
                            className="border-t hover:bg-gray-50 transition"
                          >
                            <td className="p-3 text-sm font-medium">
                              {zone.base_city}{" "}
                              <span className="text-gray-400">→</span>{" "}
                              {zone.destination_city}
                            </td>
                            <td className="p-3 text-sm">
                              {parseFloat(zone.distance_km).toLocaleString()} km
                            </td>
                            <td className="p-3 text-sm">
                              ₦{parseFloat(zone.base_price).toLocaleString()}
                            </td>
                            <td className="p-3 text-sm">
                              ₦{parseFloat(zone.price_per_km).toLocaleString()}
                            </td>
                            <td className="p-3 text-sm">
                              {zone.estimated_days} days
                            </td>
                            <td className="p-3">
                              <button
                                onClick={() => deleteDeliveryZone(zone.id)}
                                className="text-red-600 hover:text-red-800 transition p-2 hover:bg-red-50 rounded-lg"
                              >
                                <FaTrash />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Deliveries Tab */}
          {activeTab === "deliveries" && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
              <div className="p-4 sm:p-6 border-b bg-gradient-to-r from-gray-50 to-white">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                  Delivery Bookings ({bookings.length})
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Track and manage customer deliveries
                </p>
              </div>
              <div className="overflow-x-auto">
                {bookings.length === 0 ? (
                  <div className="p-12 text-center">
                    <FaBox className="text-5xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No delivery bookings yet.</p>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Booking #
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Route
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Distance
                        </th>
                        <th className="p-3 text-left text-sm font-semibold text-gray-600">
                          Amount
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
                      {bookings.map((booking, idx) => (
                        <tr
                          key={booking.id}
                          className="border-t hover:bg-gray-50 transition"
                        >
                          <td className="p-3 font-mono text-xs sm:text-sm">
                            {booking.booking_number}
                          </td>
                          <td className="p-3 text-sm">
                            {booking.pickup_city} → {booking.delivery_city}
                          </td>
                          <td className="p-3 text-sm">
                            {parseFloat(booking.distance_km).toLocaleString()}{" "}
                            km
                          </td>
                          <td className="p-3 font-semibold text-green-600">
                            ₦{parseFloat(booking.total_price).toLocaleString()}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${booking.status === "pending" ? "bg-yellow-500" : booking.status === "confirmed" ? "bg-blue-500" : booking.status === "picked_up" ? "bg-purple-500" : booking.status === "in_transit" ? "bg-indigo-500" : booking.status === "delivered" ? "bg-green-500" : "bg-gray-500"}`}
                              ></span>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}
                              >
                                {booking.status.toUpperCase()}
                              </span>
                            </div>
                          </td>
                          <td className="p-3">
                            <select
                              value={booking.status}
                              onChange={(e) =>
                                updateDeliveryStatus(booking.id, e.target.value)
                              }
                              className="border rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="picked_up">Picked Up</option>
                              <option value="in_transit">In Transit</option>
                              <option value="delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Vehicle Modal */}
      <AnimatePresence>
        {showAddVehicle && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-[95%] sm:max-w-lg mx-auto my-4 shadow-2xl"
            >
              <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center rounded-t-2xl">
                <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                  Add New Vehicle
                </h2>
                <button
                  onClick={() => setShowAddVehicle(false)}
                  className="text-gray-400 hover:text-gray-600 transition p-2 rounded-full hover:bg-gray-100"
                >
                  <FaTimes />
                </button>
              </div>
              <form
                onSubmit={addVehicle}
                className="p-4 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto"
              >
                <select
                  required
                  className="w-full border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      vehicle_type: e.target.value,
                    })
                  }
                >
                  <option value="van">Van</option>
                  <option value="truck_small">Small Truck</option>
                  <option value="truck_medium">Medium Truck</option>
                  <option value="truck_large">Large Truck</option>
                  <option value="refrigerated">Refrigerated Truck</option>
                </select>
                <input
                  type="text"
                  placeholder="Plate Number *"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      plate_number: e.target.value,
                    })
                  }
                />
                <input
                  type="number"
                  placeholder="Capacity (kg) *"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      capacity_kg: e.target.value,
                    })
                  }
                />
                <input
                  type="number"
                  placeholder="Base Price per KM (₦) *"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      base_price_per_km: e.target.value,
                    })
                  }
                />
                <input
                  type="number"
                  placeholder="Extra KM Price (₦)"
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewVehicle({
                      ...newVehicle,
                      price_per_extra_km: e.target.value,
                    })
                  }
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Operating Cities
                  </label>
                  <select
                    multiple
                    className="w-full border rounded-xl px-4 py-2.5 h-32"
                    onChange={(e) =>
                      setNewVehicle({
                        ...newVehicle,
                        operating_cities: Array.from(
                          e.target.selectedOptions,
                          (option) => option.value,
                        ),
                      })
                    }
                  >
                    {CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-green-600 text-white py-2.5 rounded-xl font-semibold"
                  >
                    {loading ? "Adding..." : "Add Vehicle"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddVehicle(false)}
                    className="flex-1 bg-gray-100 py-2.5 rounded-xl"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Delivery Route Modal */}
      <AnimatePresence>
        {showAddZone && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-[95%] sm:max-w-lg mx-auto my-4 shadow-2xl"
            >
              <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center rounded-t-2xl">
                <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                  Add Delivery Route
                </h2>
                <button
                  onClick={() => setShowAddZone(false)}
                  className="text-gray-400 hover:text-gray-600 transition p-2 rounded-full hover:bg-gray-100"
                >
                  <FaTimes />
                </button>
              </div>
              <form
                onSubmit={addDeliveryZone}
                className="p-4 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto"
              >
                <input
                  type="text"
                  placeholder="Route Name (e.g., Lagos to Abuja)"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewZone({ ...newZone, name: e.target.value })
                  }
                />
                <select
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewZone({ ...newZone, base_city: e.target.value })
                  }
                >
                  <option value="">Select Base City</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <select
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewZone({ ...newZone, destination_city: e.target.value })
                  }
                >
                  <option value="">Select Destination City</option>
                  {CITIES.filter((c) => c !== newZone.base_city).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Distance (km) *"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewZone({ ...newZone, distance_km: e.target.value })
                  }
                />
                <input
                  type="number"
                  placeholder="Base Price (₦) *"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewZone({ ...newZone, base_price: e.target.value })
                  }
                />
                <input
                  type="number"
                  placeholder="Price per KM (₦) *"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  onChange={(e) =>
                    setNewZone({ ...newZone, price_per_km: e.target.value })
                  }
                />
                <input
                  type="number"
                  placeholder="Estimated Days *"
                  required
                  className="w-full border rounded-xl px-4 py-2.5"
                  value={newZone.estimated_days}
                  onChange={(e) =>
                    setNewZone({ ...newZone, estimated_days: e.target.value })
                  }
                />
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-green-600 text-white py-2.5 rounded-xl font-semibold"
                  >
                    {loading ? "Adding..." : "Add Route"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddZone(false)}
                    className="flex-1 bg-gray-100 py-2.5 rounded-xl"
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
