
import React, { useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  getCurrentUser,
  clearAuthData
} from "../services/api";

import "./EmployeeNavbar.css";

export default function EmployeeNavbar() {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const currentUser = getCurrentUser();

  const employeeName = currentUser?.name || "Employee";
  const employeeInitial = employeeName.charAt(0).toUpperCase();

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const handleLogout = () => {
    clearAuthData();
    navigate("/login", { replace: true });
  };

  return (
    <header className="employee-navbar">

      <div className="employee-navbar-left">
        <h2>Employee Workspace</h2>
        <p>Welcome back, {employeeName}!</p>
      </div>

      <div className="employee-navbar-right">

        <div className="employee-navbar-date">
          {formattedDate}
        </div>

        <button
          className="employee-navbar-icon"
          aria-label="Search"
          onClick={() => document.getElementById("employee-search")?.focus()}
        >
          <Search size={19} />
        </button>

        <input
          id="employee-search"
          className="employee-navbar-search"
          type="search"
          placeholder="Search..."
        />

        <button
          className="employee-navbar-icon employee-notification-button"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
          <span className="employee-notification-dot"></span>
        </button>

        <div className="employee-navbar-profile-wrapper">

          <button
            className="employee-navbar-profile"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <div className="employee-navbar-avatar">
              {employeeInitial}
            </div>

            <div className="employee-navbar-profile-info">
              <strong>{employeeName}</strong>
              <span>Employee</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfileMenu && (
            <div className="employee-profile-dropdown">

              <button
                onClick={() => {
                  navigate("/employee/profile");
                  setShowProfileMenu(false);
                }}
              >
                <UserRound size={16} />
                My Profile
              </button>

              <button
                onClick={() => {
                  navigate("/employee/settings");
                  setShowProfileMenu(false);
                }}
              >
                <Settings size={16} />
                Settings
              </button>

              <button
                className="employee-dropdown-logout"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}
