// EcoSort AI — Staff Portal API Service
// Connects to shared backend at port 8000

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// Stored staff session
export const getStoredStaff = () => {
  try {
    if (typeof window !== "undefined" && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("auth_token");
      const role = params.get("role");
      if (token && (role === "staff" || !role)) {
        const empId = params.get("emp_id") || params.get("staff_id") || "GNN-SWM-0001";
        const staffData = {
          employee_id: empId,
          full_name: params.get("name") || "Sanitation Worker",
          role: "staff",
          token: token,
        };
        localStorage.setItem("ecosort_staff_user", JSON.stringify(staffData));
        return staffData;
      }
    }
    const raw = localStorage.getItem("ecosort_staff_user");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

export const saveStaffSession = (staffData) => {
  try {
    localStorage.setItem("ecosort_staff_user", JSON.stringify(staffData));
  } catch {}
};

export const clearStaffSession = () => {
  localStorage.removeItem("ecosort_staff_user");
};

// 1. Staff Login (uses unified auth endpoint for cross-portal redirect support)
export async function apiStaffLogin(employeeId, password) {
  try {
    // Try unified login first (supports cross-portal redirect)
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login_id: employeeId, password })
    });
    const data = await res.json();
    // Normalize: backend returns different fields depending on role
    if (data.status === "success" && data.role === "staff") {
      // Merge staff profile into response
      return {
        ...data,
        staff: data.staff || data.profile || {
          employee_id: employeeId,
          full_name: data.user?.name || "Staff Member",
          assigned_locality: data.profile?.assigned_locality || null,
          last_location: data.profile?.last_location || null,
        }
      };
    }
    return data;
  } catch (err) {
    return { status: "error", message: "Cannot connect to server." };
  }
}

// 2. Fetch Staff Profile
export async function apiFetchStaffProfile(employeeId) {
  try {
    const res = await fetch(`${API_BASE_URL}/staff/${employeeId}`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 3. Fetch Dashboard Stats
export async function apiFetchStaffDashboard(employeeId) {
  try {
    const res = await fetch(`${API_BASE_URL}/staff/${employeeId}/dashboard`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 4. Fetch Tasks for Staff Member
export async function apiFetchStaffTasks(employeeId, status, priority) {
  try {
    const params = new URLSearchParams();
    if (status && status !== "ALL") params.append("status", status.toLowerCase());
    const url = `${API_BASE_URL}/staff/${employeeId}/tasks${params.toString() ? "?" + params.toString() : ""}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data?.tasks || []);
  } catch { return []; }
}

// Fetch Staff Personal Activity Logs from Shared Audit Table
export async function apiFetchStaffActivity(employeeId, limit = 50) {
  try {
    const res = await fetch(`${API_BASE_URL}/staff/${employeeId}/activity?limit=${limit}`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data?.logs || []);
  } catch { return []; }
}

// 5. Start Task
export async function apiStartTask(taskId, notes = "Began cleanup") {
  try {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return { status: "success", simulated: true }; }
}

// 6. Submit Proof (after cleaning)
export async function apiSubmitProof(taskId, proofData) {
  try {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/proof`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        before_image_url: proofData.beforeImageUrl || "",
        after_image_url: proofData.afterImageUrl || "",
        cleaning_notes: proofData.cleaningNotes || "",
        collected_weight_kg: proofData.collectedWeightKg || 0,
        disposal_facility: proofData.disposalFacility || "",
      })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return { status: "success", simulated: true }; }
}

// 7. Submit Waste Collection
export async function apiSubmitWasteCollection(taskId, collectionData) {
  try {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/collect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        before_image_url: collectionData.beforeImageUrl || "",
        after_image_url: collectionData.afterImageUrl || "",
        cleaning_notes: collectionData.cleaningNotes || collectionData.notes || "",
        collected_weight_kg: collectionData.collectedWeightKg || collectionData.weight || 0,
        disposal_facility: collectionData.disposalFacility || collectionData.facility || "",
      })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return { status: "success", simulated: true }; }
}

// 8. Punch Attendance
export async function apiPunchAttendance(employeeId, punchData) {
  try {
    const params = new URLSearchParams({
      punch_type: punchData.punch_type || "in",
      location: punchData.location || ""
    });
    const res = await fetch(`${API_BASE_URL}/staff/${employeeId}/attendance/punch?${params}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return { status: "success", simulated: true }; }
}

// 9. Fetch Notifications
export async function apiFetchNotifications(employeeId) {
  try {
    const res = await fetch(`${API_BASE_URL}/staff/${employeeId}/notifications`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

// 10. Fetch Staff List (for admin/supervisor views)
export async function apiFetchStaffList() {
  try {
    const res = await fetch(`${API_BASE_URL}/staff`, {
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.staff)) return data.staff;
    return [];
  } catch { return []; }
}
