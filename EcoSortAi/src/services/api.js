const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

// ============================================================
// AUTH HELPERS — dual-storage (localStorage = remember-me, sessionStorage = session-only)
// ============================================================

export const getStoredUser = () => {
  const raw =
    localStorage.getItem("ecosort_user") ||
    sessionStorage.getItem("ecosort_user");
  if (!raw) return null;
  try {
    const user = JSON.parse(raw);
    if (user.token_expiry && Date.now() / 1000 > user.token_expiry) {
      localStorage.removeItem("ecosort_user");
      sessionStorage.removeItem("ecosort_user");
      return null;
    }
    return user;
  } catch {
    return null;
  }
};

// Helper to get authorization header
const getUserHeader = () => {
  const user = getStoredUser();
  if (!user) return {};
  return { "X-User-ID": String(user.id) };
};

// 1. SCAN WASTE
export const scanWaste = async (imageFile) => {
  const user = getStoredUser();
  if (!user) {
    throw new Error("Please login before scanning.");
  }
  const formData = new FormData();
  formData.append("file", imageFile);

  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "X-User-ID": String(user.id),
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to analyze image.");
  }

  return data;
};

// 2. SCAN HISTORY
export const getScanHistory = async () => {
  const user = getStoredUser();
  if (!user) {
    throw new Error("Please login before viewing history.");
  }

  const response = await fetch(`${API_BASE_URL}/history`, {
    headers: {
      "X-User-ID": String(user.id),
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to load scan history.");
  }

  return data;
};

// 3. SCAN BY ID
export const getScanById = async (scanId) => {
  const response = await fetch(`${API_BASE_URL}/history/${scanId}`, {
    headers: getUserHeader(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to load scan.");
  }

  return response.json();
};

// Location Utilities & Storage
export const getStoredUserLocation = () => {
  try {
    const data = localStorage.getItem("ecosort_location");
    if (data) return JSON.parse(data);
  } catch (e) {}
  return null;
};

export const saveUserLocation = (loc) => {
  try {
    localStorage.setItem("ecosort_location", JSON.stringify(loc));
  } catch (e) {}
};

export const getReverseGeocode = async (lat, lng) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      { headers: { "Accept-Language": "en" } }
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const city = addr.city || addr.town || addr.village || addr.suburb || addr.county || addr.state || "";
      const country = addr.country || "";
      const fullDisplay = [city, country].filter(Boolean).join(", ") || data.display_name || "Detected Location";
      return { city, country, displayName: fullDisplay, raw: data };
    }
  } catch (err) {
    console.warn("Reverse geocode warning:", err);
  }
  return { city: "", country: "", displayName: `Lat ${lat.toFixed(3)}, Lng ${lng.toFixed(3)}` };
};

export const detectUserLocation = async () => {
  const cached = getStoredUserLocation();
  if (cached) return cached;

  return new Promise((resolve) => {
    const finish = (loc) => {
      saveUserLocation(loc);
      resolve(loc);
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const geo = await getReverseGeocode(lat, lng);
          finish({ lat, lng, city: geo.city, displayName: geo.displayName, source: "GPS" });
        },
        async () => {
          try {
            const ipRes = await fetch("https://ipapi.co/json/");
            if (ipRes.ok) {
              const ipData = await ipRes.json();
              finish({
                lat: ipData.latitude || 28.6139,
                lng: ipData.longitude || 77.2090,
                city: ipData.city || "Local Area",
                displayName: `${ipData.city || "Local Area"}, ${ipData.country_name || ""}`,
                source: "IP Geolocation"
              });
              return;
            }
          } catch (e) {}
          finish({ lat: 28.6139, lng: 77.2090, city: "Default Area", displayName: "New Delhi, India (Default)", source: "Default" });
        },
        { timeout: 7000, maximumAge: 60000 }
      );
    } else {
      finish({ lat: 28.6139, lng: 77.2090, city: "Default Area", displayName: "New Delhi, India (Default)", source: "Default" });
    }
  });
};

// 4. ENVIRONMENTAL IMPACT
export const getEnvironmentalImpact = async (lat = 28.6139, lng = 77.2090, city = "") => {
  const params = new URLSearchParams({ lat, lng, city });
  const response = await fetch(`${API_BASE_URL}/impact?${params.toString()}`, {
    headers: getUserHeader(),
  });

  if (!response.ok) {
    throw new Error("Failed to load environmental impact.");
  }

  return response.json();
};

