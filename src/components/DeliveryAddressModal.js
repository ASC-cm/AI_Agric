"use client";
import { useState, useEffect } from "react";
import {
  FaMapMarkerAlt,
  FaTimes,
  FaSave,
  FaHome,
  FaBuilding,
  FaStreetView,
} from "react-icons/fa";
import toast from "react-hot-toast";

export default function DeliveryAddressModal({
  onClose,
  onSave,
  initialAddress,
}) {
  const [address, setAddress] = useState(initialAddress || "");
  const [saving, setSaving] = useState(false);
  const [addressType, setAddressType] = useState("home");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleSave = async () => {
    if (!address.trim()) {
      toast.error("Please enter your delivery address");
      return;
    }

    setSaving(true);
    await onSave(address);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-xl sm:rounded-2xl w-full max-w-[95%] sm:max-w-md mx-auto overflow-hidden shadow-2xl animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-500 px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="bg-white/20 p-1.5 sm:p-2 rounded-full">
                <FaMapMarkerAlt className="text-white text-base sm:text-xl" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Delivery Address
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition p-1"
            >
              <FaTimes className="text-lg sm:text-xl" />
            </button>
          </div>
          <p className="text-white/80 text-xs sm:text-sm mt-1 sm:mt-2 ml-8 sm:ml-12">
            Please provide your delivery address to complete the order
          </p>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 max-h-[70vh] overflow-y-auto">
          {/* Address Type Selection */}
          <div className="mb-4">
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
              Address Type
            </label>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setAddressType("home")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-2 sm:px-3 rounded-lg border transition text-sm sm:text-base ${
                  addressType === "home"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-300 text-gray-600 hover:border-gray-400"
                }`}
              >
                <FaHome className="text-sm sm:text-base" />
                <span className="hidden sm:inline">Home</span>
                <span className="sm:hidden">Home</span>
              </button>
              <button
                type="button"
                onClick={() => setAddressType("office")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-2 sm:px-3 rounded-lg border transition text-sm sm:text-base ${
                  addressType === "office"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-300 text-gray-600 hover:border-gray-400"
                }`}
              >
                <FaBuilding className="text-sm sm:text-base" />
                <span className="hidden sm:inline">Office</span>
                <span className="sm:hidden">Office</span>
              </button>
              <button
                type="button"
                onClick={() => setAddressType("other")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-2 sm:px-3 rounded-lg border transition text-sm sm:text-base ${
                  addressType === "other"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-300 text-gray-600 hover:border-gray-400"
                }`}
              >
                <FaStreetView className="text-sm sm:text-base" />
                <span className="hidden sm:inline">Other</span>
                <span className="sm:hidden">Other</span>
              </button>
            </div>
          </div>

          {/* Address Input */}
          <div className="mb-4 sm:mb-6">
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
              Complete Address *
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your street address, city, state, and zip code..."
              rows={isMobile ? 3 : 4}
              className="w-full border border-gray-300 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              We'll deliver your order to this address within 2-3 business days
            </p>
          </div>

          {/* Delivery Info */}
          <div className="bg-blue-50 rounded-xl p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="text-blue-500 text-base sm:text-lg flex-shrink-0">
                🚚
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-blue-800">
                  Delivery Information
                </p>
                <div className="text-xs text-blue-600 mt-1 space-y-1">
                  <p>• Free delivery on orders over ₦50,000</p>
                  <p>• Estimated delivery: 2-3 business days</p>
                  <p>• Track your order in real-time</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={handleSave}
              disabled={saving || !address.trim()}
              className="w-full sm:flex-1 bg-gradient-to-r from-green-600 to-green-500 text-white py-2.5 sm:py-3 rounded-xl font-semibold hover:from-green-700 hover:to-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
                  <span className="text-sm sm:text-base">Saving...</span>
                </>
              ) : (
                <>
                  <FaSave className="text-sm sm:text-base" />
                  <span className="text-sm sm:text-base">Confirm Address</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="w-full sm:flex-1 bg-gray-100 text-gray-700 py-2.5 sm:py-3 rounded-xl font-semibold hover:bg-gray-200 transition text-sm sm:text-base"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
