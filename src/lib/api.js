import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/api";
const MEDIA_URL = "http://127.0.0.1:8000/media";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// In frontend/contexts/AuthContext.js
const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  setUser(null);
  toast.success("Logged out successfully");
  router.push("/"); // Add this line to redirect to home page
};

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// Helper function to get full image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  if (imagePath.startsWith("/media/"))
    return `http://127.0.0.1:8000${imagePath}`;
  return `${MEDIA_URL}/${imagePath}`;
};

export const authAPI = {
  registerFarmer: (data) => api.post("/register/farmer/", data),
  registerBuyer: (data) => api.post("/register/buyer/", data),
  login: async (data) => {
    const response = await api.post("/login/", data);
    if (response.data && response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));
    }
    return response;
  },
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export const productAPI = {
  getAll: (params) => api.get("/products/", { params }),
  getOne: (id) => api.get(`/products/${id}/`),
  create: (data) => {
    // If data is FormData, send as multipart/form-data
    if (data instanceof FormData) {
      return api.post("/products/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    return api.post("/products/", data);
  },
  update: (id, data) => {
    if (data instanceof FormData) {
      return api.put(`/products/${id}/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    return api.put(`/products/${id}/`, data);
  },
  delete: (id) => api.delete(`/products/${id}/`),
  updatePrice: (id, price) =>
    api.post(`/products/${id}/update_price/`, { price }),
  getPricePrediction: (id) => api.get(`/products/${id}/price_prediction/`),
};

export const orderAPI = {
  getAll: () => api.get("/orders/"),
  create: (data) => api.post("/orders/", data),
  updateStatus: (id, status) =>
    api.post(`/orders/${id}/update_status/`, { status }),
};

export const aiAPI = {
  translate: (text, targetLang) =>
    api.post("/ai/translate/", { text, target_lang: targetLang }),
  detectDisease: (image) => {
    const formData = new FormData();
    formData.append("image", image);
    return api.post("/ai/detect-disease/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  marketTrends: () => api.get("/market/trends/"),
};

export const disputeAPI = {
  create: (data) => api.post("/disputes/create/", data),
  getAll: () => api.get("/disputes/"),
  getOne: (id) => api.get(`/disputes/${id}/`),
  resolve: (id, resolution, status = "resolved") =>
    api.post(`/disputes/${id}/resolve/`, { resolution, status }),
};

export const chatAPI = {
  getMessages: async (userId) => {
    try {
      const response = await api.get(`/chat/messages/${userId}/`);
      return response;
    } catch (error) {
      console.error("Get messages error:", error);
      return { data: [] };
    }
  },
  sendMessage: async (data) => {
    try {
      const response = await api.post("/chat/send/", data);
      return response;
    } catch (error) {
      console.error("Send message error:", error);
      throw error;
    }
  },
  getUnreadCount: async () => {
    try {
      const response = await api.get("/chat/unread/");
      return response;
    } catch (error) {
      console.error("Get unread count error:", error);
      return { data: { unread_count: 0 } };
    }
  },
};

export const notificationAPI = {
  getNotifications: () => api.get("/notifications/"),
  markRead: (id) => api.post(`/notifications/${id}/read/`),
};

export const paymentAPI = {
  initializePayment: (orderId) =>
    api.post("/payment/initialize/", { order_id: orderId }),
  verifyPayment: (transactionId, orderId) =>
    api.post("/payment/verify/", {
      transaction_id: transactionId,
      order_id: orderId,
    }),
  releasePayment: (orderId) =>
    api.post("/payment/release/", { order_id: orderId }),
};

export default api;
