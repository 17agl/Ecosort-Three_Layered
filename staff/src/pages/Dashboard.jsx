import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import PriorityBadge from "../components/common/PriorityBadge";
import {
  CheckSquare,
  Clock,
  CheckCircle,
  Truck,
  Navigation,
  Camera,
  Play,
  Calendar,
  ChevronRight,
  Shield,
  MapPin,
  AlertTriangle,
  Scale
} from "../components/common/Icons";

export default function Dashboard() {
  const {
    currentStaff,
    metrics,
    tasks,
    activeTask,
    nextTask,
    timerSeconds,
    dutyStatus,
    setDutyStatus,
    startTask
  } = useStaff();

  const navigate = useNavigate();

  // Format seconds to mm:ss or hh:mm:ss
  const formatTimer = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const pendingAndAssigned = tasks.filter(
    (t) => (t.assignedTo === (currentStaff?.id || currentStaff?.employee_id) || !t.assignedTo) && (t.status === "Assigned" || t.status === "Pending")
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* 1. Welcome & Shift Banner */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, #1b5e20, #2e7d32)",
          color: "#ffffff",
          padding: "20px 22px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          boxShadow: "0 8px 24px rgba(27, 94, 32, 0.2)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <img
            src={currentStaff.avatar}
            alt={currentStaff.name}
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid rgba(255, 255, 255, 0.8)",
              boxShadow: "0 4px 10px rgba(0,0,0,0.2)"
            }}
          />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <h1 style={{ fontSize: "20px", fontWeight: "800", letterSpacing: "-0.02em" }}>
                Welcome, {currentStaff.name}
              </h1>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  padding: "3px 8px",
                  borderRadius: "12px",
                  border: "1px solid rgba(255,255,255,0.3)"
                }}
              >
                {currentStaff.id}
              </span>
            </div>
            <p style={{ fontSize: "12px", opacity: 0.95, marginTop: "2px", fontWeight: "600" }}>
              📍 Local Area: {currentStaff.assigned_locality || currentStaff.assignedLocality || currentStaff.ward || "Local Area"} • {currentStaff.role}
            </p>
            <p style={{ fontSize: "11px", opacity: 0.85, marginTop: "2px" }}>
              🚛 {currentStaff?.vehicleAssigned || "Sanitation Hopper #04"} • Shift: {String(currentStaff?.shift || "Morning").split("(")[0]}
            </p>
          </div>
        </div>

        {/* Quick Shift Punch Status Button */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Link
            to="/attendance"
            style={{
              backgroundColor: "#ffffff",
              color: "#1b5e20",
              padding: "10px 16px",
              borderRadius: "12px",
              fontSize: "13px",
              fontWeight: "700",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
            }}
          >
            <Calendar size={16} color="#1b5e20" />
            <span>Shift: {dutyStatus}</span>
          </Link>
        </div>
      </div>

      {/* 2. Top Metric Cards (Matches Municipal Grid) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "14px"
        }}
      >
        <StatCard
          title="Assigned / Pending"
          value={metrics.assignedPending}
          subtitle="Work orders awaiting action"
          icon={CheckSquare}
          color="#ea580c"
        />
        <StatCard
          title="In-Progress"
          value={metrics.inProgress}
          subtitle="Active on-site cleanup"
          icon={Clock}
          color="#2563eb"
        />
        <StatCard
          title="Completed Today"
          value={metrics.completed}
          subtitle="Verified & cleared"
          icon={CheckCircle}
          color="#16a34a"
        />
        <StatCard
          title="Waste Collected"
          value={metrics.totalWasteKg}
          unit="kg"
          subtitle={`${metrics.totalTons} metric tons diverted`}
          icon={Scale}
          color="#1b5e20"
        />
      </div>

      {/* 3. ACTIVE TASK SPOTLIGHT (If task is In-Progress) */}
      {activeTask ? (
        <div
          className="card"
          style={{
            border: "2px solid #2563eb",
            backgroundColor: "#eff6ff",
            padding: "20px",
            boxShadow: "0 6px 20px rgba(37, 99, 235, 0.12)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <span
                  style={{
                    backgroundColor: "#2563eb",
                    color: "#ffffff",
                    fontSize: "10px",
                    fontWeight: "800",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    letterSpacing: "0.04em"
                  }}
                >
                  ACTIVE WORK ORDER IN-PROGRESS
                </span>
                <PriorityBadge priority={activeTask.priority} />
              </div>
              <h2 style={{ fontSize: "17px", fontWeight: "800", color: "#1e3a8a" }}>
                {activeTask.areaName}
              </h2>
              <p style={{ fontSize: "12px", color: "#3b82f6", display: "flex", alignItems: "center", gap: "4px", marginTop: "4px" }}>
                <MapPin size={14} />
                {activeTask.address}
              </p>
            </div>

            {/* Live On-Site Chronometer */}
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "8px 14px",
                borderRadius: "12px",
                border: "1px solid #bfdbfe",
                textAlign: "center"
              }}
            >
              <p style={{ fontSize: "10px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>
                Time on Site
              </p>
              <p style={{ fontSize: "20px", fontWeight: "800", color: "#2563eb", fontFamily: "var(--font-mono)" }}>
                {formatTimer(timerSeconds)}
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: "16px",
              paddingTop: "14px",
              borderTop: "1px solid #dbeafe",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "10px"
            }}
          >
            <div style={{ fontSize: "12px", color: "#1e40af" }}>
              <strong>AI Waste Category:</strong> {activeTask.aiCategory} ({activeTask.aiConfidence}%)
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <Link
                to={`/navigate/${activeTask.id}`}
                className="btn btn-secondary"
                style={{ fontSize: "13px", padding: "8px 14px" }}
              >
                <Navigation size={15} color="#2563eb" />
                <span>Navigate</span>
              </Link>
              <Link
                to={`/tasks/${activeTask.id}/proof`}
                className="btn btn-primary"
                style={{ fontSize: "13px", padding: "8px 16px" }}
              >
                <Camera size={15} />
                <span>Upload Proof & Weigh</span>
              </Link>
            </div>
          </div>
        </div>
      ) : nextTask ? (
        /* If no active task, show NEXT PRIORITY TASK to Accept */
        <div
          className="card"
          style={{
            border: "1px solid #fed7aa",
            backgroundColor: "#fffaf5",
            padding: "18px 20px"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <span
                  style={{
                    backgroundColor: "#ea580c",
                    color: "#ffffff",
                    fontSize: "10px",
                    fontWeight: "800",
                    padding: "2px 7px",
                    borderRadius: "6px"
                  }}
                >
                  NEXT ASSIGNED TASK
                </span>
                <PriorityBadge priority={nextTask.priority} />
              </div>
              <h2 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-main)" }}>
                {nextTask.areaName}
              </h2>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
                📍 {nextTask.address}
              </p>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <Link
                to={`/tasks/${nextTask.id}`}
                className="btn btn-secondary"
                style={{ fontSize: "12px", padding: "7px 12px" }}
              >
                View Details
              </Link>
              <button
                onClick={() => {
                  startTask(nextTask.id);
                  navigate(`/tasks/${nextTask.id}`);
                }}
                className="btn btn-primary"
                style={{ fontSize: "12px", padding: "7px 14px" }}
              >
                <Play size={14} />
                <span>Start Task</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 4. Quick Phone Action Shortcuts */}
      <div>
        <h3
          style={{
            fontSize: "13px",
            fontWeight: "700",
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            marginBottom: "10px"
          }}
        >
          Quick Field Actions
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "10px"
          }}
        >
          <Link
            to="/tasks"
            className="card"
            style={{
              padding: "14px",
              textAlign: "center",
              textDecoration: "none",
              color: "inherit",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              transition: "transform 0.15s, box-shadow 0.15s"
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                backgroundColor: "#e8f5e9",
                color: "#1b5e20",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <CheckSquare size={22} color="#1b5e20" />
            </div>
            <span style={{ fontSize: "13px", fontWeight: "700" }}>My Tasks</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              {metrics.assignedPending} pending
            </span>
          </Link>

          <Link
            to="/navigate"
            className="card"
            style={{
              padding: "14px",
              textAlign: "center",
              textDecoration: "none",
              color: "inherit",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                backgroundColor: "#eff6ff",
                color: "#2563eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Navigation size={22} color="#2563eb" />
            </div>
            <span style={{ fontSize: "13px", fontWeight: "700" }}>GPS Navigation</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Live route</span>
          </Link>

          <Link
            to="/attendance"
            className="card"
            style={{
              padding: "14px",
              textAlign: "center",
              textDecoration: "none",
              color: "inherit",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                backgroundColor: "#fef3c7",
                color: "#b45309",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Calendar size={22} color="#b45309" />
            </div>
            <span style={{ fontSize: "13px", fontWeight: "700" }}>Shift Punch</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{dutyStatus}</span>
          </Link>

          <Link
            to="/history"
            className="card"
            style={{
              padding: "14px",
              textAlign: "center",
              textDecoration: "none",
              color: "inherit",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                backgroundColor: "#f3e8ff",
                color: "#7e22ce",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Clock size={22} color="#7e22ce" />
            </div>
            <span style={{ fontSize: "13px", fontWeight: "700" }}>Task History</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              {metrics.completed} completed
            </span>
          </Link>
        </div>
      </div>

      {/* 5. Assigned Complaints List */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <CheckSquare size={18} color="var(--primary)" />
            <h3 style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)" }}>
              Assigned Field Work Orders
            </h3>
          </div>
          <Link
            to="/tasks"
            style={{ fontSize: "12px", fontWeight: "700", color: "var(--primary)", textDecoration: "none" }}
          >
            View All ({tasks.length}) →
          </Link>
        </div>

        <div style={{ padding: "8px" }}>
          {tasks.slice(0, 4).map((task) => (
            <Link
              key={task.id}
              to={`/tasks/${task.id}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderRadius: "10px",
                textDecoration: "none",
                color: "inherit",
                borderBottom: "1px solid var(--border-subtle)",
                transition: "background-color 0.15s"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <img
                  src={task.imageUrl}
                  alt={task.areaName}
                  style={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "10px",
                    objectFit: "cover",
                    flexShrink: 0
                  }}
                />
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
                      {task.areaName}
                    </span>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                    {task.aiCategory} • 📍 {task.estimatedDistanceKm || 1.2} km away
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <StatusBadge status={task.status} />
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
