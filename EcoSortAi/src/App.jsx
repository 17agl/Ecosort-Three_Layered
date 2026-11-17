import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard  from "./pages/Dashboard";
import ScanWaste  from "./pages/ScanWaste";
import Result     from "./pages/Result";
import History    from "./pages/History";
import WasteMapPage from "./pages/WasteMapPage";
import Impact     from "./pages/Impact";
import Chatbot    from "./pages/Chatbot";
import Profile    from "./pages/Profile";
import Settings   from "./pages/Settings";
import Roadmap    from "./pages/Roadmap";
import ReportGarbage from "./pages/ReportGarbage";
import MyComplaints from "./pages/MyComplaints";

import Login    from "./pages/Login";
import Register from "./pages/Register";
import BottomNav from "./components/BottomNav";


// ---------------------------------------------------------------------------
// Auth helpers
// ---------------------------------------------------------------------------

export function getStoredUser() {
  const ls = localStorage.getItem("ecosort_user");
  if (ls) {
    try { return JSON.parse(ls); } catch {}
  }
  const ss = sessionStorage.getItem("ecosort_user");
  if (ss) {
    try { return JSON.parse(ss); } catch {}
  }
  return null;
}

export function authCheck() {
  const user = getStoredUser();
  if (!user) return false;

  if (user.token_expiry) {
    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec > user.token_expiry) {
      localStorage.removeItem("ecosort_user");
      sessionStorage.removeItem("ecosort_user");
      return false;
    }
  }

  return true;
}

export function logout() {
  localStorage.removeItem("ecosort_user");
  sessionStorage.removeItem("ecosort_user");
}


// ---------------------------------------------------------------------------
// Protected route
// ---------------------------------------------------------------------------

function ProtectedRoute({ children }) {
  if (!authCheck()) {
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      {children}
      <BottomNav />
    </>
  );
}


// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

function App() {
  return (
    <Routes>

      {/* DEFAULT */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* AUTHENTICATION */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* MAIN APPLICATION */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/scan"      element={<ProtectedRoute><ScanWaste /></ProtectedRoute>} />
      <Route path="/result"    element={<ProtectedRoute><Result /></ProtectedRoute>} />
      <Route path="/map"       element={<ProtectedRoute><WasteMapPage /></ProtectedRoute>} />
      <Route path="/impact"    element={<ProtectedRoute><Impact /></ProtectedRoute>} />
      <Route path="/chatbot"   element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
      <Route path="/history"   element={<ProtectedRoute><History /></ProtectedRoute>} />
      <Route path="/profile"   element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/settings"  element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/roadmap"   element={<ProtectedRoute><Roadmap /></ProtectedRoute>} />
      <Route path="/report-garbage" element={<ProtectedRoute><ReportGarbage /></ProtectedRoute>} />
      <Route path="/report"    element={<ProtectedRoute><ReportGarbage /></ProtectedRoute>} />
      <Route path="/my-complaints" element={<ProtectedRoute><MyComplaints /></ProtectedRoute>} />
      <Route path="/complaints" element={<ProtectedRoute><MyComplaints /></ProtectedRoute>} />

    </Routes>
  );
}

export default App;
