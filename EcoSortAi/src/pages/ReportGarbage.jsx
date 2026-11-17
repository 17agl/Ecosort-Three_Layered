import { useState } from "react";
import { submitComplaint } from "../services/api";
import { getStoredUser } from "../services/api";

const WASTE_TYPES = [
  "Plastic & Mixed Packaging",
  "Organic & Food Waste",
  "Cardboard & Paper",
  "E-Waste Scrap",
  "Metal & Tin Cans",
  "Construction Debris",
  "Hazardous & Bio-Waste",
  "General Mixed Unsegregated",
];

const SEVERITY_OPTIONS = ["Low", "Medium", "High", "Critical"];

const GHAZIABAD_LOCALITIES = [
  "Navyug Market",
  "Raj Nagar",
  "Indirapuram",
  "Vasundhara",
  "Vaishali",
  "Crossings Republik",
  "Kavi Nagar",
  "Siddharth Vihar",
  "Vijay Nagar",
  "Mohan Nagar",
  "Sahibabad",
  "Govindpuram",
  "Shastri Nagar",
  "Rajendra Nagar",
  "Kaushambi"
];

export default function ReportGarbage() {
  const [form, setForm] = useState({
    areaName: "Raj Nagar",
    ward: "Raj Nagar",
    address: "",
    wasteType: "Plastic & Mixed Packaging",
    description: "",
    severity: "Medium",
    lat: 28.6853,
    lng: 77.4478,
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState("");

  const user = getStoredUser();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "areaName" && (!prev.ward || prev.ward === prev.areaName)) {
        updated.ward = value;
      }
      return updated;
    });
  };

  const handleGetLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setForm((prev) => ({
            ...prev,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            areaName: prev.areaName || "Detected GPS Location",
            ward: prev.ward || "Detected GPS Location"
          }));
        },
        () => setError("Could not detect location. Please select manually.")
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please login first.");
      return;
    }
    if (!form.areaName || !form.address) {
      setError("Area name and address are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await submitComplaint(form);
      setSubmitted(result);
      setForm({
        areaName: "", ward: "", address: "",
        wasteType: "Plastic & Mixed Packaging",
        description: "", severity: "Medium",
        lat: 28.6139, lng: 77.209,
      });
    } catch (err) {
      setError(err.message || "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "24px 16px" }}>
      <h2 style={{ color: "#1b5e20", marginBottom: 8 }}>🗑️ Report Garbage</h2>
      <p style={{ color: "#555", marginBottom: 24, fontSize: 14 }}>
        Submit a garbage complaint. Municipal staff will be assigned to clean the area.
      </p>

      {!user && (
        <div style={{ background: "#fff3e0", border: "1px solid #ffb300", borderRadius: 8, padding: 12, marginBottom: 16 }}>
          ⚠️ Please <a href="/login">login</a> to submit a complaint.
        </div>
      )}

      {submitted && (
        <div style={{ background: "#e8f5e9", border: "1px solid #4caf50", borderRadius: 8, padding: 16, marginBottom: 16 }}>
          <strong>✅ Complaint Submitted!</strong>
          <br />
          Complaint ID: <strong>{submitted.complaint_id}</strong>
          <br />
          <span style={{ fontSize: 13, color: "#555" }}>
            Municipal admin will review and assign a staff member shortly.
          </span>
        </div>
      )}

      {error && (
        <div style={{ background: "#ffebee", border: "1px solid #f44336", borderRadius: 8, padding: 12, marginBottom: 16, color: "#c62828" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={{ fontWeight: 600, fontSize: 14 }}>Locality / Area Name *</label>
          <input
            name="areaName"
            list="ghaziabad-locations"
            value={form.areaName}
            onChange={handleChange}
            placeholder="Select or enter area (e.g. Raj Nagar, Navyug Market)"
            required
            style={{ width: "100%", marginTop: 4, padding: "8px 12px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
          />
          <datalist id="ghaziabad-locations">
            {GHAZIABAD_LOCALITIES.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        </div>

        <div>
          <label style={{ fontWeight: 600, fontSize: 14 }}>Ward / Zone Jurisdiction</label>
          <input
            name="ward"
            value={form.ward}
            onChange={handleChange}
            placeholder="e.g. Raj Nagar or Central Zone"
            style={{ width: "100%", marginTop: 4, padding: "8px 12px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
          />
        </div>

        <div>
          <label style={{ fontWeight: 600, fontSize: 14 }}>Full Address *</label>
          <input
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Street, landmark..."
            required
            style={{ width: "100%", marginTop: 4, padding: "8px 12px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
          />
        </div>

        <div>
          <label style={{ fontWeight: 600, fontSize: 14 }}>Waste Type</label>
          <select
            name="wasteType"
            value={form.wasteType}
            onChange={handleChange}
            style={{ width: "100%", marginTop: 4, padding: "8px 12px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
          >
            {WASTE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontWeight: 600, fontSize: 14 }}>Severity</label>
          <select
            name="severity"
            value={form.severity}
            onChange={handleChange}
            style={{ width: "100%", marginTop: 4, padding: "8px 12px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
          >
            {SEVERITY_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontWeight: 600, fontSize: 14 }}>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the garbage situation..."
            rows={3}
            style={{ width: "100%", marginTop: 4, padding: "8px 12px", borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
          />
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontWeight: 600, fontSize: 14 }}>📍 Location</label>
            <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
              Lat: {form.lat.toFixed(4)}, Lng: {form.lng.toFixed(4)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleGetLocation}
            style={{
              padding: "8px 14px",
              background: "#e8f5e9",
              border: "1px solid #4caf50",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 13,
              color: "#1b5e20",
            }}
          >
            📡 Use My Location
          </button>
        </div>

        <button
          type="submit"
          disabled={loading || !user}
          style={{
            padding: "12px",
            background: loading ? "#aaa" : "#2e7d32",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            fontSize: 15,
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Submitting..." : "🚨 Submit Complaint"}
        </button>
      </form>
    </div>
  );
}
