import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

function Login() {
  const navigate = useNavigate();
  const passwordRef = useRef(null);

  const [formData, setFormData] = useState({
    loginId: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto-login if redirected with auth_token from municipal or staff portal
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("auth_token");
      const role = params.get("role");
      if (token && role === "citizen") {
        const userObj = {
          name: params.get("name") || "Citizen",
          email: params.get("email") || "citizen@ecosort.org",
          role: "citizen",
          session_token: token,
          token: token,
        };
        localStorage.setItem("ecosort_user", JSON.stringify(userObj));
        window.history.replaceState({}, document.title, window.location.pathname);
        navigate("/dashboard");
      }
    } catch (e) {
      console.warn("Auto-login error:", e);
    }
  }, [navigate]);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const executeLogin = async (id, pw) => {
    setError("");
    const cleanId = (id || formData.loginId).trim();
    const cleanPw = pw || passwordRef.current?.value || formData.password;

    if (!cleanId || !cleanPw) {
      setError("Please enter your Login ID / Email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          login_id: cleanId,
          password: cleanPw,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Invalid credentials or account not found.");
      }

      // Check role & redirect to appropriate portal
      if (data.role === "citizen") {
        const userPayload = JSON.stringify(data.user);
        if (rememberMe) {
          localStorage.setItem("ecosort_user", userPayload);
        } else {
          sessionStorage.setItem("ecosort_user", userPayload);
        }
        navigate("/dashboard");
      } else if (data.role === "staff") {
        // Redirect to Staff Portal on Port 5175
        const empId = data.profile?.staff_id || data.staff?.staff_id || data.staff?.employee_id || "GNN-SWM-0001";
        const safeName = data.user?.name || data.staff?.full_name || "Staff Member";
        const redirectUrl =
          data.redirect_url ||
          `http://localhost:5175/?auth_token=${data.token}&role=staff&emp_id=${encodeURIComponent(
            empId
          )}&name=${encodeURIComponent(safeName)}`;
        window.location.href = redirectUrl;
      } else if (data.role === "municipal_admin") {
        // Redirect to Municipal Portal on Port 5174
        const munId = data.profile?.municipal_id || "ECO-MUN-0001";
        const safeName = data.user?.name || "Admin";
        const redirectUrl =
          data.redirect_url ||
          `http://localhost:5174/?auth_token=${data.token}&role=municipal_admin&municipal_id=${encodeURIComponent(
            munId
          )}&name=${encodeURIComponent(safeName)}`;
        window.location.href = redirectUrl;
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    executeLogin();
  };

  return (
    <div className="auth-page-mobile">
      {/* Hero section */}
      <div className="auth-hero">
        <div className="auth-hero-icon">♻️</div>
        <h1 className="auth-hero-title">EcoSort AI</h1>
        <p className="auth-hero-subtitle">Unified Waste Management Platform</p>
      </div>

      {/* Card */}
      <div className="auth-card-mobile">
        <h2 className="auth-card-heading">Sign In</h2>
        <p className="auth-card-sub" style={{ fontSize: "12px", color: "#666", marginBottom: "20px" }}>
          Enter your registered email (Citizen) or assigned ID (Staff &amp; Municipal)
        </p>

        <form onSubmit={handleSubmit} className="auth-form-mobile">
          <div className="auth-field">
            <label htmlFor="loginId">Login Identifier (Email / Staff ID / Municipal ID)</label>
            <input
              id="loginId"
              name="loginId"
              type="text"
              placeholder="e.g. angel@gmail.com, GNN-SWM-0001, ECO-MUN-0001"
              value={formData.loginId}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-password-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                onInput={handleChange}
                ref={passwordRef}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="auth-remember-row">
            <label className="auth-remember-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>
          </div>

          {error && (
            <div className="auth-error-box" style={{ padding: "8px 12px", fontSize: "12px" }}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? (
              <span className="auth-btn-loading">
                <span className="auth-spinner" />
                Authenticating...
              </span>
            ) : (
              "Sign In to EcoSort Portal"
            )}
          </button>
        </form>

        <p className="auth-switch-text" style={{ marginTop: "14px" }}>
          Citizen self-registration:{" "}
          <Link to="/register" className="auth-switch-link">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
