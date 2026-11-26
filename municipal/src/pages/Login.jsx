import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Shield } from "../components/common/Icons";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Belt-and-suspenders: direct auth_token handler for race-condition safety
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("auth_token");
    const role = params.get("role");
    if (token && role === "municipal_admin") {
      const timer = setTimeout(() => {
        navigate("/", { replace: true });
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginId.trim() || !password) {
      setError("Please enter your Municipal ID and password.");
      return;
    }
    setError("");
    setLoading(true);
    const result = await login(loginId.trim(), password);
    setLoading(false);
    if (result && result.success) {
      if (!result.redirected) {
        navigate("/");
      }
    } else {
      setError(result?.message || "Invalid Municipal ID, Staff ID, or password.");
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
        padding: "20px"
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: "460px",
          width: "100%",
          padding: "36px 32px",
          boxShadow: "var(--shadow-lg)",
          borderRadius: "var(--radius-xl)"
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #1b5e20, #2e7d32)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
              boxShadow: "0 6px 16px rgba(27, 94, 32, 0.25)"
            }}
          >
            <Shield size={28} />
          </div>

          <h1 style={{ fontSize: "22px", fontWeight: "800", color: "#132a1e" }}>
            EcoSort<span style={{ color: "#2e7d32" }}>AI</span> Municipal
          </h1>
          <p style={{ fontSize: "13px", color: "#6b8075", marginTop: "4px" }}>
            Central Municipal Command &amp; Field Synchronization
          </p>
        </div>

        {/* Universal Login Notice */}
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
            <strong>Connected Central Login:</strong> Entering a Citizen or Staff ID will automatically route you to their dedicated portal.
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
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Login Identifier (Municipal ID / Staff ID / Email)</label>
            <input
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="e.g. ECO-MUN-0001, GNN-SWM-0001, citizen@ecosort.org"
              className="form-control"
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Password / PIN</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="form-control"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%", padding: "12px", marginTop: "6px" }}
          >
            {loading ? "Authenticating Authority..." : "Sign In to Municipal Portal"}
          </button>
        </form>

        {/* Link to Central Portal */}
        <div style={{ textAlign: "center", marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--border-subtle)" }}>
          <a
            href="http://localhost:5173/login"
            style={{
              color: "#1b5e20",
              fontSize: "13px",
              textDecoration: "none",
              fontWeight: "600",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px"
            }}
          >
            <span>🔑</span>
            <span>Sign In via Central EcoSort AI Portal (Port 5173) →</span>
          </a>
        </div>
      </div>
    </div>
  );
}
