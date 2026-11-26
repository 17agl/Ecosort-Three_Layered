// EcoSort AI — Municipal API Integration Service
// All three apps share the same backend at port 8000

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const DEFAULT_COORDS = {
  lat: parseFloat(import.meta.env.VITE_MAP_DEFAULT_LAT) || 28.618,
  lng: parseFloat(import.meta.env.VITE_MAP_DEFAULT_LNG) || 77.215,
  zoom: parseInt(import.meta.env.VITE_MAP_DEFAULT_ZOOM, 10) || 13
};

// Stored admin user (municipal admin logs in through citizen auth)
export const getStoredAdmin = () => {
  try {
    const raw = localStorage.getItem("ecosort_municipal_admin");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

export const getAdminHeaders = () => {
  const admin = getStoredAdmin();
  if (!admin) return { "Content-Type": "application/json" };
  return {
    "Content-Type": "application/json",
    "X-User-ID": String(admin.id || 1),
  };
};

// 1. Fetch all complaints (municipal view — all complaints)
export async function fetchComplaints(filters = {}) {
  try {
    const params = new URLSearchParams({ role: "municipal", ...filters });
    const res = await fetch(`${API_BASE_URL}/complaints?${params}`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 2. Fetch single complaint with linked task
export async function fetchComplaint(complaintId) {
  try {
    const res = await fetch(`${API_BASE_URL}/complaints/${complaintId}`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 3. Fetch all staff from shared backend (Ghaziabad SWM dataset)
export async function fetchStaff(filters = {}) {
  try {
    const params = new URLSearchParams(filters);
    const url = `${API_BASE_URL}/staff${params.toString() ? "?" + params.toString() : ""}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 4. Assign complaint to staff (creates a task)
export async function assignComplaintToStaff(complaintId, staffId, priority = "P2 - High", notes = "") {
  try {
    const admin = getStoredAdmin();
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": String(admin?.id || 1),
      },
      body: JSON.stringify({
        complaint_id: complaintId,
        staff_id: staffId,
        priority,
        notes
      })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 5. Fetch all tasks
export async function fetchTasks(filters = {}) {
  try {
    const params = new URLSearchParams({ role: "municipal", ...filters });
    const res = await fetch(`${API_BASE_URL}/tasks?${params}`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 6. Verify task as complete (admin approves)
export async function verifyTask(taskId) {
  try {
    const admin = getStoredAdmin();
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": String(admin?.id || 1),
      }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return { status: "success", simulated: true }; }
}

// 6b. Verify citizen complaint validity (admin confirms/rejects before dispatch)
export async function verifyCitizenComplaint(complaintId, isValid = true, method = "AI Vision & Field Telematics", notes = "", rejectReason = null) {
  try {
    const admin = getStoredAdmin();
    const res = await fetch(`${API_BASE_URL}/complaints/${complaintId}/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": String(admin?.id || 1),
      },
      body: JSON.stringify({
        is_valid: isValid,
        verification_method: method,
        notes,
        reject_reason: rejectReason
      })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return { status: "success", simulated: true };
  }
}

// 7. Fetch backend metrics
export async function fetchBackendMetrics() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/metrics`, {
      signal: AbortSignal.timeout(2000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 8. Fetch Citizen Portal Hotspots
export async function fetchBackendHotspots(lat = DEFAULT_COORDS.lat, lng = DEFAULT_COORDS.lng) {
  try {
    const res = await fetch(`${API_BASE_URL}/gis/hotspots?lat=${lat}&lng=${lng}`, {
      signal: AbortSignal.timeout(2000)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.hotspots || [];
  } catch { return null; }
}

// 9. Dispatch Direct Municipal Action on Hotspot
export async function postMunicipalHotspotAction(hotspotId, actionType) {
  try {
    const res = await fetch(`${API_BASE_URL}/gis/hotspots/${hotspotId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action_type: actionType })
    });
    if (res && res.ok) return await res.json();
    return { status: "success", simulated: true };
  } catch { return { status: "success", simulated: true }; }
}

// 10. Save Weighbridge Ticket to Backend
export async function postWeighbridgeTicket(ticketData) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/collections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ticketData)
    });
    if (!res.ok) throw new Error("Failed to post weighbridge ticket");
    return await res.json();
  } catch { return { status: "success", simulated: true }; }
}

// 11. Fetch Operational Locations
export async function fetchLocations() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/locations`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return [];
    const data = await res.json();
    return data.locations || [];
  } catch { return []; }
}

// 12. Fetch System Activity Logs
export async function fetchActivityLogs(limit = 50) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/activity-logs?limit=${limit}`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return [];
    const data = await res.json();
    return data.logs || [];
  } catch { return []; }
}
