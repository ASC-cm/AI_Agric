"use client";
import Link from "next/link";
import { FaStar, FaMapMarkerAlt } from "react-icons/fa";

const MEDIA_URL = "http://127.0.0.1:8000/media";

// Helper function to get image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  if (imagePath.startsWith("/media/"))
    return `http://127.0.0.1:8000${imagePath}`;
  return `${MEDIA_URL}/${imagePath}`;
};

export default function ProductCard({ product }) {
  const imageUrl =
    product.images && product.images.length > 0
      ? getImageUrl(product.images[0])
      : null;

  return (
    <Link href={`/product/${product.id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer">
        <div className="relative h-48 bg-gray-200">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/300x200?text=No+Image";
              }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-2">🌾</span>
              <span className="text-sm">No Image</span>
            </div>
          )}
          <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold">
            {product.quality_grade?.toUpperCase() || "STANDARD"}
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-1 line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center mb-2">
            <FaStar className="text-yellow-400 mr-1" />
            <span className="text-sm">{product.farmer_rating || 4.5}</span>
            <span className="text-gray-400 text-sm ml-2 truncate">
              {product.farmer_name}
            </span>
          </div>
          <div className="flex items-center text-gray-500 text-sm mb-2">
            <FaMapMarkerAlt className="mr-1 flex-shrink-0" />
            <span className="truncate">{product.location}</span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <div>
              <span className="text-2xl font-bold text-green-600">
                ₦{parseFloat(product.price).toLocaleString()}
              </span>
              <span className="text-gray-500 text-sm">/{product.unit}</span>
            </div>
            <div className="text-sm text-gray-500">
              {product.quantity_available} left
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
