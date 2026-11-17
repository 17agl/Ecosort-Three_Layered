import { useState } from "react";
import { Outlet } from "react-router-dom";
import StaffSidebar from "./StaffSidebar";
import StaffHeader from "./StaffHeader";
import StaffBottomNav from "./StaffBottomNav";
import { useStaff } from "../../context/StaffContext";

export default function StaffLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isMobileFrame } = useStaff();

  return (
    <div className="staff-layout">
      {/* Sidebar matching Municipal Admin Sidebar */}
      <StaffSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="staff-main">
        {/* Header matching Municipal Admin Header */}
        <StaffHeader onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {isMobileFrame ? (
          /* Mobile Device Frame Container (Desktop Testing Mode) */
          <div className="mobile-frame-container">
            <div className="mobile-frame-wrapper">
              <div className="mobile-frame-notch" />
              <div className="mobile-frame-content">
                <Outlet />
              </div>
              <StaffBottomNav />
            </div>
          </div>
        ) : (
          /* Standard Full-width Responsive Layout */
          <main className="staff-content">
            <Outlet />
          </main>
        )}

        {/* Bottom Nav Bar for Mobile Screens */}
        {!isMobileFrame && <StaffBottomNav />}
      </div>
    </div>
  );
}
