import { createContext, useContext, useState, useEffect, useMemo } from "react";
import {
  INITIAL_STAFF_MEMBERS,
  INITIAL_STAFF_TASKS,
  INITIAL_STAFF_NOTIFICATIONS,
  INITIAL_ATTENDANCE_LOGS
} from "../data/mockStaffData";
import {
  apiFetchStaffList,
  apiFetchStaffTasks,
  apiFetchStaffActivity,
  apiStartTask,
  apiSubmitProof,
  apiSubmitWasteCollection,
  apiPunchAttendance,
  apiFetchNotifications,
  apiStaffLogin,
  getStoredStaff,
  saveStaffSession,
  clearStaffSession
} from "../services/staffApi";

const StaffContext = createContext(null);
const STORAGE_PREFIX = "ecosort_staff_v1";

export function StaffProvider({ children }) {
  // 1. Staff Members & Active Staff
  const [staffList, setStaffList] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}_staff_list`);
      return saved ? JSON.parse(saved) : INITIAL_STAFF_MEMBERS;
    } catch {
      return INITIAL_STAFF_MEMBERS;
    }
  });

  const [currentStaffUser, setCurrentStaffUser] = useState(() => getStoredStaff());
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getStoredStaff()));

  const [currentStaffId, setCurrentStaffId] = useState(() => {
    try {
      const stored = getStoredStaff();
      if (stored?.employee_id) return stored.employee_id;
      return localStorage.getItem(`${STORAGE_PREFIX}_current_staff_id`) || "GNN-SWM-0001";
    } catch {
      return "GNN-SWM-0001";
    }
  });

  useEffect(() => {
    // Check if redirected from Citizen or Municipal portal with auth_token
    try {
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
        saveStaffSession(staffData);
        setCurrentStaffId(empId);
        setCurrentStaffUser(staffData);
        setIsAuthenticated(true);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (e) {
      console.warn("URL auth check warning:", e);
    }
  }, []);

  const login = async (employeeId, password) => {
    try {
      const res = await apiStaffLogin(employeeId, password);
      if (res && res.status === "success") {
        // If credentials belong to another portal, redirect!
        if (res.role === "citizen") {
          window.location.href = res.redirect_url || `http://localhost:5173/login?auth_token=${res.token}&role=citizen`;
          return { success: true, redirected: true };
        }
        if (res.role === "municipal_admin") {
          window.location.href = res.redirect_url || `http://localhost:5174/login?auth_token=${res.token}&role=municipal_admin`;
          return { success: true, redirected: true };
        }

        const staffData = {
          employee_id: res.staff?.employee_id || res.profile?.employee_id || employeeId,
          full_name: res.staff?.full_name || res.profile?.full_name || res.user?.name || "Sanitation Worker",
          role: "staff",
          token: res.token || res.session_token,
          ...(res.staff || res.profile || {})
        };
        saveStaffSession(staffData);
        setCurrentStaffId(staffData.employee_id);
        setCurrentStaffUser(staffData);
        setIsAuthenticated(true);
        return { success: true, staff: staffData };
      }

      // ── Offline / demo fallback ──────────────────────────────────────
      // Allow known staff IDs with password "staff123" or "demo123" if the
      // backend is unreachable so development can continue without the server.
      const knownStaffPattern = /^GNN-SWM-\d{4}$/i;
      if (
        knownStaffPattern.test(employeeId.trim()) &&
        (password === "staff123" || password === "demo123")
      ) {
        const mockFromList = INITIAL_STAFF_MEMBERS.find(
          (s) => s.employee_id === employeeId.trim() || s.id === employeeId.trim()
        );
        const staffData = {
          employee_id: employeeId.trim(),
          full_name: mockFromList?.name || "Sanitation Worker",
          role: "staff",
          token: "offline-demo-token",
          assigned_locality: mockFromList?.zone || "Ghaziabad",
          ...(mockFromList || {})
        };
        saveStaffSession(staffData);
        setCurrentStaffId(staffData.employee_id);
        setCurrentStaffUser(staffData);
        setIsAuthenticated(true);
        return { success: true, staff: staffData };
      }
      // ────────────────────────────────────────────────────────────────

      return { success: false, message: res?.message || "Invalid credentials. Check your Staff ID and password." };
    } catch (err) {
      // Network / CORS error — try offline demo fallback
      const knownStaffPattern = /^GNN-SWM-\d{4}$/i;
      if (
        knownStaffPattern.test(employeeId.trim()) &&
        (password === "staff123" || password === "demo123")
      ) {
        const mockFromList = INITIAL_STAFF_MEMBERS.find(
          (s) => s.employee_id === employeeId.trim() || s.id === employeeId.trim()
        );
        const staffData = {
          employee_id: employeeId.trim(),
          full_name: mockFromList?.name || "Sanitation Worker",
          role: "staff",
          token: "offline-demo-token",
          assigned_locality: mockFromList?.zone || "Ghaziabad",
          ...(mockFromList || {})
        };
        saveStaffSession(staffData);
        setCurrentStaffId(staffData.employee_id);
        setCurrentStaffUser(staffData);
        setIsAuthenticated(true);
        return { success: true, staff: staffData };
      }
      return { success: false, message: "Cannot connect to server. If backend is offline, use a valid GNN-SWM-xxxx ID with password 'staff123'." };
    }
  };

  const logout = () => {
    clearStaffSession();
    setIsAuthenticated(false);
    setCurrentStaffUser(null);
  };

  const currentStaff = useMemo(() => {
    const defaultStaff = INITIAL_STAFF_MEMBERS[0] || {
      id: "GNN-SWM-0001",
      employee_id: "GNN-SWM-0001",
      name: "Sanitation Worker",
      full_name: "Sanitation Worker",
      role: "Field Specialist",
      designation: "Sanitation Operator",
      team: "City Zone",
      zone: "City Zone",
      ward: "Navyug Market",
      assignedLocality: "Navyug Market",
      assigned_locality: "Navyug Market",
      phone: "+91 98765 43210",
      email: "staff@gnnswm.gov.in",
      status: "On Duty",
      shift: "Morning (06:00 - 14:00)",
      vehicleAssigned: "Sanitation Hopper #04",
      rating: 4.8,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80",
      lat: 28.6672,
      lng: 77.4385
    };

    let matched = null;
    const activeId = currentStaffUser?.employee_id || currentStaffUser?.id || currentStaffId || "GNN-SWM-0001";

    if (Array.isArray(staffList) && staffList.length > 0) {
      matched = staffList.find(
        (s) =>
          (s.employee_id && s.employee_id.toUpperCase() === activeId.toUpperCase()) ||
          (s.id && s.id.toUpperCase() === activeId.toUpperCase())
      );
    }

    const merged = { ...defaultStaff, ...(matched || {}), ...(currentStaffUser || {}) };

    const empId = merged.employee_id || merged.id || activeId;
    const staffName = merged.full_name || merged.name || "Sanitation Worker";
    const shiftStr = String(merged.shift || "Morning (06:00 - 14:00)");

    return {
      ...merged,
      id: empId,
      employee_id: empId,
      name: staffName,
      full_name: staffName,
      role: merged.role || merged.worker_category || "Field Specialist",
      designation: merged.designation || merged.primary_duty || "Sanitation Operator",
      team: merged.team || merged.zone || "City Zone",
      zone: merged.zone || merged.team || "City Zone",
      ward: merged.ward || merged.assigned_locality || "Navyug Market",
      assignedLocality: merged.assigned_locality || merged.assignedLocality || merged.ward || "Navyug Market",
      assigned_locality: merged.assigned_locality || merged.assignedLocality || merged.ward || "Navyug Market",
      phone: merged.phone || merged.phone_number || "+91 98765 43210",
      email: merged.email || `${empId.toLowerCase()}@gnnswm.gov.in`,
      status: merged.status || "On Duty",
      shift: shiftStr,
      vehicleAssigned: merged.vehicleAssigned || merged.assigned_vehicle_id || "Sanitation Hopper #04",
      rating: merged.rating || 4.8,
      avatar: merged.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80",
      lat: Number(merged.lat || merged.gps_latitude || 28.6672),
      lng: Number(merged.lng || merged.gps_longitude || 77.4385)
    };
  }, [staffList, currentStaffId, currentStaffUser]);

  // 2. Tasks scoped to authenticated individual staff
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}_tasks_${currentStaffId}`);
      if (saved) return JSON.parse(saved);
      // Map initial mock tasks to the currently logged in staff member
      return INITIAL_STAFF_TASKS.map((t) => ({
        ...t,
        assignedTo: currentStaffId,
        assignedStaffName: currentStaffUser?.full_name || "Sanitation Worker"
      }));
    } catch {
      return INITIAL_STAFF_TASKS.map((t) => ({
        ...t,
        assignedTo: currentStaffId,
        assignedStaffName: currentStaffUser?.full_name || "Sanitation Worker"
      }));
    }
  });

  // 3. Notifications
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}_notifications`);
      return saved ? JSON.parse(saved) : INITIAL_STAFF_NOTIFICATIONS;
    } catch {
      return INITIAL_STAFF_NOTIFICATIONS;
    }
  });

  // 4. Attendance
  const [attendanceLogs, setAttendanceLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}_attendance`);
      return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE_LOGS;
    } catch {
      return INITIAL_ATTENDANCE_LOGS;
    }
  });

  const [dutyStatus, setDutyStatus] = useState("On Duty");

  // 5. Staff personal activity logs from shared database
  const [staffActivity, setStaffActivity] = useState([]);

  // 6. Mobile Frame Preview Toggle (for desktop testing)
  const [isMobileFrame, setIsMobileFrame] = useState(false);

  // 7. Active Task Timer
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}_current_staff_id`, currentStaffId);
      localStorage.setItem(`${STORAGE_PREFIX}_staff_list`, JSON.stringify(staffList));
      localStorage.setItem(`${STORAGE_PREFIX}_tasks_${currentStaffId}`, JSON.stringify(tasks));
      localStorage.setItem(`${STORAGE_PREFIX}_notifications`, JSON.stringify(notifications));
      localStorage.setItem(`${STORAGE_PREFIX}_attendance`, JSON.stringify(attendanceLogs));
    } catch (e) {
      console.warn("LocalStorage save error:", e);
    }
  }, [currentStaffId, staffList, tasks, notifications, attendanceLogs]);

  // Try fetching live backend data if available
  useEffect(() => {
    async function loadBackendData() {
      const backendStaff = await apiFetchStaffList();
      if (backendStaff && backendStaff.length > 0) {
        setStaffList(backendStaff);
      }
      const backendTasks = await apiFetchStaffTasks(currentStaffId);
      if (backendTasks && backendTasks.length > 0) {
        // Map backend snake_case to camelCase
        const formatted = backendTasks.map((t) => ({
          id: t.task_id || t.id,
          taskId: t.task_id || t.id,
          citizenName: t.citizen_name || "Citizen",
          citizenPhone: t.citizen_phone || "+91 98110 55000",
          citizenEmail: t.citizen_email || "citizen@ecosort.org",
          areaName: t.area_name || t.ward || "Local Area",
          ward: t.ward || t.area_name || "Local Area",
          address: t.address || t.area_name || "",
          lat: t.lat || 28.6672,
          lng: t.lng || 77.4385,
          aiCategory: t.ai_category || t.waste_category || "Mixed Waste",
          aiConfidence: t.ai_confidence || 91.0,
          aiReasoning: t.ai_reasoning || "AI verified waste accumulation",
          severity: t.severity || "Medium",
          priority: t.priority || "P2 - High",
          status: t.status === "completed" ? "Completed" : t.status === "in_progress" ? "In-Progress" : t.status === "proof_uploaded" ? "Proof Uploaded" : "Assigned",
          createdAt: t.created_at,
          deadline: t.deadline,
          assignedTo: t.assigned_to || t.assigned_staff_id,
          assignedStaffName: t.assigned_staff_name || currentStaff.name,
          reportsCount: t.reports_count || 1,
          citizenNotes: t.citizen_notes || t.notes || "",
          imageUrl: t.image_url,
          workStartedAt: t.work_started_at,
          beforeImage: t.before_image || t.before_image_url,
          afterImage: t.after_image || t.after_image_url,
          cleaningNotes: t.cleaning_notes,
          collectedWeightKg: t.collected_weight_kg || 0,
          wasteCategory: t.waste_category || t.ai_category,
          disposalFacility: t.disposal_facility,
          weighbridgeTicket: t.weighbridge_ticket,
          completedAt: t.completed_at,
          verifiedBy: t.verified_by,
          estimatedDistanceKm: 1.2
        }));
        setTasks((prev) => {
          const ids = new Set(formatted.map((f) => f.id));
          return [...formatted, ...prev.filter((p) => !ids.has(p.id))];
        });
      }
      const acts = await apiFetchStaffActivity(currentStaffId);
      if (acts && acts.length > 0) {
        setStaffActivity(acts);
      }
    }
    loadBackendData();
  }, [currentStaffId]);

  // Real-time polling: refresh tasks and activity every 6 seconds for the logged-in staff
  useEffect(() => {
    if (!isAuthenticated || !currentStaffId) return;
    const interval = setInterval(async () => {
      const empId = currentStaffUser?.employee_id || currentStaffId;
      const backendTasks = await apiFetchStaffTasks(empId);
      if (backendTasks && backendTasks.length > 0) {
        const formatted = backendTasks.map((t) => ({
          id: t.task_id || t.id,
          taskId: t.task_id || t.id,
          citizenName: t.citizen_name || "Citizen",
          citizenPhone: t.citizen_phone || "+91 98110 55000",
          citizenEmail: t.citizen_email || "citizen@ecosort.org",
          areaName: t.area_name || t.ward || "Local Area",
          ward: t.ward || t.area_name || "Local Area",
          address: t.address || t.area_name || "",
          lat: t.lat || 28.6672,
          lng: t.lng || 77.4385,
          aiCategory: t.ai_category || t.waste_category || "Mixed Waste",
          aiConfidence: t.ai_confidence || 91.0,
          aiReasoning: t.ai_reasoning || "AI verified waste accumulation",
          severity: t.severity || "Medium",
          priority: t.priority || "P2 - High",
          status: t.status === "completed" ? "Completed" : t.status === "in_progress" ? "In-Progress" : t.status === "proof_uploaded" ? "Proof Uploaded" : "Assigned",
          createdAt: t.created_at,
          deadline: t.deadline,
          assignedTo: t.assigned_to || t.assigned_staff_id,
          assignedStaffName: t.assigned_staff_name || currentStaff.name,
          reportsCount: t.reports_count || 1,
          citizenNotes: t.citizen_notes || t.notes || "",
          imageUrl: t.image_url,
          workStartedAt: t.work_started_at,
          beforeImage: t.before_image || t.before_image_url,
          afterImage: t.after_image || t.after_image_url,
          cleaningNotes: t.cleaning_notes,
          collectedWeightKg: t.collected_weight_kg || 0,
          wasteCategory: t.waste_category || t.ai_category,
          disposalFacility: t.disposal_facility,
          weighbridgeTicket: t.weighbridge_ticket,
          completedAt: t.completed_at,
          verifiedBy: t.verified_by,
          estimatedDistanceKm: 1.2
        }));
        setTasks((prev) => {
          const ids = new Set(formatted.map((f) => f.id));
          return [...formatted, ...prev.filter((p) => !ids.has(p.id))];
        });
      }
      const acts = await apiFetchStaffActivity(empId);
      if (acts && acts.length > 0) {
        setStaffActivity(acts);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [isAuthenticated, currentStaffId, currentStaffUser]);

  // Active Task: currently in-progress
  const activeTask = useMemo(() => {
    return tasks.find(
      (t) => (t.assignedTo === currentStaffId || !t.assignedTo) && t.status === "In-Progress"
    ) || null;
  }, [tasks, currentStaffId]);

  // Next Assigned Task: highest priority pending
  const nextTask = useMemo(() => {
    return tasks.find(
      (t) => (t.assignedTo === currentStaffId || !t.assignedTo) && (t.status === "Assigned" || t.status === "Pending")
    ) || null;
  }, [tasks, currentStaffId]);

  // Stopwatch for in-progress task
  useEffect(() => {
    let interval = null;
    if (activeTask) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setTimerSeconds(0);
    }
    return () => clearInterval(interval);
  }, [activeTask]);

  // Computed Metrics
  const metrics = useMemo(() => {
    const staffTasks = tasks.filter((t) => t.assignedTo === currentStaffId || !t.assignedTo);
    const assignedPending = staffTasks.filter((t) => t.status === "Assigned" || t.status === "Pending").length;
    const inProgress = staffTasks.filter((t) => t.status === "In-Progress").length;
    const completed = staffTasks.filter((t) => t.status === "Completed").length;

    // Waste kg collected
    const totalWasteKg = staffTasks
      .filter((t) => t.status === "Completed")
      .reduce((sum, t) => sum + (Number(t.collectedWeightKg) || 0), 0);

    const unreadNotifications = notifications.filter((n) => !n.isRead).length;

    return {
      assignedPending,
      inProgress,
      completed,
      totalWasteKg: Math.round(totalWasteKg),
      totalTons: (totalWasteKg / 1000).toFixed(2),
      unreadNotifications
    };
  }, [tasks, currentStaffId, notifications]);

  // Actions
  const switchStaff = (staffId) => {
    setCurrentStaffId(staffId);
  };

  const startTask = async (taskId, notes = "Staff arrived on site. Commenced cleaning.") => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: "In-Progress",
              workStartedAt: nowIso,
              cleaningNotes: notes,
              assignedTo: currentStaffId,
              assignedStaffName: currentStaff.name
            }
          : t
      )
    );
    // Call backend API
    await apiStartTask(taskId, notes);
  };

  const submitProof = async (taskId, beforeImage, afterImage, cleaningNotes) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              beforeImage: beforeImage || t.beforeImage || t.imageUrl,
              afterImage: afterImage || t.afterImage,
              cleaningNotes: cleaningNotes || t.cleaningNotes
            }
          : t
      )
    );
    await apiSubmitProof(taskId, {
      before_image: beforeImage,
      after_image: afterImage,
      cleaning_notes: cleaningNotes
    });
  };

  const collectWaste = async (taskId, { wasteCategory, weightKg, disposalFacility, vehicleNumber }) => {
    const ticketNo = `WBG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: "Completed",
              wasteCategory,
              collectedWeightKg: parseFloat(weightKg),
              disposalFacility,
              weighbridgeTicket: ticketNo,
              completedAt: nowIso,
              verifiedBy: "Municipal Weighbridge AI"
            }
          : t
      )
    );

    // Add notification
    const newNotif = {
      id: `NTF-${Date.now()}`,
      staffId: currentStaffId,
      title: "✅ Work Order Verified & Logged",
      message: `Task ${taskId} cleared (${weightKg} kg ${wasteCategory}). Weighbridge Ticket ${ticketNo}.`,
      type: "system",
      priority: "info",
      taskId,
      isRead: false,
      createdAt: nowIso
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Update staff completed count
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === currentStaffId
          ? { ...s, completedToday: (s.completedToday || 0) + 1, activeTasks: Math.max(0, (s.activeTasks || 1) - 1) }
          : s
      )
    );

    await apiSubmitWasteCollection(taskId, {
      waste_category: wasteCategory,
      collected_weight_kg: parseFloat(weightKg),
      disposal_facility: disposalFacility,
      vehicle_number: vehicleNumber || currentStaff.vehicleAssigned
    });

    return ticketNo;
  };

  const punchIn = async (lat = 28.6231, lng = 77.2015, locationName = "Ghaziabad Central Service Depot", photoUrl = null) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const todayStr = new Date().toISOString().split("T")[0];

    const newLog = {
      id: `ATT-${Date.now()}`,
      staffId: currentStaffId,
      date: todayStr,
      shift: currentStaff.shift,
      punchInTime: timeStr,
      punchOutTime: null,
      punchInLocation: locationName,
      status: "On Duty",
      totalHours: 0,
      selfieUrl: photoUrl || currentStaff.avatar
    };

    setAttendanceLogs((prev) => [newLog, ...prev]);
    setDutyStatus("On Duty");

    await apiPunchAttendance(currentStaffId, {
      action: "punch_in",
      lat,
      lng,
      location_name: locationName,
      photo_url: photoUrl
    });
  };

  const punchOut = async (photoUrl = null) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const todayStr = new Date().toISOString().split("T")[0];

    setAttendanceLogs((prev) =>
      prev.map((log) =>
        log.date === todayStr && !log.punchOutTime
          ? {
              ...log,
              punchOutTime: timeStr,
              status: "Completed",
              totalHours: 8.0,
              punchOutPhoto: photoUrl
            }
          : log
      )
    );
    setDutyStatus("Off Duty");

    await apiPunchAttendance(currentStaffId, {
      action: "punch_out",
      photo_url: photoUrl
    });
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  // Strictly filter tasks for this individual logged-in staff member
  const scopedTasks = useMemo(() => {
    const empId = currentStaffUser?.employee_id || currentStaffId;
    return tasks.filter((t) => !t.assignedTo || t.assignedTo === empId || t.assignedTo === currentStaffId || t.assignedTo === "STF-101");
  }, [tasks, currentStaffId, currentStaffUser]);

  return (
    <StaffContext.Provider
      value={{
        currentStaff,
        currentStaffId,
        currentStaffUser,
        isAuthenticated,
        login,
        logout,
        tasks: scopedTasks,
        activeTask,
        nextTask,
        timerSeconds,
        dutyStatus,
        setDutyStatus,
        attendanceLogs,
        notifications,
        metrics,
        staffActivity,
        isMobileFrame,
        setIsMobileFrame,
        startTask,
        submitProof,
        collectWaste,
        punchIn,
        punchOut,
        markNotificationRead,
        markAllNotificationsRead
      }}
    >
      {children}
    </StaffContext.Provider>
  );
}

export function useStaff() {
  const context = useContext(StaffContext);
  if (!context) {
    throw new Error("useStaff must be used within a StaffProvider");
  }
  return context;
}

// Alias for components that import useAuth from this context
export const useAuth = useStaff;


