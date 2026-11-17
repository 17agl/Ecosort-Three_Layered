import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  CheckSquare,
  Calendar,
  X
} from "../components/common/Icons";

export default function Notifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStaff();
  const navigate = useNavigate();

  const [filterType, setFilterType] = useState("ALL");

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filterType === "UNREAD" && n.isRead) return false;
      if (filterType === "ALERT" && n.type !== "alert") return false;
      if (filterType === "ASSIGNMENT" && n.type !== "assignment") return false;
      if (filterType === "REMINDER" && n.type !== "reminder") return false;
      return true;
    });
  }, [notifications, filterType]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type) => {
    switch (type) {
      case "alert":
        return <AlertTriangle size={18} color="#dc2626" />;
      case "assignment":
        return <CheckSquare size={18} color="#ea580c" />;
      case "reminder":
        return <Clock size={18} color="#d97706" />;
      case "attendance":
        return <Calendar size={18} color="#2563eb" />;
      default:
        return <CheckCircle size={18} color="#16a34a" />;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Title Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <h1 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
              Notifications & Alerts
            </h1>
            {unreadCount > 0 && (
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "800",
                  backgroundColor: "#fee2e2",
                  color: "#991b1b",
                  padding: "3px 8px",
                  borderRadius: "10px"
                }}
              >
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            New task dispatches, emergency P1 warnings and deadline countdowns
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsRead}
            className="btn btn-secondary"
            style={{ fontSize: "12px", padding: "6px 12px" }}
          >
            Mark All Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "4px" }}>
        {[
          { key: "ALL", label: "All" },
          { key: "UNREAD", label: `Unread (${unreadCount})` },
          { key: "ALERT", label: "Urgent P1" },
          { key: "ASSIGNMENT", label: "Assignments" },
          { key: "REMINDER", label: "Reminders" }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterType(tab.key)}
            style={{
              padding: "6px 12px",
              borderRadius: "16px",
              fontSize: "12px",
              fontWeight: filterType === tab.key ? "700" : "500",
              backgroundColor: filterType === tab.key ? "var(--primary)" : "#ffffff",
              color: filterType === tab.key ? "#ffffff" : "var(--text-secondary)",
              border: "1px solid var(--border-subtle)",
              whiteSpace: "nowrap"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
            <Bell size={36} color="#cbd5e1" style={{ margin: "0 auto 12px" }} />
            <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-main)" }}>
              No notifications
            </h3>
            <p style={{ fontSize: "13px", marginTop: "4px" }}>
              You're completely up to date.
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{
                padding: "16px",
                display: "flex",
                alignItems: "flex-start",
                gap: "14px",
                backgroundColor: item.isRead ? "#ffffff" : "#f0fdf4",
                borderLeft: !item.isRead ? "4px solid var(--primary)" : "1px solid var(--border-subtle)"
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: item.isRead ? "#f8faf8" : "var(--primary-light)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                }}
              >
                {getIcon(item.type)}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                  <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-main)" }}>
                    {item.title}
                  </h3>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>

                <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px", lineHeight: 1.4 }}>
                  {item.message}
                </p>

                <div style={{ marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  {item.taskId ? (
                    <button
                      onClick={() => {
                        markNotificationRead(item.id);
                        navigate(`/tasks/${item.taskId}`);
                      }}
                      className="btn btn-outline-primary"
                      style={{ fontSize: "11px", padding: "4px 10px" }}
                    >
                      Open Task {item.taskId} →
                    </button>
                  ) : <div />}

                  {!item.isRead && (
                    <button
                      onClick={() => markNotificationRead(item.id)}
                      style={{ fontSize: "11px", fontWeight: "600", color: "var(--text-muted)" }}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
