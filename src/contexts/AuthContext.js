// "use client";
// import { createContext, useContext, useState, useEffect } from "react";
// import { authAPI } from "@/lib/api";
// import toast from "react-hot-toast";

// const AuthContext = createContext();

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     // Check for existing user on load
//     const token =
//       localStorage.getItem("token") || localStorage.getItem("access_token");
//     const userData = localStorage.getItem("user");

//     if (token && userData) {
//       try {
//         const parsedUser = JSON.parse(userData);
//         setUser(parsedUser);
//       } catch (e) {
//         console.error("Error parsing user data:", e);
//         localStorage.removeItem("user");
//       }
//     }
//     setLoading(false);
//   }, []);

//   const registerFarmer = async (data) => {
//     try {
//       const response = await authAPI.registerFarmer(data);
//       // After registration, login automatically
//       const loginResult = await authAPI.login({
//         username: data.username,
//         password: data.password,
//       });

//       if (loginResult.data && loginResult.data.token) {
//         setUser(loginResult.data);
//         toast.success("Farmer registered and logged in successfully!");
//         return true;
//       }
//       return false;
//     } catch (error) {
//       toast.error(error.response?.data?.error || "Registration failed");
//       return false;
//     }
//   };

//   const registerBuyer = async (data) => {
//     try {
//       const response = await authAPI.registerBuyer(data);
//       // After registration, login automatically
//       const loginResult = await authAPI.login({
//         username: data.username,
//         password: data.password,
//       });

//       if (loginResult.data && loginResult.data.token) {
//         setUser(loginResult.data);
//         toast.success("Buyer registered and logged in successfully!");
//         return true;
//       }
//       return false;
//     } catch (error) {
//       toast.error(error.response?.data?.error || "Registration failed");
//       return false;
//     }
//   };

//   const login = async (username, password) => {
//     try {
//       const response = await authAPI.login({ username, password });
//       if (response.data && response.data.token) {
//         setUser(response.data);
//         toast.success("Login successful!");
//         return true;
//       }
//       return false;
//     } catch (error) {
//       toast.error(error.response?.data?.error || "Login failed");
//       return false;
//     }
//   };

//   const logout = () => {
//     authAPI.logout();
//     setUser(null);
//     toast.success("Logged out");
//   };

//   return (
//     <AuthContext.Provider
//       value={{ user, loading, registerFarmer, registerBuyer, login, logout }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export const useAuth = () => useContext(AuthContext);
"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authAPI } from "@/lib/api";
import toast from "react-hot-toast";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("access_token");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (e) {
        console.error("Error parsing user data:", e);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const registerFarmer = async (data) => {
    try {
      const response = await authAPI.registerFarmer(data);
      const loginResult = await authAPI.login({
        username: data.username,
        password: data.password,
      });

      if (loginResult.data && loginResult.data.token) {
        localStorage.setItem("token", loginResult.data.token);
        localStorage.setItem("user", JSON.stringify(loginResult.data));
        setUser(loginResult.data);
        toast.success("Farmer registered and logged in successfully!");
        router.push("/farmer/dashboard");
        return true;
      }
      return false;
    } catch (error) {
      toast.error(error.response?.data?.error || "Registration failed");
      return false;
    }
  };

  const registerBuyer = async (data) => {
    try {
      const response = await authAPI.registerBuyer(data);
      const loginResult = await authAPI.login({
        username: data.username,
        password: data.password,
      });

      if (loginResult.data && loginResult.data.token) {
        localStorage.setItem("token", loginResult.data.token);
        localStorage.setItem("user", JSON.stringify(loginResult.data));
        setUser(loginResult.data);
        toast.success("Buyer registered and logged in successfully!");
        router.push("/");
        return true;
      }
      return false;
    } catch (error) {
      toast.error(error.response?.data?.error || "Registration failed");
      return false;
    }
  };

  const registerTransportCompany = async (data) => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/register/transport-company/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
      );

      const result = await response.json();

      if (response.ok) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result));
        setUser(result);
        toast.success("Transport company registered successfully!");
        router.push("/transport/dashboard");
        return true;
      } else {
        toast.error(result.error || "Registration failed");
        return false;
      }
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Failed to register");
      return false;
    }
  };

  const login = async (username, password) => {
    try {
      const response = await authAPI.login({ username, password });

      if (response.data && response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data));
        setUser(response.data);
        toast.success("Login successful!");

        if (response.data.user_type === "farmer") {
          router.push("/farmer/dashboard");
        } else if (response.data.user_type === "buyer") {
          router.push("/");
        } else if (response.data.user_type === "transport_company") {
          router.push("/transport/dashboard");
        } else {
          router.push("/");
        }
        return true;
      }
      return false;
    } catch (error) {
      toast.error(error.response?.data?.error || "Login failed");
      return false;
    }
  };

  const logout = () => {
    console.log("Logout called - clearing user data");
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);
    toast.success("Logged out successfully");
    console.log("Redirecting to homepage...");
    window.location.href = "/"; // Use window.location instead of router.push
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        registerFarmer,
        registerBuyer,
        registerTransportCompany,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);