// 5. AI CHATBOT (WITH REAL-TIME INFO & LOCATION CONTEXT)
export const sendChatMessage = async (message, locationContext = {}) => {
  const payload = {
    message,
    lat: locationContext.lat || 28.6139,
    lng: locationContext.lng || 77.2090,
    city: locationContext.city || "",
    realtime: true
  };

  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getUserHeader(),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to send chat message.");
  }

  return data;
};

// 6. INTERACTIVE WASTE MAP (Dustbins, Recycling, Compost, E-Waste)
export const getGisCenters = async (lat = 28.6139, lng = 77.2090, query = "", city = "") => {
  const params = new URLSearchParams({ lat, lng, q: query, city });
  const response = await fetch(`${API_BASE_URL}/gis/centers?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to load nearby disposal facilities.");
  }

  return response.json();
};

// 7. GARBAGE HOTSPOT DETECTION
export const getGarbageHotspots = async (lat = 28.6139, lng = 77.2090) => {
  const params = new URLSearchParams({ lat, lng });
  const response = await fetch(`${API_BASE_URL}/gis/hotspots?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to load garbage hotspots.");
  }

  return response.json();
};

export const reportGarbageHotspot = async (payload) => {
  const user = getStoredUser();
  const headers = {
    "Content-Type": "application/json",
  };
  if (user?.id) {
    headers["X-User-ID"] = String(user.id);
  } else {
    // Default fallback to registered citizen (Angel Sharma)
    headers["X-User-ID"] = "3";
  }

  const bodyData = {
    area_name: payload.area_name || payload.areaName || "Local Area",
    areaName: payload.area_name || payload.areaName || "Local Area",
    lat: Number(payload.lat) || 28.6672,
    lng: Number(payload.lng) || 77.4385,
    waste_type: payload.waste_type || payload.wasteType || "Plastic & Mixed Packaging",
    wasteType: payload.waste_type || payload.wasteType || "Plastic & Mixed Packaging",
    description: payload.description || "Garbage accumulation reported by citizen.",
    severity: payload.severity || "High",
    citizen_id: user?.id || 3,
    citizen_name: user?.name || "Angel Sharma",
  };

  const response = await fetch(`${API_BASE_URL}/gis/hotspots`, {
    method: "POST",
    headers,
    body: JSON.stringify(bodyData),
  });

  const data = await response.json();
  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || data.detail || "Failed to submit hotspot report.");
  }

  return data;
};

export const takeMunicipalAction = async (hotspotId, actionType) => {
  const response = await fetch(`${API_BASE_URL}/gis/hotspots/${hotspotId}/action`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getUserHeader(),
    },
    body: JSON.stringify({ action_type: actionType }),
  });

  const data = await response.json();
  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to execute municipal action.");
  }

  return data;
};


// ============================================================
// 8. SUBMIT COMPLAINT (Citizen → Municipal Workflow)
// ============================================================
export const submitComplaint = async (payload) => {
  const user = getStoredUser();
  if (!user) throw new Error("Please login to submit a complaint.");

  const response = await fetch(`${API_BASE_URL}/complaints`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-User-ID": String(user.id),
    },
    body: JSON.stringify({
      citizen_id: user.id,
      area_name: payload.areaName || payload.area_name,
      ward: payload.ward || payload.areaName || payload.area_name || "General Area",
      address: payload.address,
      waste_type: payload.wasteType || payload.waste_type,
      description: payload.description || "",
      severity: payload.severity || "Medium",
      lat: payload.lat || 28.618,
      lng: payload.lng || 77.215,
    }),
  });

  const data = await response.json();
  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Failed to submit complaint.");
  }
  return data;
};


// ============================================================
// 9. GET MY COMPLAINTS (Citizen tracking)
// ============================================================
export const getMyComplaints = async () => {
  const user = getStoredUser();
  if (!user) throw new Error("Please login to view complaints.");

  const params = new URLSearchParams({
    role: "citizen",
    citizen_id: String(user.id),
  });
  const response = await fetch(`${API_BASE_URL}/complaints?${params.toString()}`, {
    headers: { "X-User-ID": String(user.id) },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to load complaints.");
  return data;
};


// ============================================================
// 10. TRACK COMPLAINT STATUS
// ============================================================
export const trackComplaint = async (complaintId) => {
  const user = getStoredUser();
  const response = await fetch(`${API_BASE_URL}/complaints/${complaintId}`, {
    headers: user ? { "X-User-ID": String(user.id) } : {},
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Complaint not found.");
  return data;
};
