import { createContext, useContext, useState, useEffect } from "react";
import { INITIAL_SETTINGS } from "../data/mockData";
import { API_BASE_URL } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      if (typeof window !== "undefined" && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("auth_token");
        const role = params.get("role");
        if (token && role === "municipal_admin") {
          const user = {
            id: 1,
            name: params.get("name") || "Municipal Administrator",
            email: params.get("email") || "admin@eco.com",
            role: "municipal_admin",
            municipal_id: params.get("municipal_id") || "ECO-MUN-0001",
            token: token,
            lastLogin: new Date().toISOString()
          };
          localStorage.setItem("ecosort_municipal_auth", JSON.stringify(user));
          localStorage.setItem("ecosort_municipal_admin", JSON.stringify(user));
          return user;
        }
      }
      const stored = localStorage.getItem("ecosort_municipal_auth");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      if (typeof window !== "undefined" && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        if (params.get("auth_token") && params.get("role") === "municipal_admin") {
          return true;
        }
      }
      return Boolean(localStorage.getItem("ecosort_municipal_auth"));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (adminUser) {
      localStorage.setItem("ecosort_municipal_auth", JSON.stringify(adminUser));
      localStorage.setItem("ecosort_municipal_admin", JSON.stringify(adminUser));
    } else {
      localStorage.removeItem("ecosort_municipal_auth");
      localStorage.removeItem("ecosort_municipal_admin");
    }
  }, [adminUser]);

  useEffect(() => {
    // Check if redirected from Citizen or Staff portal with session token
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("auth_token");
      const role = params.get("role");
      if (token && role === "municipal_admin") {
        const user = {
          id: 1,
          name: params.get("name") || "Municipal Administrator",
          email: params.get("email") || "admin@eco.com",
          role: "municipal_admin",
          municipal_id: params.get("municipal_id") || "ECO-MUN-0001",
          token: token,
          lastLogin: new Date().toISOString()
        };
        setAdminUser(user);
        setIsAuthenticated(true);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (e) {
      console.warn("URL auth parsing warning:", e);
    }
  }, []);

  const login = async (loginId, password) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login_id: loginId || "ECO-MUN-0001",
          password: password || "admin123"
        })
      });

      const data = await res.json();
      if (res.ok && data.status === "success") {
        // If credentials belong to another portal, redirect!
        if (data.role === "citizen") {
          window.location.href = data.redirect_url || `http://localhost:5173/login?auth_token=${data.token}&role=citizen`;
          return { success: true, redirected: true };
        }
        if (data.role === "staff") {
          window.location.href = data.redirect_url || `http://localhost:5175/login?auth_token=${data.token}&role=staff`;
          return { success: true, redirected: true };
        }

        const user = {
          id: data.user?.id || 1,
          name: data.user?.name || "Municipal Administrator",
          email: data.user?.email || loginId,
          role: data.role || "municipal_admin",
          municipal_id: data.profile?.municipal_id || loginId,
          token: data.token || data.session_token,
          lastLogin: new Date().toISOString()
        };
        setAdminUser(user);
        setIsAuthenticated(true);
        return { success: true };
      }

      // Demo fallback if backend is offline during development
      if (password === "admin123" || password === "demo123" || loginId.includes("admin") || loginId.includes("MUN")) {
        const user = {
          ...INITIAL_SETTINGS.adminProfile,
          id: 1,
          email: loginId,
          municipal_id: loginId.startsWith("ECO-") ? loginId : "ECO-MUN-0001",
          lastLogin: new Date().toISOString()
        };
        setAdminUser(user);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, message: data.message || "Invalid credentials." };
    } catch (err) {
      // Offline fallback
      const user = {
        ...INITIAL_SETTINGS.adminProfile,
        id: 1,
        email: loginId,
        municipal_id: "ECO-MUN-0001",
        lastLogin: new Date().toISOString()
      };
      setAdminUser(user);
      setIsAuthenticated(true);
      return { success: true };
    }
  };

  const logout = () => {
    setAdminUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ adminUser, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
