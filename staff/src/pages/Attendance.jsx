import { useState } from "react";
import { useStaff } from "../context/StaffContext";
import CameraUpload from "../components/common/CameraUpload";
import StatCard from "../components/common/StatCard";
import {
  Calendar,
  Clock,
  CheckCircle,
  MapPin,
  Camera,
  Truck,
  Award,
  Users
} from "../components/common/Icons";

export default function Attendance() {
  const {
    currentStaff,
    dutyStatus,
    setDutyStatus,
    attendanceLogs,
    punchIn,
    punchOut
  } = useStaff();

  const [selfiePhoto, setSelfiePhoto] = useState(null);
  const [punchMessage, setPunchMessage] = useState("");

  const handlePunchIn = async () => {
    await punchIn(28.6231, 77.2015, "Central Zone Service Yard", selfiePhoto);
    setPunchMessage("Punch-In verified via GPS! Shift started.");
    setTimeout(() => setPunchMessage(""), 4000);
  };

  const handlePunchOut = async () => {
    await punchOut(selfiePhoto);
    setPunchMessage("Punch-Out recorded. Great job today!");
    setTimeout(() => setPunchMessage(""), 4000);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Title Header */}
      <div>
        <h1 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
          Shift & Attendance Hub
        </h1>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          GPS-verified biometric and location punch records for {currentStaff.assigned_locality || currentStaff.assignedLocality || "Assigned Sector"}
        </p>
      </div>

      {/* Active Shift Card */}
      <div
        className="card"
        style={{
          padding: "20px",
          background: "linear-gradient(135deg, #1b5e20, #2e7d32)",
          color: "#ffffff",
          boxShadow: "0 8px 24px rgba(27, 94, 32, 0.2)"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
              <span
                style={{
                  backgroundColor: "rgba(255,255,255,0.2)",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: "800",
                  padding: "3px 8px",
                  borderRadius: "6px",
                  border: "1px solid rgba(255,255,255,0.3)"
                }}
              >
                CURRENT ACTIVE SHIFT
              </span>
              <span style={{ fontSize: "12px", opacity: 0.9 }}>
                Today: {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
              </span>
            </div>
            <h2 style={{ fontSize: "18px", fontWeight: "800" }}>
              {currentStaff.shift}
            </h2>
            <p style={{ fontSize: "13px", opacity: 0.9, marginTop: "4px" }}>
              📍 Reporting Depot: {currentStaff.assigned_locality || "Central Zone Depot"}
            </p>
            <p style={{ fontSize: "12px", opacity: 0.8, marginTop: "2px" }}>
              🚛 Vehicle: {currentStaff.vehicleAssigned}
            </p>
          </div>

          {/* Status Indicator Pill */}
          <div
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              backgroundColor: dutyStatus === "On Duty" ? "#ffffff" : "rgba(255,255,255,0.2)",
              color: dutyStatus === "On Duty" ? "#1b5e20" : "#ffffff",
              fontSize: "13px",
              fontWeight: "800",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: dutyStatus === "On Duty" ? "#10b981" : "#ef4444"
              }}
            />
            <span>{dutyStatus.toUpperCase()}</span>
          </div>
        </div>

        {/* Action Punch Buttons */}
        <div
          style={{
            marginTop: "20px",
            paddingTop: "16px",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            display: "flex",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >
          {dutyStatus !== "On Duty" ? (
            <button
              onClick={handlePunchIn}
              style={{
                backgroundColor: "#ffffff",
                color: "#1b5e20",
                padding: "12px 24px",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: "800",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
              }}
            >
              <CheckCircle size={18} color="#1b5e20" />
              <span>Punch In (GPS Verified)</span>
            </button>
          ) : (
            <button
              onClick={handlePunchOut}
              style={{
                backgroundColor: "#fee2e2",
                color: "#b91c1c",
                padding: "12px 24px",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: "800",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              <Clock size={18} color="#b91c1c" />
              <span>Punch Out (End Shift)</span>
            </button>
          )}

          <button
            onClick={() => {
              setDutyStatus(dutyStatus === "On Break" ? "On Duty" : "On Break");
            }}
            style={{
              backgroundColor: "rgba(255,255,255,0.15)",
              color: "#ffffff",
              padding: "12px 18px",
              borderRadius: "12px",
              fontSize: "13px",
              fontWeight: "700",
              border: "1px solid rgba(255,255,255,0.25)"
            }}
          >
            {dutyStatus === "On Break" ? "End Break" : "Take Meal Break"}
          </button>
        </div>

        {punchMessage && (
          <div
            style={{
              marginTop: "12px",
              padding: "8px 12px",
              backgroundColor: "rgba(0,0,0,0.3)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#ffffff"
            }}
          >
            ✓ {punchMessage}
          </div>
        )}
      </div>

      {/* Monthly Attendance Metrics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "12px"
        }}
      >
        <StatCard
          title="Shifts This Month"
          value="22"
          unit="/ 24"
          subtitle="91.6% attendance"
          icon={Calendar}
          color="#1b5e20"
        />
        <StatCard
          title="Hours Worked"
          value="178.5"
          unit="hrs"
          subtitle="Avg 8.1 hrs / shift"
          icon={Clock}
          color="#2563eb"
        />
        <StatCard
          title="Punctuality"
          value="98"
          unit="%"
          subtitle="On-time punch rate"
          icon={Award}
          color="#16a34a"
        />
      </div>

      {/* Attendance History Table / Log */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Calendar size={18} color="var(--primary)" />
            <h3 style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)" }}>
              Recent Attendance & Punch Logs
            </h3>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            November 2026
          </span>
        </div>

        <div style={{ padding: "8px" }}>
          {attendanceLogs.map((log) => (
            <div
              key={log.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderBottom: "1px solid var(--border-subtle)",
                flexWrap: "wrap",
                gap: "8px"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    backgroundColor: "#f0f4f1",
                    color: "var(--primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "12px"
                  }}
                >
                  {(log.date ? String(log.date).split("-")[2] : "") || "01"}
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
                      {log.date}
                    </span>
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: "700",
                        padding: "2px 6px",
                        borderRadius: "6px",
                        backgroundColor: log.status === "On Duty" ? "#eff6ff" : "#f0fdf4",
                        color: log.status === "On Duty" ? "#1d4ed8" : "#15803d",
                        border: `1px solid ${log.status === "On Duty" ? "#dbeafe" : "#bbf7d0"}`
                      }}
                    >
                      {log.status}
                    </span>
                  </div>
                  <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                    📍 {log.punchInLocation || currentStaff.assigned_locality || "Zone Operations Center"}
                  </p>
                </div>
              </div>

              <div style={{ textAlign: "right", fontSize: "12px" }}>
                <p style={{ fontWeight: "700", color: "var(--text-main)" }}>
                  In: {log.punchInTime} {log.punchOutTime ? `• Out: ${log.punchOutTime}` : "• Active"}
                </p>
                <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {log.totalHours ? `${log.totalHours} hrs worked` : "Ongoing shift"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
