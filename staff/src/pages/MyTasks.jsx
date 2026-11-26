import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import StatusBadge from "../components/common/StatusBadge";
import PriorityBadge from "../components/common/PriorityBadge";
import {
  CheckSquare,
  Search,
  Filter,
  Navigation,
  Play,
  Clock,
  MapPin,
  ChevronRight,
  AlertTriangle
} from "../components/common/Icons";

export default function MyTasks() {
  const { tasks, currentStaff, startTask } = useStaff();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Filter tasks assigned to current staff (or all tasks in staff ward)
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Tab filter
      if (activeTab === "PENDING" && task.status !== "Assigned" && task.status !== "Pending") {
        return false;
      }
      if (activeTab === "IN_PROGRESS" && task.status !== "In-Progress") {
        return false;
      }
      if (activeTab === "P1" && !task.priority?.toLowerCase().includes("p1")) {
        return false;
      }
      if (activeTab === "COMPLETED" && task.status !== "Completed") {
        return false;
      }

      // Priority dropdown
      if (priorityFilter !== "ALL" && task.priority !== priorityFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = task.id.toLowerCase().includes(q);
        const matchesArea = task.areaName.toLowerCase().includes(q);
        const matchesAddress = (task.address || "").toLowerCase().includes(q);
        const matchesCategory = (task.aiCategory || "").toLowerCase().includes(q);
        if (!matchesId && !matchesArea && !matchesAddress && !matchesCategory) {
          return false;
        }
      }

      return true;
    });
  }, [tasks, activeTab, priorityFilter, searchQuery]);

  // Tab counts
  const counts = useMemo(() => {
    return {
      all: tasks.length,
      pending: tasks.filter((t) => t.status === "Assigned" || t.status === "Pending").length,
      inProgress: tasks.filter((t) => t.status === "In-Progress").length,
      p1: tasks.filter((t) => t.priority?.toLowerCase().includes("p1")).length,
      completed: tasks.filter((t) => t.status === "Completed").length
    };
  }, [tasks]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Page Title & Search Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
            My Assigned Tasks
          </h1>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            Assigned complaints & cleanup work orders in {currentStaff.assigned_locality || currentStaff.assignedLocality || "Assigned Locality"}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="form-control form-select"
            style={{ width: "auto", fontSize: "13px", padding: "8px 30px 8px 12px" }}
          >
            <option value="ALL">All Priorities</option>
            <option value="P1 - Immediate">P1 - Immediate</option>
            <option value="P2 - High">P2 - High</option>
            <option value="P3 - Standard">P3 - Standard</option>
          </select>
        </div>
      </div>

      {/* Search Input Bar */}
      <div
        className="card"
        style={{
          padding: "8px 14px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          backgroundColor: "#ffffff"
        }}
      >
        <Search size={18} color="var(--text-muted)" />
        <input
          type="text"
          placeholder="Search by street name, complaint ID, category or area..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            border: "none",
            outline: "none",
            width: "100%",
            fontSize: "13px",
            backgroundColor: "transparent"
          }}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          overflowX: "auto",
          paddingBottom: "4px"
        }}
      >
        {[
          { key: "ALL", label: "All Tasks", count: counts.all },
          { key: "PENDING", label: "Pending", count: counts.pending, color: "#ea580c" },
          { key: "IN_PROGRESS", label: "In-Progress", count: counts.inProgress, color: "#2563eb" },
          { key: "P1", label: "P1 Urgent", count: counts.p1, color: "#dc2626" },
          { key: "COMPLETED", label: "Completed", count: counts.completed, color: "#16a34a" }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: "8px 14px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: activeTab === tab.key ? "700" : "600",
              backgroundColor: activeTab === tab.key ? "var(--primary)" : "#ffffff",
              color: activeTab === tab.key ? "#ffffff" : "var(--text-main)",
              border: `1px solid ${activeTab === tab.key ? "var(--primary)" : "var(--border-subtle)"}`,
              display: "flex",
              alignItems: "center",
              gap: "6px",
              whiteSpace: "nowrap",
              boxShadow: activeTab === tab.key ? "0 2px 6px rgba(27, 94, 32, 0.2)" : "none"
            }}
          >
            <span>{tab.label}</span>
            <span
              style={{
                fontSize: "10px",
                padding: "1px 6px",
                borderRadius: "10px",
                backgroundColor: activeTab === tab.key ? "rgba(255,255,255,0.25)" : "#f0f4f1",
                color: activeTab === tab.key ? "#ffffff" : tab.color || "var(--text-secondary)"
              }}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Task Cards List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {filteredTasks.length === 0 ? (
          <div
            className="card"
            style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)" }}
          >
            <CheckSquare size={36} color="#cbd5e1" style={{ margin: "0 auto 12px" }} />
            <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-main)" }}>
              No complaints found
            </h3>
            <p style={{ fontSize: "13px", marginTop: "4px" }}>
              No tasks match your selected filter or search query.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="card"
              style={{
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                borderLeft: task.status === "In-Progress"
                  ? "4px solid #2563eb"
                  : task.priority?.toLowerCase().includes("p1")
                  ? "4px solid #dc2626"
                  : "1px solid var(--border-subtle)"
              }}
            >
              {/* Header row: ID, priority, status */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "800", color: "var(--primary)" }}>
                    {task.id}
                  </span>
                  <PriorityBadge priority={task.priority} />
                  {task.reportsCount > 1 && (
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: "700",
                        backgroundColor: "#fef3c7",
                        color: "#92400e",
                        padding: "2px 6px",
                        borderRadius: "6px"
                      }}
                    >
                      👥 {task.reportsCount} Reports
                    </span>
                  )}
                </div>

                <StatusBadge status={task.status} />
              </div>

              {/* Main content: image and description */}
              <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                <img
                  src={task.imageUrl}
                  alt={task.areaName}
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "10px",
                    objectFit: "cover",
                    flexShrink: 0
                  }}
                />

                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)", marginBottom: "4px" }}>
                    {task.areaName}
                  </h3>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "4px" }}>
                    <MapPin size={13} color="#4a6356" />
                    <span>{task.address}</span>
                  </p>
                  <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                    Category: <strong style={{ color: "var(--text-main)" }}>{task.aiCategory}</strong> ({task.aiConfidence}% AI match)
                  </p>
                </div>
              </div>

              {/* Citizen note snippet */}
              {task.citizenNotes && (
                <div
                  style={{
                    padding: "8px 12px",
                    backgroundColor: "#f8faf8",
                    borderRadius: "8px",
                    fontSize: "11px",
                    color: "var(--text-secondary)",
                    fontStyle: "italic"
                  }}
                >
                  "{task.citizenNotes}"
                </div>
              )}

              {/* Bottom footer: distance, deadline, action buttons */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "10px",
                  paddingTop: "10px",
                  borderTop: "1px solid var(--border-subtle)"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "11px", color: "var(--text-muted)" }}>
                  <span>📍 {task.estimatedDistanceKm || 1.4} km away</span>
                  <span>⏱️ Due by {new Date(task.deadline).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <Link
                    to={`/navigate/${task.id}`}
                    className="btn btn-secondary"
                    style={{ fontSize: "12px", padding: "6px 12px" }}
                  >
                    <Navigation size={14} color="#2563eb" />
                    <span>GPS</span>
                  </Link>

                  {task.status !== "In-Progress" && task.status !== "Completed" && (
                    <button
                      onClick={() => {
                        startTask(task.id);
                        navigate(`/tasks/${task.id}`);
                      }}
                      className="btn btn-primary"
                      style={{ fontSize: "12px", padding: "6px 14px" }}
                    >
                      <Play size={13} />
                      <span>Start Task</span>
                    </button>
                  )}

                  {task.status === "In-Progress" && (
                    <Link
                      to={`/tasks/${task.id}/proof`}
                      className="btn btn-primary"
                      style={{ fontSize: "12px", padding: "6px 14px" }}
                    >
                      <span>Upload Proof & Weigh</span>
                    </Link>
                  )}

                  <Link
                    to={`/tasks/${task.id}`}
                    className="btn btn-secondary"
                    style={{ fontSize: "12px", padding: "6px 12px" }}
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
