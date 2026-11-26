import { useState } from "react";
import { Link } from "react-router-dom";
import { useMunicipal } from "../context/MunicipalContext";
import LiveGarbageMap from "../components/map/LiveGarbageMap";
import { StatusBadge, PriorityBadge } from "../components/common/Badge";
import { postMunicipalHotspotAction } from "../services/api";
import {
  Map,
  MapPin,
  Layers,
  Truck,
  Trash2,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  Shield,
  Eye,
  Users
} from "../components/common/Icons";

export default function LiveGarbageMapPage() {
  const {
    complaints,
    staff = [],
    wards,
    smartBins,
    vehicles,
    updateComplaintStatus
  } = useMunicipal();

  const [sidebarTab, setSidebarTab] = useState("complaints"); // "complaints" | "staff"
  const [selectedComplaint, setSelectedComplaint] = useState(complaints[0] || null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [actionMessage, setActionMessage] = useState("");

  // Handle Municipal Direct Action on a Hotspot
  const handleTakeHotspotAction = async (complaint, actionType) => {
    setActionMessage("Executing municipal dispatch order...");
    try {
      if (actionType === "dispatch_truck") {
        updateComplaintStatus(
          complaint.id,
          "In-Progress",
          "Municipal Cleanup Compactor Truck Dispatched via Live GIS Map (ETA: 20 mins)."
        );
        setActionMessage(`🚚 Municipal Cleanup Truck dispatched to '${complaint.areaName}'!`);
      } else if (actionType === "install_bin") {
        setActionMessage(`🗑️ New Smart IoT Dustbin approved for installation at '${complaint.areaName}'.`);
      } else if (actionType === "mark_cleaned") {
        updateComplaintStatus(
          complaint.id,
          "Resolved",
          "Area cleared, power-washed, and verified by Ward Sanitation Inspector."
        );
        setActionMessage(`✅ Area '${complaint.areaName}' verified clean!`);
      }
      // Also post to backend if running
      await postMunicipalHotspotAction(101, actionType);
    } catch (err) {
      setActionMessage("Simulated municipal dispatch logged successfully.");
    }

    setTimeout(() => {
      setActionMessage("");
    }, 4500);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <Map size={24} color="#1b5e20" />
            <span>Live Municipal Garbage GIS Map</span>
          </h1>
          <p>
            Real-time GIS command map tracking citizen complaint pins, persistent waste hotspots, staff field activity, and collection fleet telemetry.
          </p>
        </div>

        <div className="page-actions">
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#1b5e20", fontWeight: "700" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#16a34a", boxShadow: "0 0 0 2px #bbf7d0" }} />
            <span>LIVE TELEMATICS FEED</span>
          </div>
        </div>
      </div>

      {actionMessage && (
        <div
          style={{
            padding: "12px 18px",
            background: "#e8f5e9",
            borderRadius: "var(--radius-md)",
            border: "1px solid #c8e6c9",
            color: "#1b5e20",
            fontSize: "13.5px",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}
        >
          <CheckCircle size={18} color="#16a34a" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Main Map + Selected Inspector Sidebar Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 370px", gap: "20px", alignItems: "start" }}>
        {/* Full Interactive Leaflet Map */}
        <div className="card" style={{ padding: "6px", height: "720px" }}>
          <LiveGarbageMap
            height="100%"
            selectedComplaintId={sidebarTab === "complaints" ? selectedComplaint?.id : null}
            onSelectComplaint={(c) => {
              setSelectedComplaint(c);
              setSidebarTab("complaints");
            }}
            selectedStaffId={selectedStaff?.id}
            onSelectStaff={(s) => {
              setSelectedStaff(s);
              setSidebarTab("staff");
            }}
          />
        </div>

        {/* Right Inspector & Staff Activity Monitor Drawer */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Mode Switch Tabs */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", background: "#f1f5f2", padding: "4px", borderRadius: "10px" }}>
            <button
              onClick={() => setSidebarTab("complaints")}
              style={{
                padding: "8px 10px",
                borderRadius: "8px",
                border: "none",
                fontSize: "12px",
                fontWeight: "700",
                cursor: "pointer",
                backgroundColor: sidebarTab === "complaints" ? "#ffffff" : "transparent",
                color: sidebarTab === "complaints" ? "#1b5e20" : "#5a7567",
                boxShadow: sidebarTab === "complaints" ? "0 1px 4px rgba(0,0,0,0.08)" : "none"
              }}
            >
              🚨 Hotspots ({complaints.length})
            </button>
            <button
              onClick={() => {
                setSidebarTab("staff");
                if (!selectedStaff && staff.length > 0) setSelectedStaff(staff[0]);
              }}
              style={{
                padding: "8px 10px",
                borderRadius: "8px",
                border: "none",
                fontSize: "12px",
                fontWeight: "700",
                cursor: "pointer",
                backgroundColor: sidebarTab === "staff" ? "#ffffff" : "transparent",
                color: sidebarTab === "staff" ? "#1b5e20" : "#5a7567",
                boxShadow: sidebarTab === "staff" ? "0 1px 4px rgba(0,0,0,0.08)" : "none"
              }}
            >
              👷 Staff Fleet ({staff.length})
            </button>
          </div>

          {/* TAB 1: HOTSPOTS */}
          {sidebarTab === "complaints" && (
            selectedComplaint ? (
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div className="card-header">
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: "800", color: "#1b5e20" }}>
                      SELECTED HOTSPOT PIN
                    </span>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#132a1e" }}>
                      {selectedComplaint.areaName}
                    </div>
                  </div>
                  <StatusBadge status={selectedComplaint.status} />
                </div>

                <div style={{ fontSize: "12.5px", color: "#4a6356" }}>
                  <strong>Jurisdiction:</strong> {selectedComplaint.ward}
                </div>

                <div style={{ fontSize: "12.5px", color: "#4a6356" }}>
                  <strong>AI Category:</strong> {selectedComplaint.aiCategory} ({selectedComplaint.aiConfidence}%)
                </div>

                <div style={{ fontSize: "12.5px", color: "#4a6356" }}>
                  <strong>Community Sightings:</strong>{" "}
                  <span style={{ color: "#dc2626", fontWeight: "700" }}>
                    {selectedComplaint.reportsCount} citizen reports
                  </span>
                </div>

                <p style={{ fontSize: "12px", color: "#374f42", fontStyle: "italic", background: "#f8faf8", padding: "10px", borderRadius: "8px" }}>
                  "{selectedComplaint.citizenNotes || selectedComplaint.aiReasoning}"
                </p>

                {/* Direct Municipal Action Triggers */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: "800", color: "#132a1e", textTransform: "uppercase" }}>
                    Rapid Municipal Action
                  </span>

                  <button
                    onClick={() => handleTakeHotspotAction(selectedComplaint, "dispatch_truck")}
                    className="btn btn-primary btn-sm"
                    style={{ width: "100%", justifyContent: "flex-start", gap: "8px" }}
                  >
                    <Truck size={14} />
                    <span>Dispatch Compactor Truck</span>
                  </button>

                  <button
                    onClick={() => handleTakeHotspotAction(selectedComplaint, "install_bin")}
                    className="btn btn-secondary btn-sm"
                    style={{ width: "100%", justifyContent: "flex-start", gap: "8px" }}
                  >
                    <Trash2 size={14} />
                    <span>Approve Smart Bin Station</span>
                  </button>

                  <button
                    onClick={() => handleTakeHotspotAction(selectedComplaint, "mark_cleaned")}
                    className="btn btn-secondary btn-sm"
                    style={{ width: "100%", justifyContent: "flex-start", gap: "8px", color: "#16a34a", borderColor: "#bbf7d0" }}
                  >
                    <CheckCircle size={14} />
                    <span>Mark Cleaned &amp; Verified</span>
                  </button>

                  <Link
                    to={`/complaints/${selectedComplaint.id}`}
                    className="btn btn-secondary btn-sm"
                    style={{ width: "100%", marginTop: "4px" }}
                  >
                    <span>Open Full Ticket Details</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="card" style={{ textAlign: "center", padding: "30px 20px", color: "#7b9487" }}>
                <MapPin size={24} style={{ margin: "0 auto 8px" }} />
                <div>Click any pin or circle on the map to inspect location details and issue field orders.</div>
              </div>
            )
          )}

          {/* TAB 2: LIVE STAFF MONITORING */}
          {sidebarTab === "staff" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {selectedStaff ? (
                <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#166534", textTransform: "uppercase" }}>
                        LIVE STAFF TELEMETRY
                      </span>
                      <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#132a1e", margin: "2px 0 0" }}>
                        {selectedStaff.name}
                      </h3>
                      <div style={{ fontSize: "12px", color: "#5a7567" }}>
                        ID: {selectedStaff.id || selectedStaff.employee_id} • {selectedStaff.role}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: "12px",
                        fontSize: "11px",
                        fontWeight: "700",
                        backgroundColor: selectedStaff.status === "Active" || selectedStaff.status === "On Duty" ? "#dcfce7" : "#f1f5f9",
                        color: selectedStaff.status === "Active" || selectedStaff.status === "On Duty" ? "#166534" : "#475569"
                      }}
                    >
                      ● {selectedStaff.status || "On Duty"}
                    </span>
                  </div>

                  {/* Staff Live Status Banner */}
                  <div style={{ padding: "10px 12px", backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px" }}>
                    <div style={{ fontSize: "11px", color: "#166534", fontWeight: "700" }}>Current Working Status:</div>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "#14532d", marginTop: "2px" }}>
                      {selectedStaff.liveStatus || "Patrolling & Sweeping Assigned Locality"}
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "12px" }}>
                    <div style={{ background: "#f8faf8", padding: "8px 10px", borderRadius: "8px" }}>
                      <div style={{ color: "#7b9487", fontSize: "11px" }}>Assigned Locality:</div>
                      <div style={{ fontWeight: "700", color: "#132a1e" }}>{selectedStaff.assignedLocality || selectedStaff.ward || "Central Zone"}</div>
                    </div>
                    <div style={{ background: "#f8faf8", padding: "8px 10px", borderRadius: "8px" }}>
                      <div style={{ color: "#7b9487", fontSize: "11px" }}>Vehicle:</div>
                      <div style={{ fontWeight: "700", color: "#132a1e" }}>{selectedStaff.vehicleAssigned || "Hopper #04"}</div>
                    </div>
                    <div style={{ background: "#f8faf8", padding: "8px 10px", borderRadius: "8px" }}>
                      <div style={{ color: "#7b9487", fontSize: "11px" }}>Shift:</div>
                      <div style={{ fontWeight: "700", color: "#132a1e" }}>{selectedStaff.shift || "Morning (06:00-14:00)"}</div>
                    </div>
                    <div style={{ background: "#f8faf8", padding: "8px 10px", borderRadius: "8px" }}>
                      <div style={{ color: "#7b9487", fontSize: "11px" }}>Active Tasks:</div>
                      <div style={{ fontWeight: "700", color: "#16a34a" }}>{selectedStaff.activeTasks || 1} Assigned</div>
                    </div>
                  </div>

                  <div style={{ fontSize: "11.5px", color: "#5a7567" }}>
                    📍 Coordinates: <strong>{selectedStaff.lat?.toFixed(4)}, {selectedStaff.lng?.toFixed(4)}</strong>
                  </div>

                  <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                    <Link
                      to="/tasks"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1, justifyContent: "center", textDecoration: "none" }}
                    >
                      Assign Task
                    </Link>
                    <a
                      href={`tel:${selectedStaff.phone || "+919811055000"}`}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: "6px 12px", textDecoration: "none" }}
                    >
                      📞 Call
                    </a>
                  </div>
                </div>
              ) : null}

              {/* Staff Roster Quick List */}
              <div className="card" style={{ padding: "14px" }}>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#132a1e", marginBottom: "8px" }}>
                  Field Staff Active on Map ({staff.length})
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "240px", overflowY: "auto" }}>
                  {staff.map((s) => (
                    <button
                      key={s.id || s.employee_id}
                      onClick={() => setSelectedStaff(s)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 10px",
                        borderRadius: "8px",
                        border: selectedStaff?.id === s.id ? "1.5px solid #16a34a" : "1px solid #e2ebe5",
                        backgroundColor: selectedStaff?.id === s.id ? "#f0fdf4" : "#ffffff",
                        cursor: "pointer",
                        textAlign: "left"
                      }}
                    >
                      <div>
                        <div style={{ fontSize: "12.5px", fontWeight: "700", color: "#132a1e" }}>
                          👷 {s.name}
                        </div>
                        <div style={{ fontSize: "11px", color: "#5a7567" }}>
                          {s.assignedLocality || s.ward || "Ghaziabad"} • {s.id}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: "700",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          backgroundColor: s.status === "Active" || s.status === "On Duty" ? "#dcfce7" : "#f1f5f9",
                          color: s.status === "Active" || s.status === "On Duty" ? "#166534" : "#475569"
                        }}
                      >
                        {s.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quick Hotspot Watchlist (Always visible on complaints tab) */}
          {sidebarTab === "complaints" && (
            <div className="card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div className="card-title" style={{ fontSize: "14px" }}>
                <AlertTriangle size={16} color="#dc2626" />
                <span>Priority Hotspot Clusters</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {complaints.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedComplaint(c)}
                    style={{
                      padding: "10px",
                      borderRadius: "8px",
                      backgroundColor: selectedComplaint?.id === c.id ? "#e8f5e9" : "#f9fcf9",
                      border: selectedComplaint?.id === c.id ? "1px solid #a5d6a7" : "1px solid var(--border-subtle)",
                      cursor: "pointer",
                      transition: "background 0.15s ease"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "12.5px", fontWeight: "700", color: "#132a1e" }}>
                        {c.areaName}
                      </span>
                      <span style={{ fontSize: "11px", fontWeight: "800", color: "#dc2626" }}>
                        {c.reportsCount} logs
                      </span>
                    </div>
                    <div style={{ fontSize: "11px", color: "#5a7567", marginTop: "2px" }}>
                      {c.ward} • {c.priority}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
