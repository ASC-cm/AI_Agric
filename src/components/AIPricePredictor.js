"use client";
import { useState } from "react";
import { productAPI } from "@/lib/api";
import { FaChartLine, FaRobot, FaInfoCircle } from "react-icons/fa";

export default function AIPricePredictor({
  productId,
  productName,
  currentPrice,
}) {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showLocalized, setShowLocalized] = useState(false);

  const predictPrice = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getPricePrediction(productId);
      setPrediction(res.data);
    } catch (error) {
      console.error("Prediction error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendColor = (trend) => {
    return trend === "up" ? "text-green-600" : "text-red-600";
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return "bg-green-500";
    if (confidence >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-6 shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <FaRobot className="text-blue-600 text-2xl" />
        <h3 className="text-xl font-bold">AI Price Predictor</h3>
      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-600">Current Price:</span>
          <span className="text-2xl font-bold text-green-600">
            ₦{parseFloat(currentPrice).toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between items-center text-sm text-gray-500">
          <span>Based on market trends & seasonal data</span>
          <FaInfoCircle className="text-gray-400" />
        </div>
      </div>

      <button
        onClick={predictPrice}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            Analyzing Market Data...
          </>
        ) : (
          <>🔮 Predict {productName} Price (7 Days)</>
        )}
      </button>

      {prediction && (
        <div className="mt-6 space-y-4 animate-fadeIn">
          {/* Prediction Result */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <span className="text-gray-600">Predicted Price (7 days):</span>
              <div className="text-right">
                <span
                  className={`text-2xl font-bold ${getTrendColor(prediction.trend)}`}
                >
                  ₦{prediction.predicted_price.toLocaleString()}
                </span>
                <div className="flex items-center gap-1 mt-1">
                  <span className={getTrendColor(prediction.trend)}>
                    {prediction.trend_icon} {prediction.change_percent}%
                  </span>
                  <span className="text-gray-400 text-sm">change</span>
                </div>
              </div>
            </div>

            {/* Confidence Bar */}
            <div className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span>AI Confidence</span>
                <span>{prediction.confidence}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`${getConfidenceColor(prediction.confidence)} h-2 rounded-full transition-all duration-500`}
                  style={{ width: `${prediction.confidence}%` }}
                ></div>
              </div>
            </div>

            {/* Market Factors */}
            <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t">
              <div className="text-center">
                <div className="text-xs text-gray-500">Seasonal Factor</div>
                <div
                  className={`font-semibold ${prediction.seasonal_factor > 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {prediction.seasonal_factor > 0 ? "+" : ""}
                  {prediction.seasonal_factor}%
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-500">Demand Factor</div>
                <div
                  className={`font-semibold ${prediction.demand_factor > 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {prediction.demand_factor > 0 ? "+" : ""}
                  {prediction.demand_factor}%
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendation */}
          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <span>💡</span> AI Recommendation
            </h4>
            <p className="text-sm text-gray-700">{prediction.recommendation}</p>

            {/* Language Toggle */}
            <button
              onClick={() => setShowLocalized(!showLocalized)}
              className="mt-2 text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <FaRobot size={10} />
              View in other languages
            </button>

            {showLocalized && prediction.recommendations && (
              <div className="mt-3 space-y-2 text-sm border-t pt-3">
                <p>
                  <span className="font-semibold">🇳🇬 Hausa:</span>{" "}
                  {prediction.recommendations.hausa}
                </p>
                <p>
                  <span className="font-semibold">🇳🇬 Yoruba:</span>{" "}
                  {prediction.recommendations.yoruba}
                </p>
                <p>
                  <span className="font-semibold">🇳🇬 Igbo:</span>{" "}
                  {prediction.recommendations.igbo}
                </p>
                <p>
                  <span className="font-semibold">🇹🇿 Swahili:</span>{" "}
                  {prediction.recommendations.swahili}
                </p>
              </div>
            )}
          </div>

          {/* 7-Day Forecast */}
          {prediction.forecast_days && (
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-semibold mb-3">📊 7-Day Price Forecast</h4>
              <div className="space-y-2">
                {prediction.forecast_days.map((day) => (
                  <div
                    key={day.day}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="text-gray-600">Day {day.day}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{
                            width: `${(day.price / prediction.predicted_price) * 100}%`,
                          }}
                        ></div>
                      </div>
                      <span className="font-semibold">
                        ₦{day.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Best Time to Sell */}
          {prediction.best_time_to_sell && (
            <div className="bg-green-50 rounded-lg p-3 text-center border border-green-200">
              <span className="text-sm">📅 Best time to sell: </span>
              <span className="font-semibold text-green-700">
                {prediction.best_time_to_sell}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
