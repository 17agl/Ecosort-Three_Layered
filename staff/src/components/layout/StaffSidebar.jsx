import { NavLink, useNavigate } from "react-router-dom";
import { useStaff } from "../../context/StaffContext";
import {
  LayoutDashboard,
  CheckSquare,
  Navigation,
  Clock,
  Calendar,
  Bell,
  Users,
  Shield,
  Truck,
  Sparkles,
  Award
} from "../common/Icons";

export default function StaffSidebar({ isOpen, onClose }) {
  const { currentStaff, metrics, activeTask, logout } = useStaff();
  const navigate = useNavigate();

  const navItems = [
    {
      to: "/",
      label: "My Dashboard",
      icon: LayoutDashboard,
      badge: null
    },
    {
      to: "/tasks",
      label: "My Tasks",
      icon: CheckSquare,
      badge: metrics.assignedPending > 0 ? `${metrics.assignedPending} New` : null,
      badgeColor: "#ea580c"
    },
    {
      to: "/navigate",
      label: "GPS Navigation",
      icon: Navigation,
      badge: activeTask ? "NAV" : null,
      badgeColor: "#2563eb"
    },
    {
      to: "/history",
      label: "Task History",
      icon: Clock,
      badge: `${metrics.completed} Done`,
      badgeColor: "#16a34a"
    },
    {
      to: "/attendance",
      label: "Shift & Attendance",
      icon: Calendar,
      badge: "LOG"
    },
    {
      to: "/notifications",
      label: "Notifications",
      icon: Bell,
      badge: metrics.unreadNotifications > 0 ? metrics.unreadNotifications : null,
      badgeColor: "#dc2626"
    },
    {
      to: "/profile",
      label: "Profile & Team",
      icon: Users,
      badge: null
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(19, 42, 30, 0.4)",
            backdropFilter: "blur(4px)",
            zIndex: 49
          }}
        />
      )}

      <aside
        className={`staff-sidebar ${isOpen ? "open" : ""}`}
        style={{
          width: "var(--sidebar-width)",
          backgroundColor: "#ffffff",
          borderRight: "1px solid var(--border-subtle)",
          position: "fixed",
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
          transition: "transform 0.25s ease",
          transform: isOpen ? "translateX(0)" : undefined
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: "20px 20px 18px",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}
        >
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #1b5e20, #2e7d32)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              boxShadow: "0 4px 10px rgba(27, 94, 32, 0.25)",
              flexShrink: 0
            }}
          >
            <Shield size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  fontSize: "17px",
                  fontWeight: "800",
                  color: "#132a1e",
                  letterSpacing: "-0.02em"
                }}
              >
                EcoSort<span style={{ color: "#2e7d32" }}>AI</span>
              </span>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  background: "#e8f5e9",
                  color: "#1b5e20",
                  padding: "2px 6px",
                  borderRadius: "6px",
                  border: "1px solid #c8e6c9"
                }}
              >
                STAFF
              </span>
            </div>
            <p
              style={{
                fontSize: "11px",
                fontWeight: "600",
                color: "#6b8075",
                letterSpacing: "0.02em",
                textTransform: "uppercase"
              }}
            >
              Field Operations
            </p>
          </div>
        </div>

        {/* Staff Identity Card */}
        <div
          style={{
            margin: "14px 14px 6px",
            padding: "12px",
            borderRadius: "12px",
            backgroundColor: "#f8faf8",
            border: "1px solid var(--border-subtle)",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}
        >
          <img
            src={currentStaff.avatar}
            alt={currentStaff.name}
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid #ffffff",
              boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
            }}
          />
          <div style={{ overflow: "hidden", flex: 1 }}>
            <p
              style={{
                fontSize: "13px",
                fontWeight: "700",
                color: "var(--text-main)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              }}
            >
              {currentStaff.name}
            </p>
            <p style={{ fontSize: "11px", color: "var(--primary)", fontWeight: "600" }}>
              {currentStaff.id} • {currentStaff.team}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          style={{
            padding: "12px",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "4px"
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: "700",
              color: "#8fa599",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "6px 12px 4px"
            }}
          >
            Field Controls
          </div>

          {navItems.map((item) => {
            const IconComp = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={onClose}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: isActive ? "700" : "500",
                  color: isActive ? "#1b5e20" : "#374f42",
                  backgroundColor: isActive ? "#e8f5e9" : "transparent",
                  transition: "all 0.15s ease",
                  textDecoration: "none"
                })}
              >
                {({ isActive }) => (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <IconComp
                        size={18}
                        color={isActive ? "#1b5e20" : "#5a7567"}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: "800",
                          padding: "2px 7px",
                          borderRadius: "10px",
                          backgroundColor: item.badgeColor
                            ? `${item.badgeColor}15`
                            : "#f0f4f1",
                          color: item.badgeColor || "#4a6356",
                          border: `1px solid ${
                            item.badgeColor
                              ? `${item.badgeColor}30`
                              : "#d1ded5"
                          }`
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Sidebar Sign Out Option */}
          <button
            onClick={() => {
              if (logout) logout();
              if (onClose) onClose();
              navigate("/login");
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "9px 12px",
              marginTop: "12px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: "600",
              color: "#dc2626",
              backgroundColor: "#fef2f2",
              border: "1px solid #fee2e2",
              cursor: "pointer",
              width: "100%",
              textAlign: "left"
            }}
          >
            <span style={{ fontSize: "16px" }}>🚪</span>
            <span>Sign Out</span>
          </button>
        </nav>

        {/* Assigned Vehicle Telemetry Footer */}
        <div
          style={{
            padding: "14px 16px",
            borderTop: "1px solid var(--border-subtle)",
            backgroundColor: "#fbfdfb"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <Truck size={16} color="var(--primary)" />
            <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--text-main)" }}>
              Assigned Vehicle
            </span>
          </div>
          <p style={{ fontSize: "11px", fontWeight: "600", color: "var(--text-secondary)" }}>
            {currentStaff.vehicleAssigned}
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "10px",
              color: "var(--text-muted)",
              marginTop: "4px"
            }}
          >
            <span>Shift: {String(currentStaff?.shift || "Morning").split("(")[0]}</span>
            <span style={{ color: "var(--accent-emerald)", fontWeight: "700" }}>● Ready</span>
          </div>
        </div>
      </aside>

      <style>{`
        @media (max-width: 960px) {
          .staff-sidebar {
            transform: translateX(-100%);
          }
          .staff-sidebar.open {
            transform: translateX(0) !important;
          }
        }
      `}</style>
    </>
  );
}
