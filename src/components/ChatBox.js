"use client";
import { useState, useEffect, useRef } from "react";
import { chatAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { FaPaperPlane, FaUser, FaSpinner } from "react-icons/fa";
import toast from "react-hot-toast";

export default function ChatBox({ receiverId, orderId, onClose }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [receiverName, setReceiverName] = useState("Loading...");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    console.log("ChatBox mounted with receiverId:", receiverId);
    console.log("Current user:", user);
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [receiverId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    if (!receiverId) {
      console.log("No receiverId, skipping fetch");
      return;
    }

    try {
      const res = await chatAPI.getMessages(receiverId);
      setMessages(res.data || []);

      if (res.data && res.data.length > 0 && !receiverName) {
        const firstMsg = res.data[0];
        const name =
          firstMsg.sender === user?.id
            ? firstMsg.receiver_name
            : firstMsg.sender_name;
        setReceiverName(name || "Farmer");
      } else if (receiverName === "Loading...") {
        setReceiverName("Farmer");
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) {
      toast.error("Please enter a message");
      return;
    }

    if (!receiverId) {
      toast.error("Unable to send message: No receiver selected");
      console.error("Missing receiverId");
      return;
    }

    console.log("Sending message with data:", {
      receiver_id: receiverId,
      order_id: orderId,
      message: newMessage.trim(),
    });

    setSending(true);
    try {
      const response = await chatAPI.sendMessage({
        receiver_id: parseInt(receiverId), // Ensure it's an integer
        order_id: orderId,
        message: newMessage.trim(),
      });

      console.log("Message sent successfully:", response.data);
      setNewMessage("");
      await fetchMessages();
      inputRef.current?.focus();
    } catch (error) {
      console.error("Error sending message:", error);
      console.error("Error response:", error.response?.data);
      toast.error(
        error.response?.data?.error ||
          "Failed to send message. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }
    return date.toLocaleDateString();
  };

  const groupMessagesByDate = () => {
    const groups = {};
    messages.forEach((msg) => {
      const date = formatDate(msg.created_at);
      if (!groups[date]) groups[date] = [];
      groups[date].push(msg);
    });
    return groups;
  };

  const messageGroups = groupMessagesByDate();

  if (!receiverId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Unable to load chat. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full">
              <FaUser />
            </div>
            <div>
              <h3 className="font-semibold">{receiverName}</h3>
              <p className="text-xs text-white/80">
                {user ? `Chatting as ${user.username}` : "Loading..."}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <FaSpinner className="animate-spin text-green-600 text-2xl" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <FaPaperPlane className="text-4xl text-gray-300 mx-auto mb-3" />
            <p>No messages yet</p>
            <p className="text-sm">Start a conversation!</p>
          </div>
        ) : (
          Object.entries(messageGroups).map(([date, dateMessages]) => (
            <div key={date}>
              <div className="text-center my-4">
                <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                  {date}
                </span>
              </div>
              {dateMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === user?.id ? "justify-end" : "justify-start"} mb-3`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                      msg.sender === user?.id
                        ? "bg-green-600 text-white rounded-br-sm"
                        : "bg-white text-gray-800 shadow-sm rounded-bl-sm"
                    }`}
                  >
                    <p className="text-sm break-words">{msg.message}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.sender === user?.id
                          ? "text-green-100"
                          : "text-gray-400"
                      }`}
                    >
                      {formatTime(msg.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t bg-white p-4">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            rows="2"
            className="flex-1 border rounded-xl px-4 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={sending}
          />
          <button
            onClick={sendMessage}
            disabled={sending || !newMessage.trim()}
            className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {sending ? (
              <FaSpinner className="animate-spin" />
            ) : (
              <FaPaperPlane />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
