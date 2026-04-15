"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { productAPI, orderAPI, getImageUrl } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import AIPricePredictor from "@/components/AIPricePredictor";
import AITranslator from "@/components/AITranslator";
import PaymentModal from "@/components/PaymentModal";
import DeliveryAddressModal from "@/components/DeliveryAddressModal";
import {
  FaMapMarkerAlt,
  FaCalendar,
  FaTractor,
  FaWeightHanging,
  FaShoppingCart,
} from "react-icons/fa";
import toast from "react-hot-toast";

export default function ProductDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showPayment, setShowPayment] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [pendingOrderData, setPendingOrderData] = useState(null);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await productAPI.getOne(id);
      setProduct(res.data);
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product");
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error("Please login to purchase");
      router.push("/login");
      return;
    }

    if (!product) {
      toast.error("Product not found");
      return;
    }

    if (quantity <= 0) {
      toast.error("Please select a valid quantity");
      return;
    }

    if (quantity > product.quantity_available) {
      toast.error(
        `Only ${product.quantity_available} ${product.unit} available`,
      );
      return;
    }

    // If user already has delivery address, proceed directly
    if (user.delivery_address) {
      createOrder(user.delivery_address);
    } else {
      // Show address modal
      setShowAddressModal(true);
    }
  };

  const createOrder = async (deliveryAddress) => {
    setLoading(true);

    try {
      const totalAmount = parseFloat(product.price) * quantity;

      const orderData = {
        farmer: product.farmer_id,
        total_amount: totalAmount,
        delivery_fee: 0,
        delivery_address: deliveryAddress,
        expected_delivery_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        notes: `Order for ${quantity} ${product.unit}(s) of ${product.name}`,
        items: [
          {
            product_id: product.id,
            quantity: quantity,
            price_at_purchase: parseFloat(product.price),
          },
        ],
      };

      console.log("Sending order data:", orderData);

      const token = localStorage.getItem("token");
      const response = await fetch("http://127.0.0.1:8000/api/orders/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      const responseData = await response.json();
      console.log("Order response:", responseData);

      if (response.ok) {
        setOrder(responseData.order || responseData);
        setShowPayment(true);
        toast.success("Order created successfully!");
      } else {
        toast.error(responseData.error || "Failed to create order");
      }
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Error creating order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSave = async (address) => {
    // Save address to user profile (you can implement this API call)
    // For now, just use it for the order
    setShowAddressModal(false);
    await createOrder(address);
  };

  const handleQuantityChange = (e) => {
    let value = parseInt(e.target.value);
    if (isNaN(value)) value = 1;
    if (value < 1) value = 1;
    if (product && value > product.quantity_available)
      value = product.quantity_available;
    setQuantity(value);
  };

  const incrementQuantity = () => {
    if (product && quantity < product.quantity_available) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  if (!product)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    );

  const mainImage =
    product.images && product.images.length > 0
      ? getImageUrl(product.images[selectedImage])
      : null;

  const totalPrice = parseFloat(product.price) * quantity;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow-lg p-4">
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.name}
                className="w-full rounded-lg object-cover max-h-96"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/500x400?text=No+Image";
                }}
              />
            ) : (
              <div className="h-96 bg-gray-200 rounded-lg flex flex-col items-center justify-center text-gray-400">
                <span className="text-6xl mb-4">🌾</span>
                <span>No Image Available</span>
              </div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 ${
                    selectedImage === index
                      ? "border-green-500"
                      : "border-gray-200"
                  }`}
                >
                  <img
                    src={getImageUrl(img)}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 text-gray-600">
              <FaMapMarkerAlt />
              <span>{product.location}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
              <FaTractor />
              <span>Sold by: {product.farmer_name}</span>
            </div>
          </div>

          <div className="border-t border-b py-4">
            <div className="text-3xl font-bold text-green-600">
              ₦{parseFloat(product.price).toLocaleString()}
              <span className="text-lg text-gray-500">/{product.unit}</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`px-2 py-1 rounded text-xs font-semibold ${
                  product.quantity_available > 0
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {product.quantity_available > 0 ? "In Stock" : "Out of Stock"}
              </span>
              <span className="text-gray-600 text-sm">
                {product.quantity_available} {product.unit}(s) available
              </span>
            </div>
          </div>

          {/* Quantity Selector */}
          <div>
            <label className="block font-semibold mb-2 flex items-center gap-2">
              <FaWeightHanging /> Quantity ({product.unit})
            </label>
            <div className="flex items-center gap-4">
              <button
                onClick={decrementQuantity}
                disabled={quantity <= 1}
                className="w-10 h-10 bg-gray-200 rounded-lg hover:bg-gray-300 transition text-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max={product.quantity_available}
                value={quantity}
                onChange={handleQuantityChange}
                className="border rounded-lg px-4 py-2 w-24 text-center focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button
                onClick={incrementQuantity}
                disabled={quantity >= product.quantity_available}
                className="w-10 h-10 bg-gray-200 rounded-lg hover:bg-gray-300 transition text-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
            <div className="mt-3 p-3 bg-green-50 rounded-lg">
              <div className="text-gray-700">Total Amount:</div>
              <div className="text-2xl font-bold text-green-600">
                ₦{totalPrice.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            onClick={handleBuyNow}
            disabled={loading || product.quantity_available <= 0}
            className="w-full bg-gradient-to-r from-green-600 to-green-500 text-white py-3 rounded-xl font-semibold hover:from-green-700 hover:to-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Processing...
              </>
            ) : (
              <>
                <FaShoppingCart /> Buy Now
              </>
            )}
          </button>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-600">{product.description}</p>
          </div>

          {product.harvest_date && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <FaCalendar /> Harvest Date
              </h3>
              <p className="text-gray-600">
                {new Date(product.harvest_date).toLocaleDateString()}
              </p>
            </div>
          )}

          <AIPricePredictor
            productId={product.id}
            productName={product.name}
            currentPrice={product.price}
          />

          <AITranslator text={product.description} />
        </div>
      </div>

      {showPayment && order && (
        <PaymentModal
          order={order}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            toast.success("Payment successful! Order confirmed.");
            router.push("/orders");
          }}
        />
      )}

      {/* Delivery Address Modal */}
      {showAddressModal && (
        <DeliveryAddressModal
          initialAddress={user?.delivery_address || ""}
          onSave={handleAddressSave}
          onClose={() => setShowAddressModal(false)}
        />
      )}
    </div>
  );
}
