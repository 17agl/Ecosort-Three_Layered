import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import { Shield, Truck } from "../components/common/Icons";

export default function StaffLogin() {
  const { login, isAuthenticated } = useStaff();
  const navigate = useNavigate();

  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Automatically navigate into dashboard if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Synchronous URL auth_token processor
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("auth_token");
      const role = params.get("role");
      if (token && (role === "staff" || !role)) {
        const timer = setTimeout(() => {
          navigate("/", { replace: true });
        }, 100);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.warn("Auth token parse error:", e);
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!staffId.trim() || !password) {
      setError("Please enter your assigned Staff ID and password.");
      return;
    }
    setError("");
    setLoading(true);
    const result = await login(staffId.trim(), password);
    setLoading(false);
    if (result && result.success) {
      if (!result.redirected) {
        navigate("/");
      }
    } else {
      setError(result?.message || "Invalid Staff ID or password.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f4f7f5",
        padding: "20px",
        fontFamily: "var(--font-sans)"
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: "460px",
          width: "100%",
          padding: "36px 32px",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.05)",
          borderRadius: "16px",
          backgroundColor: "#ffffff",
          border: "1px solid #e5ece6"
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #16a34a, #22c55e)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
              boxShadow: "0 6px 16px rgba(22, 163, 74, 0.25)",
              fontSize: "26px"
            }}
          >
            👷
          </div>

          <h1 style={{ fontSize: "22px", fontWeight: "800", color: "#132a1e", margin: "0 0 4px" }}>
            EcoSort<span style={{ color: "#16a34a" }}>AI</span> Staff Portal
          </h1>
          <p style={{ fontSize: "13px", color: "#6b8075", margin: 0 }}>
            Sanitation Field Operations &amp; Task Fulfillment
          </p>
        </div>

        {/* Universal Connected Central Login Notice */}
        <div
          style={{
            background: "#e8f5e9",
            border: "1px solid #c8e6c9",
            borderRadius: "8px",
            padding: "10px 14px",
            marginBottom: "18px",
            fontSize: "12px",
            color: "#1b5e20",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}
        >
          <span>🌐</span>
          <span>
            <strong>Connected Central Login:</strong> Entering a Municipal ID or Citizen Email will automatically route you to their dedicated portal.
          </span>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              border: "1px solid #ef4444",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "16px",
              fontSize: "13px",
              color: "#b91c1c"
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#132a1e", marginBottom: "6px" }}>
              Staff ID / Municipal ID / Email *
            </label>
            <input
              type="text"
              required
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              placeholder="e.g. GNN-SWM-0001, ECO-MUN-0001"
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "8px",
                border: "1px solid #cfe0d2",
                backgroundColor: "#ffffff",
                color: "#132a1e",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#132a1e", marginBottom: "6px" }}>
              Password / Access PIN *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password (e.g. password, staff123)"
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "8px",
                border: "1px solid #cfe0d2",
                backgroundColor: "#ffffff",
                color: "#132a1e",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#16a34a",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 4px 6px -1px rgba(22, 163, 74, 0.2)",
              transition: "background-color 0.15s",
              marginTop: "4px"
            }}
          >
            {loading ? "Authenticating Field Worker..." : "Sign In to Field Dashboard"}
          </button>
        </form>

        {/* Links to Central and Municipal Portals */}
        <div style={{ textAlign: "center", marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #e5ece6", display: "flex", flexDirection: "column", gap: "8px" }}>
          <a
            href="http://localhost:5173/login"
            style={{
              color: "#16a34a",
              fontSize: "12.5px",
              textDecoration: "none",
              fontWeight: "700",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px"
            }}
          >
            <span>🔑</span>
            <span>Sign In via Central EcoSort AI Portal (Port 5173) →</span>
          </a>

          <a
            href="http://localhost:5174/login"
            style={{
              color: "#2563eb",
              fontSize: "12px",
              textDecoration: "none",
              fontWeight: "600",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px"
            }}
          >
            <span>🏛️</span>
            <span>Switch to Municipal Command Portal (Port 5174) →</span>
          </a>
        </div>
      </div>
    </div>
  );
}
