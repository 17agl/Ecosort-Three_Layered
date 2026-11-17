import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStaff } from "../../context/StaffContext";
import {
  Bell,
  Clock,
  Shield,
  Smartphone,
  CheckCircle,
  AlertTriangle,
  X,
  Truck,
  Users
} from "../common/Icons";

export default function StaffHeader({ onToggleSidebar }) {
  const {
    currentStaff,
    staffList,
    switchStaff,
    metrics,
    dutyStatus,
    setDutyStatus,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    isMobileFrame,
    setIsMobileFrame,
    logout
  } = useStaff();

  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showStaffSwitcher, setShowStaffSwitcher] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  // Clock tick
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const unreadAlerts = notifications.filter((n) => !n.isRead);

  return (
    <header
      style={{
        height: "var(--header-height)",
        backgroundColor: "#ffffff",
        borderBottom: "1px solid var(--border-subtle)",
        position: "sticky",
        top: 0,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.02)"
      }}
    >
      {/* Left: Mobile Toggle & Ward Jurisdiction */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <button
          onClick={onToggleSidebar}
          className="btn-icon"
          style={{
            display: "inline-flex",
            backgroundColor: "#f4f7f5",
            border: "1px solid var(--border-strong)"
          }}
          aria-label="Toggle Navigation"
        >
          <span style={{ fontSize: "18px", fontWeight: "bold" }}>☰</span>
        </button>

        {/* Ward Jurisdiction Badge -> Local Area */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              fontSize: "11px",
              fontWeight: "700",
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              display: "none"
            }}
            className="desktop-only-inline"
          >
            Local Area:
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 12px",
              borderRadius: "8px",
              backgroundColor: "var(--primary-light)",
              border: "1px solid var(--primary-border)",
              fontSize: "12px",
              fontWeight: "700",
              color: "var(--primary)"
            }}
            title="Local Operational Area for this sanitation worker"
          >
            <Shield size={14} color="#1b5e20" />
            <span style={{ maxWidth: "220px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              📍 {currentStaff.assignedLocality || currentStaff.ward || "Navyug Market"}
            </span>
          </div>
        </div>

        {/* Assigned Vehicle */}
        <div
          style={{
            display: "none",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            backgroundColor: "#f8faf8",
            border: "1px solid var(--border-subtle)",
            fontSize: "12px",
            fontWeight: "600",
            color: "var(--text-secondary)"
          }}
          className="desktop-only-flex"
        >
          <Truck size={14} color="#4a6356" />
          <span>{currentStaff.vehicleAssigned}</span>
        </div>
      </div>

      {/* Right: Duty status, Phone View Toggle, Notifications, Profile */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {/* Live Clock */}
        <div
          style={{
            display: "none",
            alignItems: "center",
            gap: "6px",
            fontSize: "12px",
            fontWeight: "600",
            color: "var(--text-muted)",
            fontFamily: "var(--font-mono)"
          }}
          className="desktop-only-flex"
        >
          <Clock size={14} color="#7b9487" />
          <span>{currentTime}</span>
        </div>

        {/* Duty Status Button */}
        <button
          onClick={() => {
            const next = dutyStatus === "On Duty" ? "On Break" : dutyStatus === "On Break" ? "Off Duty" : "On Duty";
            setDutyStatus(next);
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "700",
            backgroundColor: dutyStatus === "On Duty" ? "#e8f5e9" : dutyStatus === "On Break" ? "#fef3c7" : "#fee2e2",
            color: dutyStatus === "On Duty" ? "#1b5e20" : dutyStatus === "On Break" ? "#b45309" : "#b91c1c",
            border: `1px solid ${dutyStatus === "On Duty" ? "#c8e6c9" : dutyStatus === "On Break" ? "#fde68a" : "#fecaca"}`
          }}
          title="Click to toggle Shift Status"
        >
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              backgroundColor: dutyStatus === "On Duty" ? "#10b981" : dutyStatus === "On Break" ? "#f59e0b" : "#ef4444"
            }}
          />
          <span>{dutyStatus.toUpperCase()}</span>
        </button>

        {/* Mobile Device Frame Preview Toggle */}
        <button
          onClick={() => setIsMobileFrame(!isMobileFrame)}
          className="btn-icon desktop-only-flex"
          style={{
            backgroundColor: isMobileFrame ? "var(--primary-light)" : "transparent",
            color: isMobileFrame ? "var(--primary)" : "var(--text-secondary)",
            border: "1px solid var(--border-subtle)"
          }}
          title={isMobileFrame ? "Switch to Full Desktop Width" : "Switch to Mobile Phone Preview Mockup"}
        >
          <Smartphone size={18} />
        </button>

        {/* Notification Bell */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="btn-icon"
            style={{
              position: "relative",
              backgroundColor: showNotifications ? "var(--primary-light)" : "transparent",
              color: unreadAlerts.length > 0 ? "var(--primary)" : "var(--text-secondary)",
              border: "1px solid var(--border-subtle)"
            }}
            aria-label="Staff Notifications"
          >
            <Bell size={18} />
            {unreadAlerts.length > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "6px",
                  right: "6px",
                  width: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  backgroundColor: "#dc2626",
                  color: "#ffffff",
                  fontSize: "10px",
                  fontWeight: "800",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 4px rgba(220, 38, 38, 0.4)"
                }}
              >
                {unreadAlerts.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Drawer */}
          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 10px)",
                right: 0,
                width: "340px",
                maxHeight: "440px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                boxShadow: "0 12px 32px rgba(0,0,0,0.15)",
                border: "1px solid var(--border-subtle)",
                zIndex: 60,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden"
              }}
            >
              <div
                style={{
                  padding: "14px 16px",
                  borderBottom: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Bell size={16} color="var(--primary)" />
                  <span style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-main)" }}>
                    Field Alerts & Notices
                  </span>
                  {unreadAlerts.length > 0 && (
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: "800",
                        backgroundColor: "#fee2e2",
                        color: "#991b1b",
                        padding: "2px 6px",
                        borderRadius: "8px"
                      }}
                    >
                      {unreadAlerts.length} NEW
                    </span>
                  )}
                </div>
                {unreadAlerts.length > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    style={{ fontSize: "11px", fontWeight: "600", color: "var(--primary)" }}
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: "30px 20px", textAlign: "center", color: "var(--text-muted)" }}>
                    <CheckCircle size={32} color="#10b981" style={{ margin: "0 auto 8px" }} />
                    <p style={{ fontSize: "13px" }}>All caught up! No notifications.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.taskId) {
                          navigate(`/tasks/${n.taskId}`);
                          setShowNotifications(false);
                        }
                      }}
                      style={{
                        padding: "10px 12px",
                        borderRadius: "10px",
                        marginBottom: "6px",
                        backgroundColor: n.isRead ? "#ffffff" : "#f0fdf4",
                        border: `1px solid ${n.isRead ? "var(--border-subtle)" : "var(--primary-border)"}`,
                        cursor: "pointer",
                        transition: "all 0.15s"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ fontSize: "12px", fontWeight: "700", color: n.isRead ? "var(--text-main)" : "var(--primary)" }}>
                          {n.title}
                        </span>
                        {!n.isRead && (
                          <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#10b981" }} />
                        )}
                      </div>
                      <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                        {n.message}
                      </p>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px", fontSize: "10px", color: "var(--text-muted)" }}>
                        <span>{new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        {n.taskId && <span style={{ color: "var(--primary)", fontWeight: "600" }}>View Task →</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div style={{ padding: "10px", borderTop: "1px solid var(--border-subtle)", textAlign: "center" }}>
                <Link
                  to="/notifications"
                  onClick={() => setShowNotifications(false)}
                  style={{ fontSize: "12px", fontWeight: "700", color: "var(--primary)", textDecoration: "none" }}
                >
                  View All Notifications →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Staff Profile & Switcher Pill */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowStaffSwitcher(!showStaffSwitcher)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "4px 10px 4px 4px",
              borderRadius: "30px",
              backgroundColor: "#f8faf8",
              border: "1px solid var(--border-subtle)",
              cursor: "pointer"
            }}
          >
            <img
              src={currentStaff.avatar}
              alt={currentStaff.name}
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #ffffff",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
              }}
            />
            <div style={{ textAlign: "left", display: "none" }} className="desktop-only-block">
              <p style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", lineHeight: 1.1 }}>
                {currentStaff.name}
              </p>
              <p style={{ fontSize: "10px", fontWeight: "600", color: "var(--text-muted)", textTransform: "uppercase" }}>
                {currentStaff.role}
              </p>
            </div>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>▼</span>
          </button>

          {/* Quick Staff Switcher Dropdown */}
          {showStaffSwitcher && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: "280px",
                backgroundColor: "#ffffff",
                borderRadius: "14px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                border: "1px solid var(--border-subtle)",
                zIndex: 60,
                padding: "10px"
              }}
            >
              <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-subtle)", marginBottom: "8px" }}>
                <p style={{ fontSize: "11px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Active Staff Member
                </p>
                <p style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
                  {currentStaff.name} ({currentStaff.id})
                </p>
                <p style={{ fontSize: "11px", color: "var(--primary)", fontWeight: "600" }}>
                  ⭐ {currentStaff.rating} • {currentStaff.team}
                </p>
              </div>

              <p style={{ fontSize: "10px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", padding: "4px 10px" }}>
                Switch Field Worker
              </p>
              {staffList.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    switchStaff(s.id);
                    setShowStaffSwitcher(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    backgroundColor: s.id === currentStaff.id ? "var(--primary-light)" : "transparent",
                    color: s.id === currentStaff.id ? "var(--primary)" : "var(--text-main)",
                    textAlign: "left",
                    marginBottom: "4px"
                  }}
                >
                  <img
                    src={s.avatar}
                    alt={s.name}
                    style={{ width: "28px", height: "28px", borderRadius: "50%", objectFit: "cover" }}
                  />
                  <div>
                    <p style={{ fontSize: "12px", fontWeight: "700" }}>{s.name}</p>
                    <p style={{ fontSize: "10px", color: "var(--text-secondary)" }}>{s.role} • {s.id}</p>
                  </div>
                </button>
              ))}

              <div style={{ borderTop: "1px solid var(--border-subtle)", marginTop: "8px", paddingTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <Link
                  to="/profile"
                  onClick={() => setShowStaffSwitcher(false)}
                  style={{
                    display: "block",
                    textAlign: "center",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "var(--primary)",
                    textDecoration: "none"
                  }}
                >
                  View Full Staff Profile →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    if (logout) logout();
                    navigate("/login");
                  }}
                  style={{
                    width: "100%",
                    padding: "6px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#fee2e2",
                    color: "#dc2626",
                    fontSize: "11px",
                    fontWeight: "700",
                    cursor: "pointer"
                  }}
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Visible Prominent Sign Out Button */}
        <button
          type="button"
          onClick={() => {
            if (logout) logout();
            navigate("/login");
          }}
          title="Sign out of Staff Portal"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            border: "1px solid #fecaca",
            backgroundColor: "#fff1f2",
            color: "#e11d48",
            fontSize: "12px",
            fontWeight: "700",
            cursor: "pointer"
          }}
        >
          <span>🚪</span>
          <span>Sign Out</span>
        </button>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .desktop-only-inline { display: inline !important; }
          .desktop-only-flex { display: flex !important; }
          .desktop-only-block { display: block !important; }
        }
      `}</style>
    </header>
  );
}
