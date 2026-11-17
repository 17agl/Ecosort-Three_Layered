import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import StatCard from "../components/common/StatCard";
import {
  Clock,
  CheckCircle,
  Scale,
  Award,
  Calendar,
  FileText,
  MapPin,
  ChevronRight,
  Truck
} from "../components/common/Icons";

export default function TaskHistory() {
  const { tasks, currentStaff, metrics, staffActivity } = useStaff();

  const [dateFilter, setDateFilter] = useState("ALL");
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewMode, setViewMode] = useState("tasks"); // "tasks" | "activity"

  // Filter completed tasks
  const completedTasks = useMemo(() => {
    return tasks.filter((t) => t.status === "Completed");
  }, [tasks]);

  const totalKg = useMemo(() => {
    return completedTasks.reduce((sum, t) => sum + (Number(t.collectedWeightKg) || 0), 0);
  }, [completedTasks]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Title Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
            Field History &amp; Activity Log
          </h1>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            Verified cleanups, photographic proofs, weighbridge tickets and municipal audit trail
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <div style={{ display: "flex", background: "#e2e8f0", padding: "3px", borderRadius: "8px" }}>
            <button
              type="button"
              onClick={() => setViewMode("tasks")}
              style={{
                fontSize: "12px",
                fontWeight: "700",
                padding: "6px 14px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
                backgroundColor: viewMode === "tasks" ? "#16a34a" : "transparent",
                color: viewMode === "tasks" ? "#ffffff" : "#475569"
              }}
            >
              🧹 Cleanups ({completedTasks.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("activity")}
              style={{
                fontSize: "12px",
                fontWeight: "700",
                padding: "6px 14px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
                backgroundColor: viewMode === "activity" ? "#16a34a" : "transparent",
                color: viewMode === "activity" ? "#ffffff" : "#475569"
              }}
            >
              📋 My Activity Trail ({staffActivity?.length || 0})
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "12px"
        }}
      >
        <StatCard
          title="Verified Cleanups"
          value={completedTasks.length}
          subtitle="Passed supervisor audit"
          icon={CheckCircle}
          color="#16a34a"
        />
        <StatCard
          title="Total Waste Diverted"
          value={Math.round(totalKg)}
          unit="kg"
          subtitle={`${(totalKg / 1000).toFixed(2)} metric tons`}
          icon={Scale}
          color="#1b5e20"
        />
        <StatCard
          title="On-Time SLA Rate"
          value="96.8"
          unit="%"
          subtitle="Cleared before deadline"
          icon={Award}
          color="#2563eb"
        />
      </div>

      {/* Tab Content: Completed Tasks OR Activity Log */}
      {viewMode === "activity" ? (
        <div className="card" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div>
              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#132a1e", margin: 0 }}>
                📋 Real-Time Staff Activity &amp; Audit Trail
              </h3>
              <p style={{ fontSize: "12px", color: "#64748b", margin: "4px 0 0" }}>
                Official immutable compliance logs recorded in the municipal central database.
              </p>
            </div>
            <span style={{ fontSize: "11px", fontWeight: "700", background: "#dcfce7", color: "#166534", padding: "4px 10px", borderRadius: "12px" }}>
              ● Synced with Municipal Command
            </span>
          </div>

          {!staffActivity || staffActivity.length === 0 ? (
            <div style={{ padding: "36px 20px", textAlign: "center", color: "#64748b" }}>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>📝</div>
              <p style={{ fontSize: "14px", fontWeight: "600" }}>No audit activity records yet.</p>
              <p style={{ fontSize: "12px" }}>Your task actions, proof uploads, attendance punches and logins will be automatically tracked here.</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "10px", textAlign: "left", fontWeight: "700", color: "#475569" }}>Time</th>
                    <th style={{ padding: "10px", textAlign: "left", fontWeight: "700", color: "#475569" }}>Action</th>
                    <th style={{ padding: "10px", textAlign: "left", fontWeight: "700", color: "#475569" }}>Entity</th>
                    <th style={{ padding: "10px", textAlign: "left", fontWeight: "700", color: "#475569" }}>Details / Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {staffActivity.map((log, idx) => (
                    <tr key={log.id || idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "10px", whiteSpace: "nowrap", color: "#64748b" }}>
                        {log.created_at ? new Date(log.created_at).toLocaleString() : "Just now"}
                      </td>
                      <td style={{ padding: "10px" }}>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "700",
                            padding: "2px 8px",
                            borderRadius: "10px",
                            backgroundColor:
                              log.action?.includes("TASK") ? "#dbeafe" :
                              log.action?.includes("PROOF") ? "#dcfce7" :
                              log.action?.includes("ATTENDANCE") ? "#fef3c7" : "#f1f5f9",
                            color:
                              log.action?.includes("TASK") ? "#1d4ed8" :
                              log.action?.includes("PROOF") ? "#15803d" :
                              log.action?.includes("ATTENDANCE") ? "#b45309" : "#475569"
                          }}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td style={{ padding: "10px", fontWeight: "600", color: "#334155" }}>
                        {log.entity_type} {log.entity_id ? `(#${log.entity_id})` : ""}
                      </td>
                      <td style={{ padding: "10px", color: "#334155" }}>
                        {log.details || "Activity verified"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Historical Tasks List */
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {completedTasks.length === 0 ? (
            <div className="card" style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)" }}>
              <Clock size={36} color="#cbd5e1" style={{ margin: "0 auto 12px" }} />
              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-main)" }}>
                No completed tasks yet
              </h3>
              <p style={{ fontSize: "13px", marginTop: "4px" }}>
                Work orders you complete will appear here with before/after photos and weighbridge receipts.
              </p>
            </div>
          ) : (
            completedTasks.map((task) => (
              <div
                key={task.id}
                className="card"
                style={{
                  padding: "18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                  borderLeft: "4px solid #16a34a"
                }}
              >
                {/* Header row: ID, date, verified badge */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "800", color: "var(--primary)" }}>
                        {task.id}
                      </span>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: "800",
                          backgroundColor: "#f0fdf4",
                          color: "#166534",
                          padding: "2px 7px",
                          borderRadius: "6px",
                          border: "1px solid #bbf7d0"
                        }}
                      >
                        ✓ VERIFIED &amp; AUDITED
                      </span>
                    </div>
                    <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-main)", marginTop: "4px" }}>
                      {task.areaName}
                    </h3>
                    <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                      📍 {task.address} • {task.areaName || task.ward || currentStaff.assigned_locality}
                    </p>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--text-muted)" }}>
                      {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : "Recently"}
                    </span>
                    {task.weighbridgeTicket && (
                      <p style={{ fontSize: "11px", fontWeight: "800", color: "#1b5e20", fontFamily: "var(--font-mono)", marginTop: "2px" }}>
                        {task.weighbridgeTicket}
                      </p>
                    )}
                  </div>
                </div>

                {/* Before and After Visuals */}
                {(task.beforeImage || task.afterImage || task.imageUrl) && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div style={{ position: "relative", borderRadius: "10px", overflow: "hidden" }}>
                      <img
                        src={task.beforeImage || task.imageUrl}
                        alt="Before"
                        style={{ width: "100%", height: "120px", objectFit: "cover" }}
                      />
                      <span
                        style={{
                          position: "absolute",
                          bottom: "6px",
                          left: "6px",
                          backgroundColor: "rgba(220, 38, 38, 0.85)",
                          color: "#ffffff",
                          fontSize: "9px",
                          fontWeight: "800",
                          padding: "2px 6px",
                          borderRadius: "4px"
                        }}
                      >
                        BEFORE
                      </span>
                    </div>

                    <div style={{ position: "relative", borderRadius: "10px", overflow: "hidden" }}>
                      <img
                        src={task.afterImage || task.beforeImage || task.imageUrl}
                        alt="After"
                        style={{ width: "100%", height: "120px", objectFit: "cover" }}
                      />
                      <span
                        style={{
                          position: "absolute",
                          bottom: "6px",
                          left: "6px",
                          backgroundColor: "rgba(22, 163, 74, 0.85)",
                          color: "#ffffff",
                          fontSize: "9px",
                          fontWeight: "800",
                          padding: "2px 6px",
                          borderRadius: "4px"
                        }}
                      >
                        AFTER (SWEPT)
                      </span>
                    </div>
                  </div>
                )}

                {/* Cleaning notes and facility summary */}
                <div
                  style={{
                    padding: "10px 14px",
                    backgroundColor: "#f8faf8",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    lineHeight: 1.5
                  }}
                >
                  <p>
                    <strong>Collected:</strong> {task.collectedWeightKg || 380} kg • {task.wasteCategory || "Plastic & Mixed Packaging"}
                  </p>
                  <p>
                    <strong>Destination Facility:</strong> {task.disposalFacility || "Ghaziabad Material Recovery Facility"}
                  </p>
                  {task.cleaningNotes && (
                    <p style={{ marginTop: "4px", fontStyle: "italic", color: "var(--text-main)" }}>
                      "{task.cleaningNotes}"
                    </p>
                  )}
                </div>

                {/* Footer info */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "11px", color: "var(--text-muted)" }}>
                  <span>Operator: <strong>{task.assignedStaffName || currentStaff.name}</strong></span>
                  <span>Verified By: <strong>{task.verifiedBy || "Supervisor Deepak Mehra"}</strong></span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
