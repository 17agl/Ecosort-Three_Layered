import { useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import StatusBadge from "../components/common/StatusBadge";
import PriorityBadge from "../components/common/PriorityBadge";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Navigation,
  Play,
  Camera,
  Scale,
  Phone,
  Shield,
  CheckCircle,
  ExternalLink,
  Users,
  Eye,
  AlertTriangle
} from "../components/common/Icons";

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, startTask, activeTask, currentStaff } = useStaff();

  const [imageModalOpen, setImageModalOpen] = useState(false);

  const task = useMemo(() => {
    return tasks.find((t) => t.id === id) || tasks[0];
  }, [tasks, id]);

  if (!task) {
    return (
      <div className="card" style={{ padding: "40px 20px", textAlign: "center" }}>
        <p>Task not found.</p>
        <Link to="/tasks" className="btn btn-primary" style={{ marginTop: "12px" }}>
          Back to My Tasks
        </Link>
      </div>
    );
  }

  const isCurrentActive = activeTask && activeTask.id === task.id;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top Navigation & Status Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary"
          style={{ fontSize: "12px", padding: "6px 12px" }}
        >
          <ArrowLeft size={14} />
          <span>Back</span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
        </div>
      </div>

      {/* Title & Location Banner */}
      <div className="card" style={{ padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <span style={{ fontSize: "13px", fontWeight: "800", color: "var(--primary)" }}>
                {task.id}
              </span>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                Reported {new Date(task.createdAt).toLocaleDateString()}
              </span>
            </div>
            <h1 style={{ fontSize: "20px", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
              {task.areaName}
            </h1>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
              <MapPin size={15} color="var(--primary)" />
              <span>{task.address}</span>
            </p>
          </div>

          <Link
            to={`/navigate/${task.id}`}
            className="btn btn-outline-primary"
            style={{ fontSize: "13px" }}
          >
            <Navigation size={15} />
            <span>Open GPS</span>
          </Link>
        </div>

        {/* Workflow Progress Steps */}
        <div
          style={{
            marginTop: "20px",
            paddingTop: "16px",
            borderTop: "1px solid var(--border-subtle)",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "6px",
            textAlign: "center"
          }}
        >
          {[
            { step: "1", title: "Assigned", done: true },
            { step: "2", title: "In-Progress", done: task.status === "In-Progress" || task.status === "Completed" },
            { step: "3", title: "Proof Photo", done: !!task.afterImage || task.status === "Completed" },
            { step: "4", title: "Waste Disposed", done: task.status === "Completed" }
          ].map((s) => (
            <div key={s.step}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  margin: "0 auto 6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: "700",
                  backgroundColor: s.done ? "var(--primary)" : "#f0f4f1",
                  color: s.done ? "#ffffff" : "var(--text-muted)",
                  boxShadow: s.done ? "0 2px 6px rgba(27, 94, 32, 0.2)" : "none"
                }}
              >
                {s.done ? "✓" : s.step}
              </div>
              <span style={{ fontSize: "10px", fontWeight: "600", color: s.done ? "var(--primary)" : "var(--text-muted)" }}>
                {s.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid: Citizen Photo & AI Detection */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
        {/* Citizen Uploaded Image */}
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-header">
            <span style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
              Citizen Complaint Photograph
            </span>
            <button
              onClick={() => setImageModalOpen(true)}
              style={{ fontSize: "11px", fontWeight: "600", color: "var(--primary)", display: "flex", alignItems: "center", gap: "4px" }}
            >
              <Eye size={13} />
              <span>Full View</span>
            </button>
          </div>
          <div style={{ position: "relative", cursor: "pointer" }} onClick={() => setImageModalOpen(true)}>
            <img
              src={task.imageUrl}
              alt={task.areaName}
              style={{ width: "100%", height: "230px", objectFit: "cover", display: "block" }}
            />
            <div
              style={{
                position: "absolute",
                bottom: "10px",
                left: "10px",
                backgroundColor: "rgba(0,0,0,0.75)",
                color: "#ffffff",
                padding: "4px 8px",
                borderRadius: "6px",
                fontSize: "10px",
                fontFamily: "var(--font-mono)"
              }}
            >
              📍 LAT {task.lat} • LNG {task.lng}
            </div>
          </div>
        </div>

        {/* AI Computer Vision Classification */}
        <div className="card" style={{ padding: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                backgroundColor: "var(--primary-light)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--primary)"
              }}
            >
              🤖
            </div>
            <div>
              <p style={{ fontSize: "11px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase" }}>
                EcoSort Vision AI Analysis
              </p>
              <p style={{ fontSize: "14px", fontWeight: "800", color: "var(--text-main)" }}>
                {task.aiCategory}
              </p>
            </div>
          </div>

          {/* AI Confidence Meter */}
          <div style={{ marginBottom: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
              <span style={{ fontWeight: "600", color: "var(--text-secondary)" }}>Classification Confidence</span>
              <span style={{ fontWeight: "800", color: "var(--primary)" }}>{task.aiConfidence}%</span>
            </div>
            <div style={{ height: "8px", borderRadius: "4px", backgroundColor: "#e5ece6", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${task.aiConfidence}%`,
                  backgroundColor: "var(--primary)",
                  borderRadius: "4px"
                }}
              />
            </div>
          </div>

          <div style={{ padding: "10px 12px", backgroundColor: "#f8faf8", borderRadius: "10px", border: "1px solid var(--border-subtle)" }}>
            <p style={{ fontSize: "11px", fontWeight: "700", color: "var(--text-secondary)", marginBottom: "4px" }}>
              AI Computer Vision Reasoning:
            </p>
            <p style={{ fontSize: "12px", color: "var(--text-main)", lineHeight: 1.4 }}>
              {task.aiReasoning || "Detected dense waste accumulation requiring heavy municipal compactor dispatch."}
            </p>
          </div>

          <div style={{ marginTop: "14px", display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-muted)" }}>
            <span>Locality: <strong>{task.areaName || task.ward}</strong></span>
            <span>Severity: <strong>{task.severity}</strong></span>
          </div>
        </div>
      </div>

      {/* Citizen Grievance & Contact Card */}
      <div className="card" style={{ padding: "18px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-main)", marginBottom: "10px" }}>
          Citizen Submitter Information
        </h3>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <p style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-main)" }}>
              {task.citizenName || "Concerned Resident"}
            </p>
            <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              {task.citizenPhone || "+91 98765 43210"} • {task.citizenEmail || "citizen@ecosort.org"}
            </p>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <a
              href={`tel:${task.citizenPhone || "+919876543210"}`}
              className="btn btn-secondary"
              style={{ fontSize: "12px", padding: "7px 12px" }}
            >
              <Phone size={14} color="#1b5e20" />
              <span>Call Citizen</span>
            </a>
          </div>
        </div>

        {task.citizenNotes && (
          <div style={{ marginTop: "12px", padding: "10px 12px", backgroundColor: "#fffbeb", borderRadius: "10px", border: "1px solid #fef3c7" }}>
            <p style={{ fontSize: "11px", fontWeight: "700", color: "#92400e", marginBottom: "2px" }}>
              Citizen Grievance Description:
            </p>
            <p style={{ fontSize: "12px", color: "#78350f", lineHeight: 1.4 }}>
              "{task.citizenNotes}"
            </p>
          </div>
        )}
      </div>

      {/* Primary Action Buttons Bar */}
      <div
        className="card"
        style={{
          padding: "16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
          backgroundColor: "#fdfdfd"
        }}
      >
        <Link
          to={`/navigate/${task.id}`}
          className="btn btn-secondary"
          style={{ flex: 1, minWidth: "140px" }}
        >
          <Navigation size={16} color="#2563eb" />
          <span>GPS Navigation</span>
        </Link>

        {task.status !== "In-Progress" && task.status !== "Completed" ? (
          <button
            onClick={() => startTask(task.id)}
            className="btn btn-primary"
            style={{ flex: 2, minWidth: "180px" }}
          >
            <Play size={16} />
            <span>Accept & Start Task</span>
          </button>
        ) : task.status === "In-Progress" ? (
          <Link
            to={`/tasks/${task.id}/proof`}
            className="btn btn-primary"
            style={{ flex: 2, minWidth: "180px" }}
          >
            <Camera size={16} />
            <span>Upload Cleaning Proof & Weigh</span>
          </Link>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#16a34a", fontWeight: "700", fontSize: "14px" }}>
            <CheckCircle size={18} />
            <span>Task Completed & Verified</span>
          </div>
        )}
      </div>

      {/* Full Image Modal */}
      {imageModalOpen && (
        <div
          onClick={() => setImageModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.85)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px"
          }}
        >
          <div style={{ maxWidth: "800px", width: "100%", textAlign: "center" }}>
            <img
              src={task.imageUrl}
              alt="Citizen report"
              style={{ maxWidth: "100%", maxHeight: "80vh", borderRadius: "12px", objectFit: "contain" }}
            />
            <p style={{ color: "#ffffff", fontSize: "13px", marginTop: "10px" }}>
              Tap anywhere to close
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
