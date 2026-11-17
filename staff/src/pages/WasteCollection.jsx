import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import { WASTE_CATEGORIES, DISPOSAL_FACILITIES } from "../data/mockStaffData";
import {
  Scale,
  ArrowLeft,
  CheckCircle,
  Truck,
  FileText,
  Shield,
  Sparkles
} from "../components/common/Icons";

export default function WasteCollection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, collectWaste, currentStaff, activeTask } = useStaff();

  const task = useMemo(() => {
    return tasks.find((t) => t.id === id) || activeTask || tasks[0];
  }, [tasks, id, activeTask]);

  const [selectedCategory, setSelectedCategory] = useState(task?.wasteCategory || "Plastic & Mixed Packaging");
  const [weightKg, setWeightKg] = useState(380);
  const [selectedFacility, setSelectedFacility] = useState(DISPOSAL_FACILITIES[0].name);
  const [truckTare] = useState(4200); // 4,200 kg empty compactor truck weight
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [generatedTicket, setGeneratedTicket] = useState(null);

  if (!task) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <p>No task found.</p>
        <Link to="/tasks" className="btn btn-primary" style={{ marginTop: "12px" }}>
          Go to My Tasks
        </Link>
      </div>
    );
  }

  const grossWeight = truckTare + Number(weightKg || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!weightKg || weightKg <= 0) return;

    const ticket = await collectWaste(task.id, {
      wasteCategory: selectedCategory,
      weightKg: Number(weightKg),
      disposalFacility: selectedFacility,
      vehicleNumber: currentStaff.vehicleAssigned
    });

    setGeneratedTicket(ticket);
    setIsSubmitted(true);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top Navigation */}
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
              Log Waste Collection & Disposal
            </h1>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              Step 2 of 2: Weighbridge slip & facility transfer for {task.id}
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

      {/* Success Celebration Banner */}
      {isSubmitted ? (
        <div
          className="card"
          style={{
            padding: "30px 24px",
            textAlign: "center",
            backgroundColor: "#f0fdf4",
            border: "2px solid #bbf7d0"
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              backgroundColor: "#16a34a",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 6px 18px rgba(22, 163, 74, 0.3)"
            }}
          >
            <CheckCircle size={32} color="#ffffff" />
          </div>

          <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#14532d", marginBottom: "6px" }}>
            Work Order Completed & Verified!
          </h2>
          <p style={{ fontSize: "14px", color: "#166534", maxWidth: "480px", margin: "0 auto 16px" }}>
            Logged <strong>{weightKg} kg</strong> of {selectedCategory} into municipal compactor. Transferred to {selectedFacility}.
          </p>

          <div
            style={{
              display: "inline-block",
              padding: "10px 18px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "1px dashed #16a34a",
              marginBottom: "20px"
            }}
          >
            <p style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
              Official Weighbridge Ticket
            </p>
            <p style={{ fontSize: "18px", fontWeight: "800", color: "#1b5e20", fontFamily: "var(--font-mono)" }}>
              {generatedTicket || "WBG-2026-8841"}
            </p>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
            <Link to="/history" className="btn btn-secondary">
              View Task History
            </Link>
            <Link to="/" className="btn btn-primary">
              Return to My Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* 1. Waste Category Selector */}
          <div className="card" style={{ padding: "18px" }}>
            <label style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", display: "block", marginBottom: "10px" }}>
              Select Collected Waste Category
            </label>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
                gap: "8px"
              }}
            >
              {WASTE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.label;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.label)}
                    style={{
                      padding: "10px 8px",
                      borderRadius: "10px",
                      border: isSelected ? `2px solid ${cat.color}` : "1px solid var(--border-subtle)",
                      backgroundColor: isSelected ? `${cat.color}15` : "#ffffff",
                      textAlign: "center",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "4px",
                      transition: "all 0.15s"
                    }}
                  >
                    <span style={{ fontSize: "22px" }}>{cat.icon}</span>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: isSelected ? "700" : "500",
                        color: isSelected ? cat.color : "var(--text-main)"
                      }}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Weight in KG & Truck Calculator */}
          <div className="card" style={{ padding: "18px" }}>
            <label style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", display: "block", marginBottom: "8px" }}>
              Collected Net Waste Weight (kg)
            </label>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <div style={{ position: "relative", flex: 1 }}>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="form-control"
                  style={{ fontSize: "20px", fontWeight: "800", paddingRight: "50px", fontFamily: "var(--font-mono)" }}
                  required
                />
                <span
                  style={{
                    position: "absolute",
                    right: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    fontWeight: "700",
                    color: "var(--text-muted)"
                  }}
                >
                  KG
                </span>
              </div>

              {/* Quick Weight Increment Buttons */}
              <div style={{ display: "flex", gap: "6px" }}>
                {[+50, +100, +250].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => setWeightKg((prev) => Math.max(1, Number(prev || 0) + inc))}
                    className="btn btn-secondary"
                    style={{ fontSize: "12px", padding: "8px 10px" }}
                  >
                    {inc > 0 ? `+${inc}` : inc}
                  </button>
                ))}
              </div>
            </div>

            {/* Weighbridge Truck Telemetry Breakdown */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "10px",
                padding: "12px",
                backgroundColor: "#f8faf8",
                borderRadius: "10px",
                border: "1px solid var(--border-subtle)",
                textAlign: "center"
              }}
            >
              <div>
                <p style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Vehicle Tare
                </p>
                <p style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-secondary)" }}>
                  {truckTare} kg
                </p>
              </div>

              <div>
                <p style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Net Waste
                </p>
                <p style={{ fontSize: "14px", fontWeight: "800", color: "var(--primary)" }}>
                  {weightKg || 0} kg
                </p>
              </div>

              <div>
                <p style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Gross Weight
                </p>
                <p style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-secondary)" }}>
                  {grossWeight} kg
                </p>
              </div>
            </div>
          </div>

          {/* 3. Destination Facility Selection */}
          <div className="card" style={{ padding: "18px" }}>
            <label style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", display: "block", marginBottom: "8px" }}>
              Disposal / Recovery Destination Facility
            </label>

            <select
              value={selectedFacility}
              onChange={(e) => setSelectedFacility(e.target.value)}
              className="form-control form-select"
              style={{ fontSize: "13px", padding: "10px 14px" }}
            >
              {DISPOSAL_FACILITIES.map((fac) => (
                <option key={fac.id} value={fac.name}>
                  {fac.name} ({fac.ward})
                </option>
              ))}
            </select>
          </div>

          {/* 4. Weighbridge Digital Slip Preview */}
          <div
            className="card"
            style={{
              padding: "16px 20px",
              backgroundColor: "#fffdfa",
              border: "1px dashed #d97706"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#b45309" }}>
                Digital Weighbridge Slip Preview
              </span>
              <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "#92400e" }}>
                TICKET AUTO-GEN
              </span>
            </div>

            <div style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
              <p>• Vehicle: <strong>{currentStaff.vehicleAssigned}</strong></p>
              <p>• Driver / Operator: <strong>{currentStaff.name} ({currentStaff.id})</strong></p>
              <p>• Waste Type: <strong>{selectedCategory}</strong></p>
              <p>• Intake Facility: <strong>{selectedFacility}</strong></p>
            </div>
          </div>

          {/* Submit Button */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
            <Link to={`/tasks/${task.id}/proof`} className="btn btn-secondary">
              Back to Proof
            </Link>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: "14px 28px", fontSize: "15px" }}
            >
              <CheckCircle size={18} />
              <span>Verify & Complete Work Order</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
