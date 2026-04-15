"use client";
import { useState, useEffect } from "react";
import { notificationAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { FaBell } from "react-icons/fa";

export default function NotificationBell() {
  const { user } = useAuth(); // Get user from auth context
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Only fetch notifications if user is logged in
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    // Don't fetch if no user
    if (!user) return;

    try {
      const res = await notificationAPI.getNotifications();
      setNotifications(res.data || []);
      setUnreadCount((res.data || []).filter((n) => !n.is_read).length);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      // Don't show error to user, just set empty state
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const markAsRead = async (id) => {
    if (!user) return;

    try {
      await notificationAPI.markRead(id);
      fetchNotifications();
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "order":
        return "📦";
      case "payment":
        return "💰";
      case "dispute":
        return "⚖️";
      case "message":
        return "💬";
      default:
        return "🔔";
    }
  };

  // Don't render anything if no user is logged in
  if (!user) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative focus:outline-none"
      >
        <FaBell size={20} className="text-white" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <>
          {/* Backdrop to close dropdown when clicking outside */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
            <div className="p-3 border-b font-semibold sticky top-0 bg-white">
              Notifications
            </div>
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 border-b hover:bg-gray-50 cursor-pointer transition ${!notif.is_read ? "bg-blue-50" : ""}`}
                  onClick={() => markAsRead(notif.id)}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-xl">
                      {getNotificationIcon(notif.type)}
                    </span>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{notif.title}</div>
                      <div className="text-xs text-gray-600 mt-1">
                        {notif.message}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(notif.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
