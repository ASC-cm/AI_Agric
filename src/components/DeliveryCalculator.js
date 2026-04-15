"use client";
import { useState, useEffect } from "react";
import {
  FaTruck,
  FaMapMarkerAlt,
  FaWeightHanging,
  FaCalculator,
  FaCity,
  FaCheckCircle,
  FaArrowLeft,
  FaInfoCircle,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import toast from "react-hot-toast";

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

export default function DeliveryCalculator({ orderId, onDeliveryBooked }) {
  const [pickupCity, setPickupCity] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [weight, setWeight] = useState(0);
  const [calculating, setCalculating] = useState(false);
  const [booking, setBooking] = useState(false);
  const [priceResult, setPriceResult] = useState(null);
  const [pickupAddress, setPickupAddress] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [bookingCreated, setBookingCreated] = useState(null);
  const [activeStep, setActiveStep] = useState(1);

  const calculatePrice = async () => {
    if (!pickupCity || !deliveryCity) {
      toast.error("Please select pickup and delivery cities");
      return;
    }

    setCalculating(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://127.0.0.1:8000/api/delivery/calculate-price/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            pickup_city: pickupCity,
            delivery_city: deliveryCity,
            weight_kg: weight,
          }),
        },
      );

      const data = await response.json();
      if (response.ok) {
        setPriceResult(data);
        setActiveStep(2);
        toast.success(
          `Delivery price calculated: ₦${data.total_price.toLocaleString()}`,
        );
        await fetchVehicles();
      } else {
        toast.error(data.error || "Failed to calculate price");
      }
    } catch (error) {
      console.error("Error calculating price:", error);
      toast.error("Failed to calculate delivery price");
    } finally {
      setCalculating(false);
    }
  };

  const fetchVehicles = async () => {
    setLoadingVehicles(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://127.0.0.1:8000/api/delivery/vehicles/?city=${pickupCity}`,
        {
          headers: { Authorization: `Token ${token}` },
        },
      );
      const data = await response.json();
      setVehicles(data);
      if (data.length === 0) {
        toast.warning("No vehicles available in this city");
      }
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    } finally {
      setLoadingVehicles(false);
    }
  };

  const createBooking = async () => {
    if (!pickupAddress || !deliveryAddress || !vehicleId) {
      toast.error("Please fill in all delivery details");
      return;
    }

    setBooking(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/api/delivery/book/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          order_id: orderId,
          vehicle_id: vehicleId,
          pickup_address: pickupAddress,
          delivery_address: deliveryAddress,
          pickup_city: pickupCity,
          delivery_city: deliveryCity,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Delivery booked successfully!");
        setBookingCreated(data);
        setActiveStep(3);
        if (onDeliveryBooked) onDeliveryBooked(data);
      } else {
        toast.error(data.error || "Failed to book delivery");
      }
    } catch (error) {
      console.error("Error booking delivery:", error);
      toast.error("Failed to book delivery");
    } finally {
      setBooking(false);
    }
  };

  const steps = [
    { number: 1, title: "Calculate Price", icon: FaCalculator },
    { number: 2, title: "Select Vehicle", icon: FaTruck },
    { number: 3, title: "Confirm Booking", icon: FaCheckCircle },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
            {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl shadow-lg mb-4">
            <FaTruck className="text-white text-3xl" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Book Delivery
          </h1>
          <p className="text-gray-500 mt-2">
            Get your products delivered to customers
          </p>
        </motion.div>

        {/* Step Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {steps.map((step, index) => (
              <div key={step.number} className="flex-1 text-center">
                <div
                  className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    activeStep >= step.number
                      ? "bg-green-600 text-white shadow-lg"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {step.number}
                </div>
                <p
                  className={`text-xs sm:text-sm mt-2 ${
                    activeStep >= step.number
                      ? "text-green-600 font-medium"
                      : "text-gray-400"
                  }`}
                >
                  {step.title}
                </p>
              </div>
            ))}
          </div>
          <div className="relative mt-2">
            <div className="absolute top-0 left-0 w-full h-1 bg-gray-200 rounded-full"></div>
            <div
              className="absolute top-0 left-0 h-1 bg-green-600 rounded-full transition-all duration-500"
              style={{ width: `${((activeStep - 1) / 2) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          {bookingCreated ? (
            <div className="p-6 sm:p-8 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaCheckCircle className="text-green-600 text-4xl" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Delivery Booked Successfully!
              </h2>
              <p className="text-gray-500 mb-4">
                Your delivery has been confirmed
              </p>
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-600">Booking Number</p>
                <p className="font-mono font-bold text-lg">
                  {bookingCreated.booking_number}
                </p>
                <p className="text-sm text-gray-600 mt-2">Estimated Delivery</p>
                <p className="font-semibold">
                  {new Date(
                    bookingCreated.estimated_delivery_date,
                  ).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() =>
                  window.open(
                    `/delivery/track/${bookingCreated.booking_number}`,
                    "_blank",
                  )
                }
                className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition"
              >
                Track Delivery
              </button>
            </div>
          ) : (
            <div className="p-6 sm:p-8">
              {/* Step 1: Calculate Price */}
              {activeStep === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pickup City
                    </label>
                    <div className="relative">
                      <FaCity className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <select
                        value={pickupCity}
                        onChange={(e) => setPickupCity(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                      >
                        <option value="">Select city</option>
                        {CITIES.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Delivery City
                    </label>
                    <div className="relative">
                      <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <select
                        value={deliveryCity}
                        onChange={(e) => setDeliveryCity(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                      >
                        <option value="">Select city</option>
                        {CITIES.filter((c) => c !== pickupCity).map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Estimated Weight (kg)
                    </label>
                    <div className="relative">
                      <FaWeightHanging className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="number"
                        value={weight}
                        onChange={(e) =>
                          setWeight(parseFloat(e.target.value) || 0)
                        }
                        placeholder="Enter total weight in kg"
                        className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <FaInfoCircle size={10} /> Free delivery for orders under
                      100kg
                    </p>
                  </div>

                  <button
                    onClick={calculatePrice}
                    disabled={calculating}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <FaCalculator />
                    {calculating
                      ? "Calculating..."
                      : "Calculate Delivery Price"}
                  </button>
                </motion.div>
              )}

              {/* Step 2: Select Vehicle & Enter Addresses */}
              {activeStep === 2 && priceResult && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-5"
                >
                  <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                    <h4 className="font-semibold text-green-800 mb-3">
                      Price Breakdown
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Distance:</span>
                        <span className="font-medium">
                          {priceResult.distance_km} km
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Base Price:</span>
                        <span>₦{priceResult.base_price.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Distance Fee:</span>
                        <span>
                          ₦{priceResult.distance_price.toLocaleString()}
                        </span>
                      </div>
                      {priceResult.weight_surcharge > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">
                            Weight Surcharge:
                          </span>
                          <span>
                            ₦{priceResult.weight_surcharge.toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                        <span>Total:</span>
                        <span className="text-green-600">
                          ₦{priceResult.total_price.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {loadingVehicles ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                      <p className="mt-2 text-gray-500">Loading vehicles...</p>
                    </div>
                  ) : vehicles.length > 0 ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Select Vehicle
                        </label>
                        <select
                          value={vehicleId}
                          onChange={(e) => setVehicleId(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                          <option value="">Select a vehicle</option>
                          {vehicles.map((vehicle) => (
                            <option key={vehicle.id} value={vehicle.id}>
                              {vehicle.vehicle_type?.replace("_", " ")} -
                              Capacity: {vehicle.capacity_kg}kg - ₦
                              {vehicle.base_price_per_km}/km
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Pickup Address
                        </label>
                        <textarea
                          value={pickupAddress}
                          onChange={(e) => setPickupAddress(e.target.value)}
                          placeholder="Enter full pickup address"
                          rows="2"
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Delivery Address
                        </label>
                        <textarea
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Enter full delivery address"
                          rows="2"
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                        />
                      </div>

                      <button
                        onClick={() => setActiveStep(3)}
                        disabled={!vehicleId}
                        className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50"
                      >
                        Continue to Confirm
                      </button>
                    </>
                  ) : (
                    <div className="bg-yellow-50 rounded-xl p-6 text-center">
                      <FaTruck className="text-4xl text-yellow-600 mx-auto mb-3" />
                      <p className="text-yellow-800 font-medium">
                        No vehicles available in {pickupCity}
                      </p>
                      <p className="text-sm text-yellow-600 mt-1">
                        Please try another city or contact support
                      </p>
                      <button
                        onClick={() => setActiveStep(1)}
                        className="mt-4 text-green-600 hover:text-green-700 font-medium"
                      >
                        ← Go back and try different cities
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 3: Confirm Booking */}
              {activeStep === 3 && vehicleId && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-5"
                >
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-800 mb-3">
                      Booking Summary
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Route:</span>
                        <span className="font-medium">
                          {pickupCity} → {deliveryCity}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Distance:</span>
                        <span>{priceResult.distance_km} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Price:</span>
                        <span className="font-bold text-green-600">
                          ₦{priceResult.total_price.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          Estimated Delivery:
                        </span>
                        <span>{priceResult.estimated_days} business days</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4">
                    <p className="text-sm text-blue-800">
                      By confirming this booking, you agree to pay the delivery
                      fee upon completion. The transport company will contact
                      you for pickup arrangements.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setActiveStep(2)}
                      className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={createBooking}
                      disabled={booking}
                      className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <FaCheckCircle />
                      {booking ? "Booking..." : "Confirm Booking"}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
