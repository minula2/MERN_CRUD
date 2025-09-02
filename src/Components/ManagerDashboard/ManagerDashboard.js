// src/ManagerDashboard.js
import React, { useState } from "react";

// Components
import Nav from "./Components/Nav/Nav";
import Home from "./Components/Home/Home"; // Dashboard home
import ViewExpenses from "./Components/ViewExpense/ViewExpenses"; // Expenses
import PettyCash from "./Components/PettyCash/PettyCash";
import Reviews from "./Components/Reviews/Reviews";
import ViewSchedule from "./Components/ViewSchedule/ViewSchedule"; // Staff Scheduling

import "./App.css"; // global styles

function ManagerDashboard() {
  const [activeSection, setActiveSection] = useState("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="app-container">
      {/* Sidebar / Navigation */}
      <Nav
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />

      {/* Main content */}
      <div className="main-content">
        {activeSection === "home" && <Home />}
        {activeSection === "expenses" && <ViewExpenses />}
        {activeSection === "pettyCash" && <PettyCash />}
        {activeSection === "reviews" && <Reviews />}
        {activeSection === "scheduling" && <ViewSchedule />}
      </div>
    </div>
  );
}

export default ManagerDashboard;
