import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import {
  Shield,
  Truck,
  Award,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  RefreshCw,
  LogOut,
  Sparkles
} from "../components/common/Icons";

export default function Profile() {
  const { currentStaff, metrics } = useStaff();
  const navigate = useNavigate();
  const [syncMessage, setSyncMessage] = useState("");

  const handleSyncData = () => {
    setSyncMessage("Synchronizing offline queue with Municipal Cloud...");
    setTimeout(() => {
      setSyncMessage("All field records synced successfully!");
      setTimeout(() => setSyncMessage(""), 3000);
    }, 1000);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Page Title */}
      <div>
        <h1 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
          Staff Profile & Team
        </h1>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Official municipal credentials, team hierarchy and vehicle allocation
        </p>
      </div>

      {/* Main Staff Identity Card */}
      <div
        className="card"
        style={{
          padding: "24px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "18px"
        }}
      >
        <img
          src={currentStaff.avatar}
          alt={currentStaff.name}
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            objectFit: "cover",
            border: "3px solid var(--primary-border)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
          }}
        />

        <div style={{ flex: 1, minWidth: "220px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--text-main)" }}>
              {currentStaff.name}
            </h2>
            <span
              style={{
                fontSize: "11px",
                fontWeight: "800",
                backgroundColor: "var(--primary-light)",
                color: "var(--primary)",
                padding: "2px 8px",
                borderRadius: "8px",
                border: "1px solid var(--primary-border)"
              }}
            >
              {currentStaff.id}
            </span>
          </div>

          <p style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-secondary)" }}>
            {currentStaff.role} • {currentStaff.designation}
          </p>
          <p style={{ fontSize: "12px", color: "var(--primary)", fontWeight: "700", marginTop: "2px" }}>
            🛡️ {currentStaff.team} • {currentStaff.assigned_locality || currentStaff.assignedLocality || "Ghaziabad Zone"}
          </p>
        </div>

        {/* Rating Badge */}
        <div
          style={{
            padding: "12px 18px",
            borderRadius: "14px",
            backgroundColor: "#fef3c7",
            border: "1px solid #fde68a",
            textAlign: "center"
          }}
        >
          <span style={{ fontSize: "22px", fontWeight: "800", color: "#b45309" }}>
            ⭐ {currentStaff.rating || "4.8"}
          </span>
          <p style={{ fontSize: "10px", fontWeight: "700", color: "#92400e", textTransform: "uppercase", marginTop: "2px" }}>
            Field Score
          </p>
        </div>
      </div>

      {/* Grid: Municipal Info & Vehicle Allocation */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
        {/* Contact & Official Credentials */}
        <div className="card" style={{ padding: "18px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-main)", marginBottom: "14px" }}>
            Official Field Credentials
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Mail size={16} color="var(--primary)" />
              <div>
                <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Municipal Email</p>
                <p style={{ fontWeight: "600", color: "var(--text-main)" }}>{currentStaff.email}</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Phone size={16} color="var(--primary)" />
              <div>
                <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Official Phone</p>
                <p style={{ fontWeight: "600", color: "var(--text-main)" }}>{currentStaff.phone}</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Shield size={16} color="var(--primary)" />
              <div>
                <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Assigned Locality Jurisdiction</p>
                <p style={{ fontWeight: "600", color: "var(--text-main)" }}>{currentStaff.assigned_locality || currentStaff.assignedLocality || "Ghaziabad Zone"}</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Calendar size={16} color="var(--primary)" />
              <div>
                <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Scheduled Shift</p>
                <p style={{ fontWeight: "600", color: "var(--text-main)" }}>{currentStaff.shift}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Assigned Vehicle Telemetry */}
        <div className="card" style={{ padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-main)" }}>
              Assigned Vehicle & Equipment
            </h3>
            <span
              style={{
                fontSize: "10px",
                fontWeight: "800",
                backgroundColor: "#e8f5e9",
                color: "#1b5e20",
                padding: "2px 6px",
                borderRadius: "6px"
              }}
            >
              GPS ACTIVE
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#f0f4f1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--primary)"
              }}
            >
              <Truck size={24} color="#1b5e20" />
            </div>
            <div>
              <p style={{ fontSize: "15px", fontWeight: "800", color: "var(--text-main)" }}>
                {currentStaff.vehicleAssigned}
              </p>
              <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                Heavy Compactor Truck • 14 Ton Capacity
              </p>
            </div>
          </div>

          {/* Telemetry Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px",
              padding: "12px",
              backgroundColor: "#f8faf8",
              borderRadius: "10px",
              border: "1px solid var(--border-subtle)"
            }}
          >
            <div>
              <p style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>Fuel Level</p>
              <p style={{ fontSize: "15px", fontWeight: "800", color: "var(--primary)" }}>
                {currentStaff.fuelLevel || 78}%
              </p>
            </div>

            <div>
              <p style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>Odometer</p>
              <p style={{ fontSize: "15px", fontWeight: "800", color: "var(--text-main)" }}>
                {(currentStaff.odometerKm || 34210).toLocaleString()} km
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* System Diagnostics & Sync */}
      <div
        className="card"
        style={{
          padding: "16px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px"
        }}
      >
        <div>
          <p style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
            EcoSort AI Staff Field Portal v1.4.0
          </p>
          <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
            PWA Mobile Edition • Local Cache Active • Municipal Sync Online
          </p>
          {syncMessage && (
            <p style={{ fontSize: "12px", color: "var(--primary)", fontWeight: "700", marginTop: "4px" }}>
              ✓ {syncMessage}
            </p>
          )}
        </div>

        <button
          onClick={handleSyncData}
          className="btn btn-secondary"
          style={{ fontSize: "13px" }}
        >
          <RefreshCw size={14} />
          <span>Sync Cloud Ledger</span>
        </button>
      </div>
    </div>
  );
}
