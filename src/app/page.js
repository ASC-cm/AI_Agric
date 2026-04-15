"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { productAPI, aiAPI } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import AIPricePredictor from "@/components/AIPricePredictor";
import CropDiseaseDetector from "@/components/CropDiseaseDetector";
import {
  FaMicrophone,
  FaLanguage,
  FaChartLine,
  FaCamera,
  FaShieldAlt,
  FaTruck,
  FaWallet,
  FaBuilding,
  FaUsers,
  FaRegBuilding,
} from "react-icons/fa";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [marketTrends, setMarketTrends] = useState(null);

  useEffect(() => {
    fetchFeaturedProducts();
    fetchMarketTrends();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const res = await productAPI.getAll({ limit: 6 });
      setFeaturedProducts(res.data.results || res.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchMarketTrends = async () => {
    try {
      const res = await aiAPI.marketTrends();
      setMarketTrends(res.data);
    } catch (error) {
      console.error("Error fetching trends:", error);
    }
  };

  return (
    <div>
      {/* Hero Section with Background Image */}
      <section
        className="text-white bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/hero-2.png')" }}
      >
        <div className="bg-black/50">
          <div className="max-w-7xl mx-auto px-4 py-20">
            <div className="text-center">
              <h1 className="text-5xl font-bold mb-4">
                AI-Powered Agriculture Marketplace
              </h1>
              <p className="text-xl mb-8 max-w-2xl mx-auto">
                Connect directly with farmers, get fair prices, and access AI
                tools for better farming decisions
              </p>
              <div className="space-x-4">
                <Link
                  href="/marketplace"
                  className="bg-yellow-500 hover:bg-yellow-600 px-8 py-3 rounded-lg font-semibold inline-block"
                >
                  Start Shopping
                </Link>
                <Link
                  href="/farmer/register"
                  className="border-2 border-white hover:bg-white hover:text-green-600 px-8 py-3 rounded-lg font-semibold inline-block"
                >
                  Sell as Farmer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Market Stats */}
      {marketTrends && (
        <section className="bg-white py-8 shadow-md">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {marketTrends.total_products}+
                </div>
                <div className="text-gray-600">Products Available</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  ₦
                  {Math.round(marketTrends.average_price || 0).toLocaleString()}
                </div>
                <div className="text-gray-600">Average Price</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">500+</div>
                <div className="text-gray-600">Active Farmers</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">1000+</div>
                <div className="text-gray-600">Happy Buyers</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* AI Features */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">
          🤖 AI-Powered Smart Features
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <FaLanguage className="text-3xl text-green-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              AI Language Translator
            </h3>
            <p className="text-gray-600">
              Translate between English, Hausa, Yoruba, and Igbo
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <FaChartLine className="text-3xl text-green-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Price Predictor AI</h3>
            <p className="text-gray-600">
              7-day price forecast with 90% accuracy
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <FaCamera className="text-3xl text-green-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              Crop Disease Detector
            </h3>
            <p className="text-gray-600">
              Upload photo, AI detects diseases and suggests treatments
            </p>
          </div>
        </div>
      </section>

      {/* Transport Company Section - NEW */}
      <section className="py-16 bg-gradient-to-r from-blue-50 to-green-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              🚚 Partner with Us as a Transport Company
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Join our delivery network and help farmers get their products to
              customers faster. Earn competitive rates and grow your logistics
              business.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaTruck className="text-2xl text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                Reliable Deliveries
              </h3>
              <p className="text-gray-500 text-sm">
                Get consistent delivery requests from farmers
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaWallet className="text-2xl text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Competitive Rates</h3>
              <p className="text-gray-500 text-sm">
                Earn based on distance and weight
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaRegBuilding className="text-2xl text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Grow Your Business</h3>
              <p className="text-gray-500 text-sm">
                Expand your logistics network across Nigeria
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/transport/register"
              className="inline-flex items-center gap-3 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition shadow-lg"
            >
              <FaTruck /> Register as Transport Company
            </Link>
            <p className="text-sm text-gray-500 mt-3">
              Already have an account?{" "}
              <Link
                href="/transport/login"
                className="text-green-600 font-semibold"
              >
                Login here
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">
            Featured Products
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">List Products</h3>
              <p className="text-gray-600">
                Farmers list crops with AI-assisted pricing
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Matchmaking</h3>
              <p className="text-gray-600">
                AI connects with best buyers automatically
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure Payment</h3>
              <p className="text-gray-600">Escrow protects both parties</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                4
              </div>
              <h3 className="text-xl font-semibold mb-2">Fast Delivery</h3>
              <p className="text-gray-600">Track orders in real-time</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action - Transport Companies */}
      <section className="py-16 bg-green-700">
        <div className="max-w-4xl mx-auto text-center px-4">
          <FaTruck className="text-5xl text-white mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-white mb-4">
            Want to Deliver Farm Products?
          </h2>
          <p className="text-green-100 mb-8 text-lg">
            Join our network of trusted transport partners and get consistent
            delivery requests
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/transport/register"
              className="bg-yellow-500 hover:bg-yellow-600 text-green-900 px-8 py-3 rounded-lg font-semibold transition"
            >
              Register Your Company
            </Link>
            <Link
              href="/transport/login"
              className="border-2 border-white text-white hover:bg-white hover:text-green-700 px-8 py-3 rounded-lg font-semibold transition"
            >
              Login to Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
