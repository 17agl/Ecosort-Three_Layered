import { useState } from "react";
import { reportGarbageHotspot } from "../services/api";

function ReportGarbageForm({ userLocation }) {
  const [areaName, setAreaName]       = useState("");
  const [wasteType, setWasteType]     = useState("Plastic & Mixed Packaging");
  const [description, setDescription] = useState("");
  const [successData, setSuccessData] = useState(null);
  const [errorMsg, setErrorMsg]       = useState("");
  const [submitting, setSubmitting]   = useState(false);

  const defaultLat = userLocation?.lat || 28.6672;
  const defaultLng = userLocation?.lng || 77.4385;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!areaName.trim()) return;

    try {
      setSubmitting(true);
      setErrorMsg("");
      setSuccessData(null);

      const res = await reportGarbageHotspot({
        area_name: areaName.trim(),
        lat: defaultLat,
        lng: defaultLng,
        waste_type: wasteType,
        description: description.trim() || "Garbage accumulation reported by citizen via EcoSort AI.",
      });

      if (res && (res.status === "success" || res.complaint_id)) {
        setSuccessData({
          complaintId: res.complaint_id || res.hotspot?.complaint_id || "CMP-QUEUED",
          area: areaName.trim(),
          waste: wasteType,
          message: res.message || `Garbage accumulation at ${areaName.trim()} reported successfully!`
        });
        setAreaName("");
        setDescription("");
      } else {
        throw new Error(res?.message || "Received unexpected response from server.");
      }
    } catch (err) {
      console.error("Report error:", err);
      setErrorMsg(err.message || "Failed to submit report. Please verify server connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #ffffff, #f4fbf5)",
        border: "1px solid #c8e6c9",
        borderRadius: "20px",
        padding: "24px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
        marginTop: "25px"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
        <div>
          <span className="small-label" style={{ color: "#d32f2f" }}>CITIZEN ACTION &amp; CLEANUP REPORT</span>
          <h3 style={{ margin: "4px 0 0 0", fontSize: "20px", color: "#1b5e20", display: "flex", alignItems: "center", gap: "8px" }}>
            <span>📢 Report Garbage Accumulation &amp; Hotspots</span>
          </h3>
          <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#546e7a" }}>
            Spot overflowing bins or illegal dumping in your neighborhood? Submit a citizen report to alert municipal environmental teams.
          </p>
        </div>

        <div style={{ background: "#ffebee", border: "1px solid #ffcdd2", padding: "6px 12px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold", color: "#c62828" }}>
          📍 Location: {userLocation?.city || userLocation?.displayName || "Ghaziabad GIS Region"}
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "6px", color: "#173f2c" }}>
            Area / Landmark Name *
          </label>
          <input
            type="text"
            placeholder="e.g., Sector 7 Market, Indirapuram, or Raj Nagar"
            value={areaName}
            onChange={(e) => setAreaName(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "12px",
              border: "1px solid #cfe0d2",
              fontSize: "13px",
              background: "#ffffff"
            }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "6px", color: "#173f2c" }}>
            Primary Waste Category *
          </label>
          <select
            value={wasteType}
            onChange={(e) => setWasteType(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "12px",
              border: "1px solid #cfe0d2",
              fontSize: "13px",
              background: "#ffffff"
            }}
          >
            <option value="Plastic & Mixed Packaging">🥤 Plastic &amp; Mixed Packaging</option>
            <option value="Overflowing Public Dustbin">🗑️ Overflowing Public Dustbin</option>
            <option value="Organic & Food Waste">🍎 Organic &amp; Rotten Food</option>
            <option value="E-Waste & Hazardous Scrap">⚡ E-Waste &amp; Batteries</option>
            <option value="Glass & Metal Litter">🍾 Glass &amp; Metal Scrap</option>
            <option value="Construction & Demolition Debris">🧱 Construction &amp; Demolition Debris</option>
          </select>
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: "700", marginBottom: "6px", color: "#173f2c" }}>
            Details / Observation Notes
          </label>
          <textarea
            rows={2}
            placeholder="Describe the severity, estimated volume, or hazardous condition of the garbage dump..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "12px",
              border: "1px solid #cfe0d2",
              fontSize: "13px",
              resize: "vertical",
              background: "#ffffff"
            }}
          />
        </div>

        {/* Real Success Feedback */}
        {successData && (
          <div
            style={{
              gridColumn: "1 / -1",
              padding: "16px 20px",
              borderRadius: "14px",
              background: "#e8f5e9",
              border: "1.5px solid #66bb6a",
              color: "#1b5e20",
              boxShadow: "0 2px 10px rgba(27,94,32,0.06)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
              <div style={{ fontSize: "15px", fontWeight: "800", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>✅</span>
                <span>Report Successfully Filed &amp; Transmitted!</span>
              </div>
              <div
                style={{
                  background: "#1b5e20",
                  color: "#ffffff",
                  fontSize: "12px",
                  fontWeight: "700",
                  padding: "4px 12px",
                  borderRadius: "20px"
                }}
              >
                Ticket: {successData.complaintId}
              </div>
            </div>
            <p style={{ margin: "8px 0 4px", fontSize: "13px", color: "#2e7d32" }}>
              {successData.message} It is now listed in the <strong>Municipal Admin Command Portal</strong> for verification and squad assignment.
            </p>
            <div style={{ fontSize: "12px", color: "#43a047", fontWeight: "600" }}>
              📍 Locality: {successData.area} • Category: {successData.waste} • Status: Queued for Verification
            </div>
          </div>
        )}

        {/* Real Error Feedback */}
        {errorMsg && (
          <div
            style={{
              gridColumn: "1 / -1",
              padding: "14px 18px",
              borderRadius: "14px",
              background: "#fee2e2",
              border: "1.5px solid #ef4444",
              color: "#991b1b",
              fontSize: "13px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}
          >
            <span>⚠️</span>
            <span>Submission Error: {errorMsg}</span>
          </div>
        )}

        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            disabled={submitting || !areaName.trim()}
            style={{
              padding: "12px 24px",
              borderRadius: "14px",
              background: submitting ? "#9e9e9e" : "linear-gradient(135deg, #d32f2f, #b71c1c)",
              color: "#ffffff",
              fontWeight: "bold",
              fontSize: "13px",
              border: "none",
              cursor: submitting ? "not-allowed" : "pointer",
              boxShadow: "0 4px 14px rgba(211,47,47,0.25)",
              transition: "all 0.2s ease"
            }}
          >
            {submitting ? "Submitting Report to Municipal..." : "📢 Submit Citizen Garbage Report"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReportGarbageForm;
