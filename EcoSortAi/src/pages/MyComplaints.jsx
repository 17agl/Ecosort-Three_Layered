import { useState, useEffect } from "react";
import { getMyComplaints } from "../services/api";

const STATUS_COLOR = {
  pending: "#f57c00",
  assigned: "#1976d2",
  in_progress: "#7b1fa2",
  proof_uploaded: "#0097a7",
  resolved: "#2e7d32",
  completed: "#2e7d32",
};

const STATUS_LABEL = {
  pending: "🕐 Pending Review",
  assigned: "👷 Staff Assigned",
  in_progress: "🔄 Cleanup In Progress",
  proof_uploaded: "📸 Proof Uploaded — Verifying",
  resolved: "✅ Resolved",
  completed: "✅ Resolved",
};

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyComplaints()
      .then((data) => {
        setComplaints(data.complaints || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: 32, textAlign: "center" }}>Loading your complaints...</div>;
  if (error) return <div style={{ padding: 32, color: "#c62828" }}>⚠️ {error}</div>;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 16px" }}>
      <h2 style={{ color: "#1b5e20", marginBottom: 8 }}>📋 My Complaints</h2>
      <p style={{ color: "#555", marginBottom: 24, fontSize: 14 }}>
        Track the status of your garbage complaints.
      </p>

      {complaints.length === 0 && (
        <div style={{ textAlign: "center", color: "#888", padding: 40 }}>
          No complaints submitted yet.{" "}
          <a href="/report-garbage" style={{ color: "#2e7d32" }}>Report one now!</a>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {complaints.map((c) => (
          <div
            key={c.complaint_id}
            style={{
              background: "#fff",
              border: "1px solid #e0e0e0",
              borderLeft: `4px solid ${STATUS_COLOR[c.status] || "#9e9e9e"}`,
              borderRadius: 8,
              padding: 16,
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: "#212121" }}>
                  {c.area_name}
                </div>
                <div style={{ fontSize: 13, color: "#666", marginTop: 2 }}>
                  {c.address} · {c.ward}
                </div>
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: STATUS_COLOR[c.status] || "#9e9e9e",
                  background: `${STATUS_COLOR[c.status]}18` || "#f5f5f5",
                  padding: "4px 10px",
                  borderRadius: 20,
                  whiteSpace: "nowrap",
                }}
              >
                {STATUS_LABEL[c.status] || c.status}
              </div>
            </div>

            <div style={{ marginTop: 10, display: "flex", gap: 16, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, background: "#f5f5f5", padding: "2px 8px", borderRadius: 12 }}>
                🗑️ {c.waste_type}
              </span>
              <span style={{ fontSize: 12, background: "#f5f5f5", padding: "2px 8px", borderRadius: 12 }}>
                ⚠️ {c.severity}
              </span>
              <span style={{ fontSize: 12, color: "#888" }}>
                ID: <strong>{c.complaint_id}</strong>
              </span>
            </div>

            {c.description && (
              <div style={{ marginTop: 8, fontSize: 13, color: "#555" }}>
                {c.description}
              </div>
            )}

            <div style={{ marginTop: 8, fontSize: 11, color: "#aaa" }}>
              Submitted: {new Date(c.created_at).toLocaleString("en-IN")}
            </div>

            {/* Progress tracker */}
            <div style={{ marginTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#aaa", marginBottom: 4 }}>
                <span>Submitted</span><span>Assigned</span><span>Cleaning</span><span>Verified</span>
              </div>
              <div style={{ height: 4, background: "#e0e0e0", borderRadius: 4, position: "relative" }}>
                <div
                  style={{
                    height: "100%",
                    borderRadius: 4,
                    background: STATUS_COLOR[c.status] || "#9e9e9e",
                    width: c.status === "pending" ? "10%"
                      : c.status === "assigned" ? "35%"
                      : c.status === "in_progress" ? "60%"
                      : c.status === "proof_uploaded" ? "80%"
                      : "100%",
                    transition: "width 0.5s ease",
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
