"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  FaUser,
  FaBell,
  FaLeaf,
  FaBars,
  FaTimes,
  FaTruck,
} from "react-icons/fa";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Determine orders link based on user type
  const getOrdersLink = () => {
    if (!user) return "/orders";
    if (user.user_type === "farmer") return "/farmer/orders";
    if (user.user_type === "buyer") return "/buyer/orders";
    return "/orders";
  };

  // Check if user is transport company
  const isTransport = user?.user_type === "transport_company";

  return (
    <nav className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-white/20 p-2 rounded-lg group-hover:bg-white/30 transition">
              <FaLeaf className="text-white text-xl" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              AgriConnect <span className="hidden sm:inline">AI</span>
            </span>
          </Link>

          {/* Desktop Navigation - Hide for Transport Companies */}
          {!isTransport && (
            <div className="hidden md:flex items-center gap-1">
              <Link
                href="/marketplace"
                className="px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition font-medium"
              >
                Marketplace
              </Link>
              {user && user.user_type === "farmer" && (
                <Link
                  href="/farmer/dashboard"
                  className="px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition font-medium"
                >
                  Farmer Dashboard
                </Link>
              )}
              {user && user.user_type === "buyer" && (
                <Link
                  href="/buyer/dashboard"
                  className="px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition font-medium"
                >
                  My Dashboard
                </Link>
              )}
            </div>
          )}

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {/* Notifications - Hide for Transport Companies */}
            {user && !isTransport && <NotificationBell />}

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg transition"
                >
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    {isTransport ? (
                      <FaTruck className="text-white text-sm" />
                    ) : (
                      <FaUser className="text-white text-sm" />
                    )}
                  </div>
                  <span className="hidden sm:inline text-white font-medium text-sm">
                    {user.username?.split(" ")[0]}
                  </span>
                  <svg
                    className="w-4 h-4 text-white/70"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-1 z-50 border border-gray-100">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-800">
                          {user.username}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {user.user_type?.replace("_", " ")}
                        </p>
                      </div>

                      {/* Only show Orders and Disputes for non-transport users */}
                      {!isTransport && (
                        <>
                          <Link
                            href={getOrdersLink()}
                            onClick={() => setDropdownOpen(false)}
                            className="block px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                          >
                            My Orders
                          </Link>
                          <Link
                            href="/disputes"
                            onClick={() => setDropdownOpen(false)}
                            className="block px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                          >
                            Disputes
                          </Link>
                          <hr className="my-1" />
                        </>
                      )}

                      {/* Transport Company specific links */}
                      {isTransport && (
                        <>
                          <Link
                            href="/transport/dashboard"
                            onClick={() => setDropdownOpen(false)}
                            className="block px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                          >
                            Dashboard
                          </Link>
                          <hr className="my-1" />
                        </>
                      )}

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          logout();
                        }}
                        className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 text-sm font-medium"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-yellow-400 hover:bg-yellow-500 text-green-900 px-4 py-2 rounded-lg font-semibold text-sm transition shadow-md hover:shadow-lg"
              >
                Login / Register
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 hover:bg-white/10 rounded-lg transition"
            >
              {isOpen ? (
                <FaTimes className="text-white text-xl" />
              ) : (
                <FaBars className="text-white text-xl" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Hide Marketplace, Orders, Disputes for Transport */}
        {isOpen && (
          <div className="md:hidden py-3 border-t border-green-500">
            {!isTransport && (
              <>
                <Link
                  href="/marketplace"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition"
                >
                  Marketplace
                </Link>
                {user && user.user_type === "farmer" && (
                  <Link
                    href="/farmer/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition"
                  >
                    Farmer Dashboard
                  </Link>
                )}
                {user && user.user_type === "buyer" && (
                  <Link
                    href="/buyer/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition"
                  >
                    My Dashboard
                  </Link>
                )}
                <hr className="my-2 border-green-500" />
                <Link
                  href={getOrdersLink()}
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition"
                >
                  My Orders
                </Link>
                <Link
                  href="/disputes"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition"
                >
                  Disputes
                </Link>
              </>
            )}

            {/* Transport Company mobile menu items */}
            {isTransport && (
              <Link
                href="/transport/dashboard"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition"
              >
                Dashboard
              </Link>
            )}

            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="block w-full text-left px-3 py-2 text-red-300 hover:text-red-200 hover:bg-white/10 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
