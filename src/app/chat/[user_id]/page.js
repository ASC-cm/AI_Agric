"use client";
import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { chatAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { FaPaperPlane, FaArrowLeft } from "react-icons/fa";
import Link from "next/link";

export default function ChatPage() {
  const { user_id } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [receiver, setReceiver] = useState(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [user_id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await chatAPI.getMessages(user_id);
      setMessages(res.data);
      if (res.data.length > 0 && !receiver) {
        const otherUser =
          res.data[0].sender === user?.id
            ? res.data[0].receiver_name
            : res.data[0].sender_name;
        setReceiver(otherUser);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      await chatAPI.sendMessage({
        receiver_id: user_id,
        message: newMessage,
      });
      setNewMessage("");
      fetchMessages();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link href="/" className="hover:text-gray-200">
            <FaArrowLeft />
          </Link>
          <h1 className="text-xl font-semibold">
            Chat with {receiver || "User"}
          </h1>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="text-center text-gray-500">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            No messages yet. Start a conversation!
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === user?.id ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[70%] p-3 rounded-lg ${
                    msg.sender === user?.id
                      ? "bg-green-600 text-white"
                      : "bg-white text-gray-800 shadow"
                  }`}
                >
                  <div className="text-sm">{msg.message}</div>
                  <div
                    className={`text-xs mt-1 ${msg.sender === user?.id ? "text-green-100" : "text-gray-400"}`}
                  >
                    {new Date(msg.created_at).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="bg-white border-t p-4">
        <div className="max-w-4xl mx-auto flex gap-2">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 border rounded-lg px-4 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
            rows="2"
          />
          <button
            onClick={sendMessage}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
          >
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
}
