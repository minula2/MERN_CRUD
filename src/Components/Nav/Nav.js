// src/Components/Nav/Nav.js
import React from "react";
import "../ManagerDashboard/ManagerDashboard.css";
import "./Nav.css";
import profilePic from "../Nav/manager.png";

const NAV_ITEMS = [
  { id: "home", label: "Dashboard", icon: "🏠" },
  { id: "expenses", label: "Expenses", icon: "💰" },
  { id: "reviews", label: "Reviews", icon: "⭐" },
  { id: "scheduling", label: "Staff Scheduling", icon: "📅" }
];

function Nav({ activeSection, onSectionChange }) {
  const handleNavItemClick = (sectionId) => {
    if (typeof onSectionChange === 'function') {
      onSectionChange(sectionId);
    }
  };

  const handleKeyDown = (event, sectionId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleNavItemClick(sectionId);
    }
  };

  return (
    <nav className="sidebar" role="navigation" aria-label="Main navigation">
      {/* Sidebar Profile Section */}
      <div className="sidebar-profile">
        <div className="sidebar-profile-image-container">
          <img
            src={profilePic}
            alt="Minula Savindu's profile"
            className="sidebar-profile-photo"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          {/* Fallback for missing image */}
          <div className="sidebar-profile-fallback" style={{ display: 'none' }}>
            MS
          </div>
        </div>
        <div className="sidebar-profile-info">
          <h3 className="sidebar-profile-name">Minula Savindu</h3>
          <span className="sidebar-profile-role">Manager</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <ul className="sidebar-nav-list" role="menubar">
        {NAV_ITEMS.map((item) => (
          <li
            key={item.id}
            className={`sidebar-nav-item ${activeSection === item.id ? "active" : ""}`}
            onClick={() => handleNavItemClick(item.id)}
            onKeyDown={(e) => handleKeyDown(e, item.id)}
            role="menuitem"
            tabIndex={0}
            aria-current={activeSection === item.id ? "page" : undefined}
          >
            <span className="nav-item-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span className="nav-item-label">{item.label}</span>
          </li>
        ))}
      </ul>


    </nav>
  );
}

export default Nav;