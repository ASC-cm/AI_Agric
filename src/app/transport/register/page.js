"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  FaTruck,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaBuilding,
  FaIdCard,
  FaFileAlt,
  FaShieldAlt,
  FaCalendarAlt,
  FaCity,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
  FaUser,
  FaRegBuilding,
} from "react-icons/fa";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export default function TransportRegister() {
  const router = useRouter();
  const { registerTransportCompany } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    company_name: "",
    registration_number: "",
    phone_number: "",
    address: "",
    license_number: "",
    insurance_provider: "",
    insurance_expiry: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.username || !formData.email || !formData.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (
      !formData.company_name ||
      !formData.registration_number ||
      !formData.phone_number ||
      !formData.address
    ) {
      toast.error("Please fill in all company information");
      return;
    }
    if (
      !formData.license_number ||
      !formData.insurance_provider ||
      !formData.insurance_expiry
    ) {
      toast.error("Please fill in all license and insurance information");
      return;
    }

    setLoading(true);
    const success = await registerTransportCompany(formData);
    setLoading(false);

    if (success) {
      // AuthContext handles redirect to /transport/dashboard
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 mb-6 transition"
        >
          <FaArrowLeft className="text-sm" /> Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
              <FaTruck className="text-white text-3xl" />
            </div>
            <h1 className="text-2xl font-bold text-white">
              Transport Company Registration
            </h1>
            <p className="text-green-100 mt-2">Join our delivery network</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Account Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <FaUser className="text-green-600" /> Account Information
              </h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Username *"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                />
                <input
                  type="email"
                  placeholder="Email Address *"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password *"
                    required
                    className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>

            {/* Company Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <FaRegBuilding className="text-green-600" /> Company Information
              </h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Company Name *"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({ ...formData, company_name: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Registration Number *"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      registration_number: e.target.value,
                    })
                  }
                />
                <input
                  type="tel"
                  placeholder="Phone Number *"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({ ...formData, phone_number: e.target.value })
                  }
                />
                <textarea
                  placeholder="Company Address *"
                  required
                  rows="2"
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                />
              </div>
            </div>

            {/* License & Insurance */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <FaShieldAlt className="text-green-600" /> License & Insurance
              </h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="License Number *"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({ ...formData, license_number: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Insurance Provider *"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      insurance_provider: e.target.value,
                    })
                  }
                />
                <input
                  type="date"
                  required
                  className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      insurance_expiry: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition"
            >
              {loading ? "Registering..." : "Register as Transport Company"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
