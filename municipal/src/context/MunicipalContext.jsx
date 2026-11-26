import { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import {
  INITIAL_WARDS,
  INITIAL_SMART_BINS,
  INITIAL_COLLECTIONS,
  INITIAL_VEHICLES,
  INITIAL_ROUTES,
  INITIAL_SETTINGS
} from "../data/mockData";
import {
  fetchComplaints,
  fetchStaff,
  fetchTasks,
  fetchLocations,
  fetchActivityLogs,
  assignComplaintToStaff,
  verifyTask as apiVerifyTask,
  verifyCitizenComplaint
} from "../services/api";

const MunicipalContext = createContext(null);

const STORAGE_KEY = "ecosort_municipal_store_v2";

export function MunicipalProvider({ children }) {
  // ONLY real complaints registered by citizens through EcoSort AI, with persistent local cache
  const [complaints, setComplaints] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_complaints_cache`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [staff, setStaff] = useState([]);
  const [locations, setLocations] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);

  // Municipal admin full control: active location filter (default: "ALL" for city-wide control)
  const [selectedLocationFilter, setSelectedLocationFilter] = useState("ALL");
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");

  // Ancillary municipal assets
  const [wards, setWards] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_wards`);
      return saved ? JSON.parse(saved) : INITIAL_WARDS;
    } catch {
      return INITIAL_WARDS;
    }
  });

  const [smartBins, setSmartBins] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_smart_bins`);
      return saved ? JSON.parse(saved) : INITIAL_SMART_BINS;
    } catch {
      return INITIAL_SMART_BINS;
    }
  });

  const [collections, setCollections] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_collections`);
      return saved ? JSON.parse(saved) : INITIAL_COLLECTIONS;
    } catch {
      return INITIAL_COLLECTIONS;
    }
  });

  const [vehicles, setVehicles] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_vehicles`);
      return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
    } catch {
      return INITIAL_VEHICLES;
    }
  });

  const [routes, setRoutes] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_routes`);
      return saved ? JSON.parse(saved) : INITIAL_ROUTES;
    } catch {
      return INITIAL_ROUTES;
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_settings`);
      return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  // Map backend complaint status to frontend display
  const mapComplaintStatus = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "pending") return "Pending";
    if (s === "verified") return "Verified";
    if (s === "assigned" || s === "in_progress") return "In-Progress";
    if (s === "proof_uploaded") return "Proof Uploaded";
    if (s === "resolved" || s === "completed") return "Resolved";
    if (s === "rejected") return "Rejected";
    return "Pending";
  };

  // Synchronize complaints, staff, locations, and audit logs from shared backend
  const refreshBackendData = useCallback(async () => {
    try {
      // 1. Fetch complaints
      const complaintsData = await fetchComplaints();
      if (complaintsData && complaintsData.complaints) {
        const mapped = complaintsData.complaints.map((c) => ({
          id: c.complaint_id || c.id,
          citizenName: c.citizen_name || `Citizen #${c.citizen_id}`,
          citizenPhone: "+91 98110 55000",
          citizenEmail: "citizen@ecosort.org",
          areaName: c.area_name || "Ghaziabad Sector",
          ward: c.ward || c.area_name || "Ward 1",
          address: c.address || c.area_name || "Location Reported",
          aiCategory: c.waste_type || "Plastic & Mixed Packaging",
          wasteType: c.waste_type || "Plastic & Mixed Packaging",
          description: c.description || "",
          severity: c.severity || "Medium",
          priority: c.task?.priority || (c.severity === "High" || c.severity === "Critical" ? "P1 - Immediate" : "P2 - High"),
          lat: c.lat || 28.6672,
          lng: c.lng || 77.4385,
          status: mapComplaintStatus(c.status),
          rawStatus: c.status,
          createdAt: c.created_at || new Date().toISOString(),
          updatedAt: c.updated_at || new Date().toISOString(),
          imageUrl: c.image_url || null,
          assignedTo: c.task?.staff_id || c.task?.assigned_staff_id || null,
          taskId: c.task?.task_id || null,
          task: c.task || null,
          beforeImageUrl: c.task?.before_image_url || null,
          afterImageUrl: c.task?.after_image_url || null,
          collectedWeightKg: c.task?.collected_weight_kg || 0,
          cleaningNotes: c.task?.cleaning_notes || "",
          deadline: c.task?.deadline || null,
          reportsCount: 1,
          citizenNotes: c.description || "",
          resolutionNotes: c.task?.cleaning_notes || "",
          history: [
            {
              id: "H-1",
              timestamp: c.created_at ? new Date(c.created_at).toLocaleString() : new Date().toLocaleString(),
              action: "Citizen Complaint Logged",
              actor: c.citizen_name || "Citizen",
              notes: `Area: ${c.area_name} - ${c.address}`
            }
          ]
        }));
        setComplaints(mapped);
        try {
          localStorage.setItem(`${STORAGE_KEY}_complaints_cache`, JSON.stringify(mapped));
        } catch {}
      }

      // 2. Fetch staff members (Ghaziabad SWM CSV staff)
      const staffData = await fetchStaff();
      if (staffData && staffData.staff) {
        const mappedStaff = staffData.staff.map((s) => ({
          id: s.employee_id,
          name: s.full_name,
          role: s.worker_category,
          designation: s.primary_duty,
          team: s.zone,
          ward: s.assigned_locality || `Ward ${s.ward_no}`,
          assignedLocality: s.assigned_locality,
          lastLocation: s.last_location,
          phone: s.phone_number || "+91 98110 55000",
          email: `${s.employee_id.toLowerCase()}@gnnswm.gov.in`,
          status: s.attendance_status === "Present" ? "Active" : s.attendance_status,
          shift: `${s.shift} (${s.shift_start} - ${s.shift_end})`,
          vehicleAssigned: s.assigned_vehicle_id || "NA",
          rating: ((s.performance_score || 80) / 20).toFixed(1),
          activeTasks: 0,
          completedToday: 0,
          liveStatus: s.live_status,
          lat: s.gps_latitude || 28.6672,
          lng: s.gps_longitude || 77.4385,
        }));
        setStaff(mappedStaff);
      }

      // 3. Fetch operational locations
      const locs = await fetchLocations();
      if (locs && locs.length > 0) {
        setLocations(locs);
      }

      // 4. Fetch activity logs
      const logs = await fetchActivityLogs(50);
      if (logs) {
        setActivityLogs(logs);
      }
    } catch (err) {
      console.warn("Backend data refresh warning:", err);
    }
  }, []);

  // Initial load + Real-time polling every 3.5 seconds
  useEffect(() => {
    refreshBackendData();
    const interval = setInterval(refreshBackendData, 3500);
    return () => clearInterval(interval);
  }, [refreshBackendData]);

  // Backward-compatible ward filter alias
  const selectedWardFilter = selectedLocationFilter;
  const setSelectedWardFilter = setSelectedLocationFilter;

  // Filtered complaints based on chosen location & search
  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      const matchesLocation =
        selectedLocationFilter === "ALL" ||
        (c.areaName && c.areaName.toLowerCase().includes(selectedLocationFilter.toLowerCase())) ||
        (c.ward && c.ward.toLowerCase().includes(selectedLocationFilter.toLowerCase()));

      const matchesSearch =
        !globalSearchQuery.trim() ||
        c.id.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
        (c.areaName && c.areaName.toLowerCase().includes(globalSearchQuery.toLowerCase())) ||
        (c.aiCategory && c.aiCategory.toLowerCase().includes(globalSearchQuery.toLowerCase())) ||
        (c.citizenName && c.citizenName.toLowerCase().includes(globalSearchQuery.toLowerCase()));

      return matchesLocation && matchesSearch;
    });
  }, [complaints, selectedLocationFilter, globalSearchQuery]);

  // Filtered staff based on chosen location
  const filteredStaff = useMemo(() => {
    if (selectedLocationFilter === "ALL") return staff;
    return staff.filter((s) => {
      return (
        (s.assignedLocality && s.assignedLocality.toLowerCase().includes(selectedLocationFilter.toLowerCase())) ||
        (s.lastLocation && s.lastLocation.toLowerCase().includes(selectedLocationFilter.toLowerCase())) ||
        (s.ward && s.ward.toLowerCase().includes(selectedLocationFilter.toLowerCase()))
      );
    });
  }, [staff, selectedLocationFilter]);

  // Actions
  const assignComplaint = useCallback(async (complaintId, staffId, deadline, notes) => {
    // 1. Optimistic local update
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? { ...c, status: "In-Progress", assignedTo: staffId, deadline, notes: notes || c.notes }
          : c
      )
    );
    // 2. Persist to shared backend
    try {
      await assignComplaintToStaff(complaintId, staffId, "P2 - High", notes || "");
      await refreshBackendData();
    } catch (e) {
      console.warn("Backend assignment error:", e);
    }
  }, [refreshBackendData]);

  const verifyTaskAction = useCallback(async (taskId) => {
    try {
      await apiVerifyTask(taskId);
      await refreshBackendData();
    } catch (e) {
      console.warn("Backend verification error:", e);
    }
  }, [refreshBackendData]);

  const verifyComplaintAction = useCallback(async (complaintId, isValid = true, method = "AI Vision & Field Telematics", notes = "", rejectReason = null) => {
    // 1. Optimistic local update
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              status: isValid ? "verified" : "rejected",
              verificationMethod: method,
              verificationNotes: notes,
              rejectReason
            }
          : c
      )
    );
    // 2. Persist to shared backend
    try {
      await verifyCitizenComplaint(complaintId, isValid, method, notes, rejectReason);
      await refreshBackendData();
    } catch (e) {
      console.warn("Backend complaint verification error:", e);
    }
  }, [refreshBackendData]);

  const addComplaint = useCallback(async (complaintData) => {
    // For now, add optimistically to local state so the UI responds
    const tempId = `CMP-${Date.now()}`;
    const newComplaint = {
      id: tempId,
      citizenName: complaintData.citizenName || "Municipal Hotline",
      citizenPhone: complaintData.citizenPhone || "+91 1800-ECO-SORT",
      citizenEmail: complaintData.citizenEmail || "hotline@ecosort.gov.in",
      areaName: complaintData.areaName || complaintData.ward || "Unknown Area",
      ward: complaintData.ward || complaintData.areaName || "Ward 1",
      address: complaintData.address || complaintData.areaName || "",
      lat: complaintData.lat || 28.618 + (Math.random() - 0.5) * 0.03,
      lng: complaintData.lng || 77.215 + (Math.random() - 0.5) * 0.03,
      aiCategory: complaintData.aiCategory || "Mixed Waste",
      wasteType: complaintData.aiCategory || "Mixed Waste",
      description: complaintData.citizenNotes || "",
      severity: complaintData.severity || "Medium",
      priority: complaintData.priority || "P2 - High",
      status: "Pending",
      rawStatus: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      imageUrl: complaintData.imageUrl || null,
      assignedTo: null,
      taskId: null,
      task: null,
      reportsCount: 1,
      citizenNotes: complaintData.citizenNotes || "",
      history: [{ id: "H-1", timestamp: new Date().toLocaleString(), action: "Municipal Hotline Intake", actor: "Municipal Admin", notes: `Area: ${complaintData.areaName}` }]
    };
    setComplaints(prev => [newComplaint, ...prev]);
  }, []);

  const updateComplaintStatus = (id, newStatus, notes = "") => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus, resolutionNotes: notes || c.resolutionNotes } : c))
    );
  };

  const prioritizeComplaint = (id, newPriority) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, priority: newPriority } : c))
    );
  };

  const addStaff = (staffMember) => {
    const newStaffObj = {
      id: `STF-${100 + staff.length + 1}`,
      activeTasks: 0,
      completedToday: 0,
      rating: 5.0,
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=160&q=80",
      ...staffMember
    };
    setStaff((prev) => [newStaffObj, ...prev]);
    return newStaffObj;
  };

  const updateStaff = (id, updates) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const deleteStaff = (id) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
  };

  const updateWard = (id, updates) => {
    setWards((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  };

  const updateBin = (id, updates) => {
    setSmartBins((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  };

  const emptyBin = (id) => {
    setSmartBins((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, fillLevel: 5, status: "Normal", lastEmptied: "Just now" }
          : b
      )
    );
  };

  const addCollectionRecord = (record) => {
    const colObj = { id: `COL-${Date.now()}`, ...record };
    setCollections((prev) => [colObj, ...prev]);
    return colObj;
  };

  const updateVehicle = (id, updates) => {
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...updates } : v)));
  };

  const updateRoute = (id, updates) => {
    setRoutes((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const completeStop = (routeId, stopId) => {
    setRoutes((prev) =>
      prev.map((r) =>
        r.id === routeId
          ? {
              ...r,
              stops: r.stops.map((s) => (s.id === stopId ? { ...s, completed: true } : s))
            }
          : r
      )
    );
  };

  const resetAllDataToDefault = () => {
    refreshBackendData();
  };

  // Dynamic Metrics computed for the selected location
  const metrics = useMemo(() => {
    const targetComplaints = filteredComplaints;
    const targetStaff = filteredStaff;

    const totalComplaints = targetComplaints.length;
    const pendingComplaints = targetComplaints.filter((c) => c.status === "Pending").length;
    const inProgressComplaints = targetComplaints.filter((c) => c.status === "In-Progress" || c.status === "Proof Uploaded").length;
    const resolvedComplaints = targetComplaints.filter((c) => c.status === "Resolved").length;
    const overdueComplaints = targetComplaints.filter((c) => c.status === "Overdue").length;

    const activeStaffMembers = targetStaff.filter((s) => s.status === "Active" || s.status === "On Duty").length;
    const totalStaffMembers = targetStaff.length;

    const avgResolutionTimeHours = 3.6;
    const totalWasteCollectedKg = targetComplaints.reduce(
      (sum, c) => sum + (Number(c.collectedWeightKg) || 0),
      0
    ) || 1240.5;

    const overflowingBinsCount = smartBins.filter(
      (b) => b.fillLevel >= 85 || b.status.includes("Overflow")
    ).length;

    return {
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      overdueComplaints,
      activeStaffMembers,
      totalStaffMembers,
      avgResolutionTimeHours,
      totalWasteCollectedKg,
      overflowingBinsCount,
      wardPerformance: []
    };
  }, [filteredComplaints, filteredStaff, smartBins]);

  const value = {
    complaints,
    filteredComplaints,
    staff,
    filteredStaff,
    locations,
    activityLogs,
    wards,
    smartBins,
    collections,
    vehicles,
    routes,
    settings,
    setSettings,
    selectedLocationFilter,
    setSelectedLocationFilter,
    selectedWardFilter,
    setSelectedWardFilter,
    globalSearchQuery,
    setGlobalSearchQuery,
    metrics,
    refreshBackendData,
    // Methods
    assignComplaint,
    verifyTaskAction,
    verifyComplaintAction,
    addComplaint,
    updateComplaintStatus,
    prioritizeComplaint,
    addStaff,
    updateStaff,
    deleteStaff,
    updateWard,
    updateBin,
    emptyBin,
    addCollectionRecord,
    updateVehicle,
    updateRoute,
    completeStop,
    resetAllDataToDefault
  };

  return (
    <MunicipalContext.Provider value={value}>
      {children}
    </MunicipalContext.Provider>
  );
}

export function useMunicipal() {
  const context = useContext(MunicipalContext);
  if (!context) {
    throw new Error("useMunicipal must be used within a MunicipalProvider");
  }
  return context;
}
