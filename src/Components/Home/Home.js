// src/Components/Home/Home.js
import React, { useState } from "react";
import Nav from "../Nav/Nav"; // Sidebar
import ViewSchedule from "../ViewSchedule/ViewSchedule";
import ViewExpenses from "../ViewExpenses/ViewExpenses";// Expense Component
import "../ManagerDashboard/ManagerDashboard.css";

function Home() {
  const [activeSection, setActiveSection] = useState("dashboard"); // default section

  const handleSidebarClick = (section) => {
    setActiveSection(section);
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <Nav activeSection={activeSection} onSectionChange={handleSidebarClick} />

      {/* Main content */}
      <div className="main-content">
        {/* Dashboard/Profile Section */}
        {activeSection === "dashboard" && (
          <div className="profile-section">
            <img
              src="manager.png" // Replace with your image
              alt="Profile"
              className="profile-photo"
            />
            <h2 className="profile-name">Minula Savindu</h2>
          </div>
        )}

        {/* Expenses Section */}
        {activeSection === "expenses" && <ViewExpenses />}

        {/* Staff Scheduling Section */}
        {activeSection === "scheduling" && <ViewSchedule />}
      </div>
    </div>
  );
}

export default Home;
