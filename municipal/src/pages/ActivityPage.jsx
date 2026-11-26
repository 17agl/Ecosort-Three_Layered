import { useState } from "react";
import { useMunicipal } from "../context/MunicipalContext";

export default function ActivityPage() {
  const { activityLogs, refreshBackendData } = useMunicipal();
  const [filter, setFilter] = useState("ALL");

  const actionColors = {
    login: "#2563eb",
    complaint_submitted: "#16a34a",
    task_assigned: "#d97706",
    task_started: "#7c3aed",
    proof_uploaded: "#0891b2",
    task_verified: "#15803d",
    attendance: "#6d28d9",
  };

  const logs = Array.isArray(activityLogs) ? activityLogs : (activityLogs?.logs || []);

  const filtered = filter === "ALL" ? logs : logs.filter(l =>
    (l.action || "").toLowerCase().includes(filter.toLowerCase()) ||
    (l.role || "").toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div style={{ padding: "24px", maxWidth: "1100px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "800", color: "#132a1e" }}>📋 Activity &amp; Audit History</h2>
          <p style={{ margin: "4px 0 0", color: "#7b9487", fontSize: "13px" }}>Complete log of all system actions across all three portals.</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="form-control form-select"
            style={{ fontSize: "13px", padding: "6px 28px 6px 10px", width: "auto" }}
          >
            <option value="ALL">All Actions</option>
            <option value="login">Logins</option>
            <option value="complaint">Complaints</option>
            <option value="task">Tasks</option>
            <option value="proof">Proof Uploads</option>
            <option value="verified">Verifications</option>
            <option value="attendance">Attendance</option>
          </select>
          <button
            onClick={refreshBackendData}
            className="btn btn-secondary"
            style={{ fontSize: "12px", padding: "6px 14px" }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <div style={{ padding: "48px", textAlign: "center", color: "#7b9487" }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>📭</div>
            <div style={{ fontSize: "15px", fontWeight: "600" }}>No activity logs yet.</div>
            <div style={{ fontSize: "13px", marginTop: "4px" }}>Logs appear as users login, submit complaints, and complete tasks.</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#f4f7f5", borderBottom: "1px solid #e2ebe5" }}>
                <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#4a6356", fontSize: "11px", textTransform: "uppercase" }}>Time</th>
                <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#4a6356", fontSize: "11px", textTransform: "uppercase" }}>User</th>
                <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#4a6356", fontSize: "11px", textTransform: "uppercase" }}>Role</th>
                <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#4a6356", fontSize: "11px", textTransform: "uppercase" }}>Action</th>
                <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#4a6356", fontSize: "11px", textTransform: "uppercase" }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => {
                const action = log.action || "";
                const color = Object.entries(actionColors).find(([k]) => action.includes(k))?.[1] || "#6b7280";
                return (
                  <tr key={log.id || i} style={{ borderBottom: "1px solid #f0f4f1", background: i % 2 === 0 ? "#fff" : "#fafcfa" }}>
                    <td style={{ padding: "10px 14px", color: "#4a6356", whiteSpace: "nowrap" }}>
                      {log.created_at ? new Date(log.created_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : "—"}
                    </td>
                    <td style={{ padding: "10px 14px", fontWeight: "600", color: "#132a1e" }}>{log.user_name || log.user_id || "—"}</td>
                    <td style={{ padding: "10px 14px" }}>
                      <span style={{ padding: "2px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "700",
                        background: log.role === "citizen" ? "#dcfce7" : log.role === "staff" ? "#dbeafe" : "#fef3c7",
                        color: log.role === "citizen" ? "#15803d" : log.role === "staff" ? "#1d4ed8" : "#b45309"
                      }}>
                        {(log.role || "system").replace("_", " ").toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <span style={{ padding: "2px 10px", borderRadius: "12px", fontSize: "11.5px", fontWeight: "700",
                        background: color + "1a", color
                      }}>
                        {action.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td style={{ padding: "10px 14px", color: "#4a6356", maxWidth: "320px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {log.details || log.entity_type ? `${log.entity_type || ""} ${log.entity_id || ""}`.trim() : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ marginTop: "12px", fontSize: "12px", color: "#7b9487", textAlign: "right" }}>
        Showing {filtered.length} of {logs.length} records • Auto-refreshes every 3.5 seconds
      </div>
    </div>
  );
}
