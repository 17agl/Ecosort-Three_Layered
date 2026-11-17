import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";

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

  // Belt-and-suspenders: direct auth_token handler in case context hasn't resolved yet
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("auth_token");
    const role = params.get("role");
    if (token && role === "staff") {
      // Context will also process this — just give it a moment then navigate
      const timer = setTimeout(() => {
        navigate("/", { replace: true });
      }, 400);
      return () => clearTimeout(timer);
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
    if (result.success) {
      if (!result.redirected) {
        navigate("/");
      }
    } else {
      setError(result.message || "Invalid Staff ID or password.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0f172a",
        padding: "16px",
        fontFamily: "Inter, system-ui, sans-serif"
      }}
    >
      <div
        style={{
          maxWidth: "430px",
          width: "100%",
          backgroundColor: "#1e293b",
          border: "1px solid #334155",
          borderRadius: "16px",
          padding: "32px 24px",
          color: "#f8fafc",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)"
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #16a34a, #22c55e)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px",
              fontSize: "26px",
              boxShadow: "0 0 20px rgba(34, 197, 94, 0.4)"
            }}
          >
            👷
          </div>
          <h1 style={{ fontSize: "20px", fontWeight: "700", margin: "0 0 4px" }}>
            EcoSort<span style={{ color: "#4ade80" }}>AI</span> Staff Portal
          </h1>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>
            Sanitation Field Operations &amp; Task Fulfillment
          </p>
        </div>

        {/* Unified notice */}
        <div
          style={{
            backgroundColor: "rgba(34, 197, 94, 0.1)",
            border: "1px solid rgba(34, 197, 94, 0.3)",
            borderRadius: "8px",
            padding: "8px 12px",
            fontSize: "11.5px",
            color: "#86efac",
            marginBottom: "16px"
          }}
        >
          🌐 <strong>Unified Access:</strong> Entering a Municipal or Citizen ID will automatically redirect to their authorized portal.
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.15)",
              border: "1px solid #ef4444",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "16px",
              fontSize: "13px",
              color: "#fca5a5"
            }}
          >
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#cbd5e1", marginBottom: "6px" }}>
              Staff ID / Municipal ID / Email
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
                border: "1px solid #475569",
                backgroundColor: "#0f172a",
                color: "#f8fafc",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#cbd5e1", marginBottom: "6px" }}>
              Password / Access PIN
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "8px",
                border: "1px solid #475569",
                backgroundColor: "#0f172a",
                color: "#f8fafc",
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
              fontWeight: "600",
              cursor: "pointer",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.2)",
              transition: "background-color 0.15s"
            }}
          >
            {loading ? "Authenticating Field Worker..." : "Sign In to Field Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
