import { NavLink } from "react-router-dom";
import { useStaff } from "../../context/StaffContext";
import {
  LayoutDashboard,
  CheckSquare,
  Navigation,
  Calendar,
  Users
} from "../common/Icons";

export default function StaffBottomNav() {
  const { metrics, activeTask } = useStaff();

  return (
    <nav className="staff-bottom-nav">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          isActive ? "bottom-nav-link active" : "bottom-nav-link"
        }
      >
        <LayoutDashboard size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/tasks"
        className={({ isActive }) =>
          isActive ? "bottom-nav-link active" : "bottom-nav-link"
        }
      >
        <div style={{ position: "relative" }}>
          <CheckSquare size={20} />
          {metrics.assignedPending > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-4px",
                right: "-8px",
                width: "16px",
                height: "16px",
                borderRadius: "50%",
                backgroundColor: "#ea580c",
                color: "#ffffff",
                fontSize: "9px",
                fontWeight: "800",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {metrics.assignedPending}
            </span>
          )}
        </div>
        <span>Tasks</span>
      </NavLink>

      <NavLink
        to="/navigate"
        className={({ isActive }) =>
          isActive ? "bottom-nav-link active" : "bottom-nav-link"
        }
      >
        <div
          style={{
            marginTop: "-16px",
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            backgroundColor: "var(--primary)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 6px 16px rgba(27, 94, 32, 0.35)",
            border: "3px solid #ffffff"
          }}
        >
          <Navigation size={22} color="#ffffff" />
        </div>
        <span style={{ marginTop: "2px" }}>GPS</span>
      </NavLink>

      <NavLink
        to="/attendance"
        className={({ isActive }) =>
          isActive ? "bottom-nav-link active" : "bottom-nav-link"
        }
      >
        <Calendar size={20} />
        <span>Shift</span>
      </NavLink>

      <NavLink
        to="/profile"
        className={({ isActive }) =>
          isActive ? "bottom-nav-link active" : "bottom-nav-link"
        }
      >
        <Users size={20} />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
}
