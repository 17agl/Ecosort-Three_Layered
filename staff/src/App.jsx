import { Routes, Route, Navigate } from "react-router-dom";
import StaffLayout from "./components/layout/StaffLayout";
import { StaffProvider, useStaff } from "./context/StaffContext";

// Pages
import Dashboard from "./pages/Dashboard";
import MyTasks from "./pages/MyTasks";
import TaskDetails from "./pages/TaskDetails";
import GpsNavigation from "./pages/GpsNavigation";
import CleaningProof from "./pages/CleaningProof";
import WasteCollection from "./pages/WasteCollection";
import TaskHistory from "./pages/TaskHistory";
import Notifications from "./pages/Notifications";
import Attendance from "./pages/Attendance";
import Profile from "./pages/Profile";
import StaffLogin from "./pages/Login";

function ProtectedStaffRoutes() {
  const { isAuthenticated } = useStaff();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Routes>
      <Route element={<StaffLayout />}>
        {/* 1. My Dashboard */}
        <Route index element={<Dashboard />} />

        {/* 2. My Tasks */}
        <Route path="tasks" element={<MyTasks />} />

        {/* 3. Task Details */}
        <Route path="tasks/:id" element={<TaskDetails />} />

        {/* 4. Cleaning Proof */}
        <Route path="tasks/:id/proof" element={<CleaningProof />} />

        {/* 5. Waste Collection */}
        <Route path="tasks/:id/collect" element={<WasteCollection />} />

        {/* 6. GPS Navigation */}
        <Route path="navigate" element={<GpsNavigation />} />
        <Route path="navigate/:id" element={<GpsNavigation />} />

        {/* 7. Task History */}
        <Route path="history" element={<TaskHistory />} />

        {/* 8. Notifications */}
        <Route path="notifications" element={<Notifications />} />

        {/* 9. Attendance */}
        <Route path="attendance" element={<Attendance />} />

        {/* 10. Profile */}
        <Route path="profile" element={<Profile />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <StaffProvider>
      <Routes>
        {/* Staff Authentication */}
        <Route path="/login" element={<StaffLogin />} />

        {/* Protected Staff Operations */}
        <Route path="/*" element={<ProtectedStaffRoutes />} />
      </Routes>
    </StaffProvider>
  );
}
