"use client";
import { useState, useEffect } from "react";
import {
  FaTruck,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaClock,
  FaSpinner,
  FaBox,
  FaUser,
  FaPhone,
} from "react-icons/fa";
import toast from "react-hot-toast";

export default function DeliveryTracker({ bookingNumber }) {
  const [booking, setBooking] = useState(null);
  const [tracking, setTracking] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bookingNumber) {
      fetchTracking();
      const interval = setInterval(fetchTracking, 30000);
      return () => clearInterval(interval);
    }
  }, [bookingNumber]);

  const fetchTracking = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://127.0.0.1:8000/api/delivery/track/${bookingNumber}/`,
        {
          headers: { Authorization: `Token ${token}` },
        },
      );
      const data = await response.json();
      if (response.ok) {
        setBooking(data.booking);
        setTracking(data.tracking);
      } else {
        toast.error(data.error || "Failed to fetch tracking");
      }
    } catch (error) {
      console.error("Error fetching tracking:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <FaClock className="text-yellow-500" />;
      case "confirmed":
        return <FaCheckCircle className="text-blue-500" />;
      case "picked_up":
        return <FaTruck className="text-purple-500" />;
      case "in_transit":
        return <FaSpinner className="text-indigo-500 animate-spin" />;
      case "delivered":
        return <FaCheckCircle className="text-green-500" />;
      default:
        return <FaMapMarkerAlt className="text-gray-500" />;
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

  const getStatusText = (status) => {
    return status.replace("_", " ").toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="text-center py-12">
        <FaTruck className="text-5xl text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">No delivery found for this order</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-3 rounded-full">
            <FaTruck className="text-blue-600 text-xl" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              Delivery Tracking
            </h3>
            <p className="text-sm text-gray-500">
              Booking #{booking.booking_number}
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}
        >
          {getStatusText(booking.status)}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between mb-2 text-xs text-gray-500">
          <span>Pending</span>
          <span>Confirmed</span>
          <span>Picked Up</span>
          <span>In Transit</span>
          <span>Delivered</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all duration-500"
            style={{
              width:
                booking.status === "pending"
                  ? "20%"
                  : booking.status === "confirmed"
                    ? "40%"
                    : booking.status === "picked_up"
                      ? "60%"
                      : booking.status === "in_transit"
                        ? "80%"
                        : booking.status === "delivered"
                          ? "100%"
                          : "0%",
            }}
          ></div>
        </div>
      </div>

      {/* Delivery Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
        <div>
          <p className="text-xs text-gray-500">From</p>
          <p className="font-medium text-sm">{booking.pickup_city}</p>
          <p className="text-xs text-gray-400 truncate">
            {booking.pickup_address}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">To</p>
          <p className="font-medium text-sm">{booking.delivery_city}</p>
          <p className="text-xs text-gray-400 truncate">
            {booking.delivery_address}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Distance</p>
          <p className="font-medium text-sm">{booking.distance_km} km</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Delivery Fee</p>
          <p className="font-medium text-sm text-green-600">
            ₦{booking.total_price.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Estimated Delivery</p>
          <p className="font-medium text-sm">
            {new Date(booking.estimated_delivery_date).toLocaleDateString()}
          </p>
        </div>
        {booking.actual_delivery_date && (
          <div>
            <p className="text-xs text-gray-500">Actual Delivery</p>
            <p className="font-medium text-sm text-green-600">
              {new Date(booking.actual_delivery_date).toLocaleDateString()}
            </p>
          </div>
        )}
      </div>

      {/* Tracking Timeline */}
      <div className="space-y-4">
        <h4 className="font-semibold text-gray-700">Tracking Updates</h4>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {tracking.length === 0 ? (
            <p className="text-gray-500 text-sm">No tracking updates yet</p>
          ) : (
            tracking.map((update, index) => (
              <div key={update.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    {getStatusIcon(update.status)}
                  </div>
                  {index < tracking.length - 1 && (
                    <div className="w-0.5 h-8 bg-gray-200"></div>
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <p className="font-medium text-sm capitalize">
                    {update.status.replace("_", " ")}
                  </p>
                  {update.location_name && (
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <FaMapMarkerAlt size={10} /> {update.location_name}
                    </p>
                  )}
                  {update.notes && (
                    <p className="text-xs text-gray-400 mt-1">{update.notes}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(update.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Driver Info */}
      {booking.driver_name && (
        <div className="mt-6 p-4 bg-blue-50 rounded-xl">
          <p className="text-sm font-semibold text-blue-800 mb-2">
            Driver Information
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <FaUser className="text-blue-600" />
              <span className="text-sm">{booking.driver_name}</span>
            </div>
            <div className="flex items-center gap-2">
              <FaPhone className="text-blue-600" />
              <span className="text-sm">{booking.driver_phone}</span>
            </div>
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <button
        onClick={fetchTracking}
        className="mt-6 w-full bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition"
      >
        Refresh Status
      </button>
    </div>
  );
}
