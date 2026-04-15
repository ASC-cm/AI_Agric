"use client";
import { useState, useEffect } from "react";
import { disputeAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export default function DisputesPage() {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newDispute, setNewDispute] = useState({
    order_id: "",
    reason: "quality",
    description: "",
  });

  useEffect(() => {
    fetchDisputes();
  }, []);

  const fetchDisputes = async () => {
    try {
      const res = await disputeAPI.getAll();
      setDisputes(res.data);
    } catch (error) {
      console.error("Error fetching disputes:", error);
    }
  };

  const handleCreateDispute = async (e) => {
    e.preventDefault();
    try {
      await disputeAPI.create(newDispute);
      setShowForm(false);
      setNewDispute({ order_id: "", reason: "quality", description: "" });
      fetchDisputes();
    } catch (error) {
      console.error("Error creating dispute:", error);
    }
  };

  const getReasonIcon = (reason) => {
    const icons = {
      quality: "🌾",
      quantity: "⚖️",
      delivery: "🚚",
      payment: "💰",
      other: "❓",
    };
    return icons[reason] || "📋";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Disputes & Resolution</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          File a Dispute
        </button>
      </div>

      {disputes.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">
            No active disputes. All orders are running smoothly!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute) => (
            <div key={dispute.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start gap-4">
                <div className="text-3xl">{getReasonIcon(dispute.reason)}</div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">
                        Order #{dispute.order_id}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Filed on{" "}
                        {new Date(dispute.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        dispute.status === "open"
                          ? "bg-red-100 text-red-800"
                          : dispute.status === "investigating"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                      }`}
                    >
                      {dispute.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-2 text-gray-700">{dispute.description}</p>
                  {dispute.resolution && (
                    <div className="mt-3 bg-green-50 p-3 rounded">
                      <p className="text-sm font-semibold text-green-800">
                        Resolution:
                      </p>
                      <p className="text-sm text-green-700">
                        {dispute.resolution}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Dispute Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">File a Dispute</h2>
            <form onSubmit={handleCreateDispute} className="space-y-4">
              <input
                type="text"
                placeholder="Order ID"
                required
                className="w-full border rounded-lg px-4 py-2"
                onChange={(e) =>
                  setNewDispute({ ...newDispute, order_id: e.target.value })
                }
              />
              <select
                className="w-full border rounded-lg px-4 py-2"
                onChange={(e) =>
                  setNewDispute({ ...newDispute, reason: e.target.value })
                }
              >
                <option value="quality">Quality Issue</option>
                <option value="quantity">Quantity Mismatch</option>
                <option value="delivery">Delivery Problem</option>
                <option value="payment">Payment Issue</option>
                <option value="other">Other</option>
              </select>
              <textarea
                placeholder="Describe the issue in detail..."
                required
                rows="4"
                className="w-full border rounded-lg px-4 py-2"
                onChange={(e) =>
                  setNewDispute({ ...newDispute, description: e.target.value })
                }
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg"
                >
                  Submit Dispute
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-gray-300 py-2 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
