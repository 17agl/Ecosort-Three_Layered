import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useStaff } from "../context/StaffContext";
import {
  Navigation,
  MapPin,
  ExternalLink,
  Play,
  CheckCircle,
  Truck,
  ArrowLeft,
  Compass,
  AlertTriangle
} from "../components/common/Icons";

function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 1.4;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return +(R * c).toFixed(2);
}

export default function GpsNavigation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, activeTask, startTask, currentStaff } = useStaff();

  // Find task: by param id, or current active task, or first task
  const targetTask = useMemo(() => {
    if (id) return tasks.find((t) => t.id === id) || tasks[0];
    if (activeTask) return activeTask;
    return tasks.find((t) => t.status === "Assigned") || tasks[0];
  }, [id, activeTask, tasks]);

  // Destination coordinates (fallback to Ghaziabad center if absent)
  const taskLat = Number(targetTask?.lat) || 28.6692;
  const taskLng = Number(targetTask?.lng) || 77.4538;

  // Staff current coordinates (from profile or fallback nearby)
  const [staffCoords, setStaffCoords] = useState(() => {
    const sLat = Number(currentStaff?.lat) || (taskLat - 0.012);
    const sLng = Number(currentStaff?.lng) || (taskLng - 0.008);
    return { lat: sLat, lng: sLng };
  });

  const [distanceKm, setDistanceKm] = useState(() =>
    calculateHaversineKm(staffCoords.lat, staffCoords.lng, taskLat, taskLng)
  );
  const [etaMins, setEtaMins] = useState(() => Math.max(2, Math.round(distanceKm * 3.5)));
  const [isNavigating, setIsNavigating] = useState(true);
  const [gpsSource, setGpsSource] = useState("Telemetry (Ghaziabad Field Center)");

  // Map DOM refs
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const staffMarkerRef = useRef(null);
  const taskMarkerRef = useRef(null);
  const polylineRef = useRef(null);

  const navigationSteps = [
    { instruction: `Depart assigned depot toward ${targetTask?.areaName || "target locality"}`, distance: "300 m", icon: "⬆️" },
    { instruction: "Follow Main Municipal Arterial Corridor", distance: "600 m", icon: "↗️" },
    { instruction: `Turn toward ${targetTask?.address || "hotspot address"}`, distance: "450 m", icon: "↖️" },
    { instruction: "Arrive at waste hotspot coordinates — park collection vehicle", distance: "50 m", icon: "📍" }
  ];
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Request actual device GPS position
  const requestDeviceGps = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setStaffCoords({ lat, lng });
          setGpsSource("Device Hardware GPS (Live)");
          const dist = calculateHaversineKm(lat, lng, taskLat, taskLng);
          setDistanceKm(dist);
          setEtaMins(Math.max(1, Math.round(dist * 3.5)));
        },
        (err) => {
          console.warn("Device geolocation unavailable, using field telemetry:", err.message);
          setGpsSource("Field Telemetry (Simulated)");
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  };

  const [leafletLoaded, setLeafletLoaded] = useState(() => Boolean(window.L));

  // Dynamically load Leaflet if not already loaded from CDN
  useEffect(() => {
    if (window.L) {
      setLeafletLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
  }, []);

  // Initialize and update Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const L = window.L;
    if (!L) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false
      }).setView([staffCoords.lat, staffCoords.lng], 14);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Staff Marker Icon
    const staffIcon = L.divIcon({
      className: "staff-map-pin",
      html: `
        <div style="background: #1b5e20; color: #ffffff; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 4px 12px rgba(27,94,32,0.45); border: 3px solid #ffffff;">
          👷
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });

    // Task Hotspot Marker Icon
    const taskIcon = L.divIcon({
      className: "task-map-pin",
      html: `
        <div style="background: #dc2626; color: #ffffff; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; box-shadow: 0 4px 14px rgba(220,38,38,0.5); border: 3px solid #ffffff; animation: pulse 1.5s infinite;">
          🚨
        </div>
      `,
      iconSize: [42, 42],
      iconAnchor: [21, 21]
    });

    // Update or create Staff Marker
    if (!staffMarkerRef.current) {
      staffMarkerRef.current = L.marker([staffCoords.lat, staffCoords.lng], { icon: staffIcon })
        .addTo(map)
        .bindPopup(`<strong>👷 My Location (${currentStaff?.name || "Staff"})</strong><br/>Status: On Duty<br/>Lat: ${staffCoords.lat.toFixed(4)}, Lng: ${staffCoords.lng.toFixed(4)}`);
    } else {
      staffMarkerRef.current.setLatLng([staffCoords.lat, staffCoords.lng]);
    }

    // Update or create Task Marker
    if (!taskMarkerRef.current) {
      taskMarkerRef.current = L.marker([taskLat, taskLng], { icon: taskIcon })
        .addTo(map)
        .bindPopup(`<strong>🚨 Target Hotspot: ${targetTask?.id}</strong><br/>${targetTask?.areaName || "Locality"}<br/>${targetTask?.address || ""}<br/>Priority: ${targetTask?.priority || "High"}`);
    } else {
      taskMarkerRef.current.setLatLng([taskLat, taskLng]);
    }

    // Update or create Polyline Route
    const routePoints = [
      [staffCoords.lat, staffCoords.lng],
      [taskLat, taskLng]
    ];

    if (!polylineRef.current) {
      polylineRef.current = L.polyline(routePoints, {
        color: "#16a34a",
        weight: 5,
        opacity: 0.85,
        dashArray: "8, 10"
      }).addTo(map);
    } else {
      polylineRef.current.setLatLngs(routePoints);
    }

    // Fit bounds so both markers are visible with comfort padding
    try {
      const bounds = L.latLngBounds([
        [staffCoords.lat, staffCoords.lng],
        [taskLat, taskLng]
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });
    } catch {
      // ignore bounds error if coordinates are identical
    }

    return () => {
      // Don't destroy on every coordinate update, only unmount
    };
  }, [staffCoords, taskLat, taskLng, currentStaff, targetTask]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Simulation tick: move staff closer to task every few seconds if navigating
  useEffect(() => {
    if (!isNavigating || distanceKm <= 0.05) return;

    const timer = setInterval(() => {
      setStaffCoords((prev) => {
        // Linear interpolation towards task
        const nextLat = +(prev.lat + (taskLat - prev.lat) * 0.12).toFixed(6);
        const nextLng = +(prev.lng + (taskLng - prev.lng) * 0.12).toFixed(6);
        const remainingDist = calculateHaversineKm(nextLat, nextLng, taskLat, taskLng);
        setDistanceKm(remainingDist);
        setEtaMins(Math.max(1, Math.round(remainingDist * 3.5)));
        if (remainingDist <= 0.1) {
          setIsNavigating(false);
        }
        return { lat: nextLat, lng: nextLng };
      });
      setCurrentStepIndex((prev) => Math.min(navigationSteps.length - 1, prev + 1));
    }, 4000);

    return () => clearInterval(timer);
  }, [isNavigating, distanceKm, taskLat, taskLng]);

  if (!targetTask) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <p>No assigned task available for navigation.</p>
        <Link to="/tasks" className="btn btn-primary" style={{ marginTop: "12px" }}>
          Go to My Tasks
        </Link>
      </div>
    );
  }

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${taskLat},${taskLng}`;
  const osmUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${staffCoords.lat}%2C${staffCoords.lng}%3B${taskLat}%2C${taskLng}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Top Header */}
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
              Live GPS Field Navigation
            </h1>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              {currentStaff?.name} • Vehicle: {currentStaff?.vehicleAssigned || "Sanitation Hopper #04"}
            </p>
          </div>
        </div>

        {/* Action Pills */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            onClick={requestDeviceGps}
            className="btn btn-secondary"
            style={{ fontSize: "12px", padding: "6px 12px" }}
            title="Calibrate GPS with device sensor"
          >
            <Compass size={13} />
            <span>Use My Real GPS</span>
          </button>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ fontSize: "12px", padding: "6px 12px" }}
          >
            <ExternalLink size={13} />
            <span>Google Maps</span>
          </a>
        </div>
      </div>

      {/* Target Destination Banner */}
      <div
        className="card"
        style={{
          padding: "14px 16px",
          backgroundColor: "#f0fdf4",
          border: "1px solid var(--primary-border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              backgroundColor: "var(--primary)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Navigation size={22} color="#ffffff" />
          </div>
          <div>
            <p style={{ fontSize: "11px", fontWeight: "700", color: "var(--primary)", textTransform: "uppercase" }}>
              Assigned Order: {targetTask.id}
            </p>
            <h3 style={{ fontSize: "15px", fontWeight: "800", color: "var(--text-main)" }}>
              {targetTask.areaName || "Assigned Cleanup Location"}
            </h3>
            <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
              {targetTask.address}
            </p>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <span
            style={{
              fontSize: "22px",
              fontWeight: "800",
              color: "var(--primary)",
              fontFamily: "var(--font-mono)"
            }}
          >
            {distanceKm > 0.05 ? `${distanceKm} km` : "ARRIVED"}
          </span>
          <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
            {distanceKm > 0.05 ? `ETA ~ ${etaMins} mins` : "On Site"}
          </p>
        </div>
      </div>

      {/* Turn-by-Turn Instruction Card */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, #132a1e, #1b5e20)",
          color: "#ffffff",
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          boxShadow: "0 6px 18px rgba(19, 42, 30, 0.25)"
        }}
      >
        <span style={{ fontSize: "28px" }}>
          {navigationSteps[currentStepIndex]?.icon || "⬆️"}
        </span>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: "11px", opacity: 0.8, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Next Waypoint ({navigationSteps[currentStepIndex]?.distance})
          </p>
          <h2 style={{ fontSize: "16px", fontWeight: "700", lineHeight: 1.3 }}>
            {navigationSteps[currentStepIndex]?.instruction}
          </h2>
        </div>
      </div>

      {/* Actual Interactive Leaflet Map Container */}
      <div
        className="card"
        style={{
          position: "relative",
          height: "380px",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
          zIndex: 1
        }}
      >
        <div
          ref={mapContainerRef}
          style={{ width: "100%", height: "100%", zIndex: 1 }}
        />

        {/* Fallback Vector Compass Map if Leaflet is loading */}
        {!leafletLoaded && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "#f1f8f3",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 2,
              backgroundImage: "radial-gradient(#c8e6c9 1px, transparent 1px)",
              backgroundSize: "24px 24px"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "40px", marginBottom: "16px" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "36px", animation: "bounce 2s infinite" }}>👷</div>
                <div style={{ fontSize: "11px", fontWeight: "700", color: "#1b5e20", marginTop: "4px" }}>My GPS Location</div>
                <div style={{ fontSize: "10px", color: "#4a6356" }}>{staffCoords.lat.toFixed(4)}, {staffCoords.lng.toFixed(4)}</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#16a34a" }}>{distanceKm} km</div>
                <div style={{ width: "120px", height: "4px", backgroundColor: "#16a34a", borderRadius: "2px", position: "relative" }}>
                  <div style={{ position: "absolute", top: "-4px", left: "45%", width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#15803d" }} />
                </div>
                <div style={{ fontSize: "10px", color: "#5a7567" }}>~{etaMins} mins ETA</div>
              </div>

              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "36px" }}>🚨</div>
                <div style={{ fontSize: "11px", fontWeight: "700", color: "#dc2626", marginTop: "4px" }}>Target Hotspot</div>
                <div style={{ fontSize: "10px", color: "#4a6356" }}>{targetTask?.areaName || "Locality"}</div>
              </div>
            </div>
            <p style={{ fontSize: "12px", color: "#1b5e20", fontWeight: "600" }}>
              Connecting to live municipal telemetry stream...
            </p>
          </div>
        )}

        {/* Floating Telemetry & Sensor Pill */}
        <div
          style={{
            position: "absolute",
            bottom: "12px",
            left: "12px",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            padding: "8px 12px",
            borderRadius: "10px",
            border: "1px solid var(--border-subtle)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            fontSize: "11px",
            zIndex: 1000
          }}
        >
          <span style={{ color: "var(--text-muted)" }}>My GPS: </span>
          <strong>{staffCoords.lat.toFixed(4)}° N, {staffCoords.lng.toFixed(4)}° E</strong>
          <span style={{ margin: "0 6px", color: "#cbd5e1" }}>|</span>
          <span style={{ color: "var(--primary)", fontWeight: "600" }}>{gpsSource}</span>
        </div>

        {/* Reset Simulation or Recalculate Route */}
        <button
          onClick={() => {
            const sLat = Number(currentStaff?.lat) || (taskLat - 0.012);
            const sLng = Number(currentStaff?.lng) || (taskLng - 0.008);
            setStaffCoords({ lat: sLat, lng: sLng });
            setDistanceKm(calculateHaversineKm(sLat, sLng, taskLat, taskLng));
            setIsNavigating(true);
            setCurrentStepIndex(0);
          }}
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            backgroundColor: "#ffffff",
            padding: "6px 12px",
            borderRadius: "8px",
            border: "1px solid var(--border-subtle)",
            fontSize: "11px",
            fontWeight: "700",
            color: "var(--primary)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            cursor: "pointer",
            zIndex: 1000
          }}
        >
          Reset Route ↺
        </button>
      </div>

      {/* Arrival & Action Button */}
      <div
        className="card"
        style={{
          padding: "16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px"
        }}
      >
        <div>
          <p style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
            {distanceKm <= 0.05 ? "Arrived on Location!" : "Approaching Hotspot"}
          </p>
          <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
            Inspect site and capture Before-cleaning proof photo
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          {targetTask.status !== "In-Progress" && targetTask.status !== "Completed" ? (
            <button
              onClick={() => {
                startTask(targetTask.id);
                navigate(`/tasks/${targetTask.id}/proof`);
              }}
              className="btn btn-primary"
            >
              <Play size={16} />
              <span>Arrived — Start Task</span>
            </button>
          ) : (
            <Link to={`/tasks/${targetTask.id}/proof`} className="btn btn-primary">
              <span>Go to Cleaning Proof →</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
