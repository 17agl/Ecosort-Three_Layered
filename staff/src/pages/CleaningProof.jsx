import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import CameraUpload from "../components/common/CameraUpload";
import {
  Camera,
  ArrowLeft,
  CheckCircle,
  MapPin,
  Clock,
  Sparkles,
  Scale
} from "../components/common/Icons";

const BEFORE_SAMPLES = [
  {
    label: "Plastic Culvert Dump",
    url: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80"
  },
  {
    label: "Overflowing Street Bins",
    url: "https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=800&q=80"
  },
  {
    label: "Market Organic Scrap",
    url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80"
  }
];

const AFTER_SAMPLES = [
  {
    label: "Pristine Swept Sidewalk",
    url: "https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?auto=format&fit=crop&w=800&q=80"
  },
  {
    label: "Clean Park Pavement",
    url: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80"
  },
  {
    label: "Cleared Market Alley",
    url: "https://images.unsplash.com/photo-1498084393753-b411b2d26b34?auto=format&fit=crop&w=800&q=80"
  }
];

export default function CleaningProof() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, submitProof, activeTask } = useStaff();

  const task = useMemo(() => {
    return tasks.find((t) => t.id === id) || activeTask || tasks[0];
  }, [tasks, id, activeTask]);

  const [beforeImage, setBeforeImage] = useState(task?.beforeImage || task?.imageUrl || BEFORE_SAMPLES[0].url);
  const [afterImage, setAfterImage] = useState(task?.afterImage || AFTER_SAMPLES[0].url);
  const [cleaningNotes, setCleaningNotes] = useState(task?.cleaningNotes || "Site completely swept, loaded into compactor truck, and sanitized.");
  const [isSaved, setIsSaved] = useState(false);
  const [validationError, setValidationError] = useState("");

  if (!task) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <p>No task selected for cleaning proof.</p>
        <Link to="/tasks" className="btn btn-primary" style={{ marginTop: "12px" }}>
          Go to My Tasks
        </Link>
      </div>
    );
  }

  const handleSaveAndProceed = async () => {
    if (!beforeImage) {
      setValidationError("⚠️ Please capture or select a BEFORE CLEANING photo.");
      return;
    }
    if (!afterImage) {
      setValidationError("⚠️ Please capture or select an AFTER CLEANING photo.");
      return;
    }

    setValidationError("");
    await submitProof(task.id, beforeImage, afterImage, cleaningNotes);
    setIsSaved(true);
    setTimeout(() => {
      navigate(`/tasks/${task.id}/collect`);
    }, 400);
  };

  const quickPills = [
    "Compactor hydraulic hopper loaded",
    "Pavement swept and power-washed",
    "Dual 240L bins sanitized",
    "Storm drain culvert unblocked",
    "Disinfectant sprayed"
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Header Banner */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            onClick={() => navigate(-1)}
            className="btn btn-secondary"
            style={{ fontSize: "12px", padding: "6px 10px" }}
          >
            <ArrowLeft size={14} />
          </button>
          <div>
            <h1 style={{ fontSize: "20px", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
              Upload Cleaning Proof
            </h1>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              Step 1 of 2: Photographic verification for {task.id}
            </p>
          </div>
        </div>

        <span
          style={{
            fontSize: "11px",
            fontWeight: "700",
            backgroundColor: "var(--primary-light)",
            color: "var(--primary)",
            padding: "4px 10px",
            borderRadius: "12px",
            border: "1px solid var(--primary-border)"
          }}
        >
          📍 {task.areaName}
        </span>
      </div>

      {validationError && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "10px",
            backgroundColor: "#fee2e2",
            border: "1px solid #ef4444",
            color: "#991b1b",
            fontSize: "13px",
            fontWeight: "700"
          }}
        >
          {validationError}
        </div>
      )}

      {/* Side-by-Side / Two Columns Before & After Uploads */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
        {/* BEFORE PHOTO */}
        <div className="card" style={{ padding: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span
              style={{
                backgroundColor: "#dc2626",
                color: "#ffffff",
                fontSize: "10px",
                fontWeight: "800",
                padding: "3px 8px",
                borderRadius: "6px"
              }}
            >
              BEFORE CLEANING
            </span>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              Initial garbage condition
            </span>
          </div>

          <CameraUpload
            label="Capture Before Photo"
            currentImage={beforeImage}
            onImageSelected={setBeforeImage}
            sampleOptions={BEFORE_SAMPLES}
          />
        </div>

        {/* AFTER PHOTO */}
        <div className="card" style={{ padding: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span
              style={{
                backgroundColor: "#16a34a",
                color: "#ffffff",
                fontSize: "10px",
                fontWeight: "800",
                padding: "3px 8px",
                borderRadius: "6px"
              }}
            >
              AFTER CLEANING
            </span>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              Pristine restored condition
            </span>
          </div>

          <CameraUpload
            label="Capture After Photo"
            currentImage={afterImage}
            onImageSelected={setAfterImage}
            sampleOptions={AFTER_SAMPLES}
          />
        </div>
      </div>

      {/* Before & After Visual Comparison Box */}
      {beforeImage && afterImage && (
        <div className="card" style={{ padding: "18px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-main)", marginBottom: "12px" }}>
            Audit Comparison Preview
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div style={{ position: "relative", borderRadius: "10px", overflow: "hidden" }}>
              <img
                src={beforeImage}
                alt="Before"
                style={{ width: "100%", height: "140px", objectFit: "cover" }}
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
                src={afterImage}
                alt="After"
                style={{ width: "100%", height: "140px", objectFit: "cover" }}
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
                AFTER (RESTORED)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Field Cleaning Notes & Quick Tags */}
      <div className="card" style={{ padding: "18px" }}>
        <label style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", display: "block", marginBottom: "8px" }}>
          Field Cleaning Notes & Sanitization Log
        </label>

        {/* Quick Click Tags */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
          {quickPills.map((pill, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (!cleaningNotes.includes(pill)) {
                  setCleaningNotes((prev) => (prev ? `${prev}. ${pill}` : pill));
                }
              }}
              style={{
                fontSize: "11px",
                padding: "4px 8px",
                borderRadius: "14px",
                backgroundColor: "#f4f7f5",
                border: "1px solid var(--border-strong)",
                color: "var(--text-secondary)"
              }}
            >
              + {pill}
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={cleaningNotes}
          onChange={(e) => setCleaningNotes(e.target.value)}
          placeholder="Describe work performed, equipment used, area sanitized..."
          className="form-control"
          style={{ resize: "vertical" }}
        />
      </div>

      {/* Save & Continue to Waste Weighing */}
      <div
        className="card"
        style={{
          padding: "16px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px"
        }}
      >
        <Link to={`/tasks/${task.id}`} className="btn btn-secondary">
          Cancel
        </Link>

        <button
          onClick={handleSaveAndProceed}
          className="btn btn-primary"
          style={{ padding: "12px 24px", fontSize: "14px" }}
        >
          <Scale size={18} />
          <span>Save Proof & Enter Waste Weight →</span>
        </button>
      </div>
    </div>
  );
}
