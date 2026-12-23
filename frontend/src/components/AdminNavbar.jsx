
import React, { useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./AdminNavbar.css";

export default function AdminNavbar() {
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  return (
    <header className="admin-navbar">

      <div className="navbar-left">
        <div>
          <h2>Overview</h2>
          <p>Welcome back, Administrator!</p>
        </div>
      </div>

      <div className="navbar-right">

        <div className="navbar-date">
          {today}
        </div>

        <div className="navbar-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search anything..."
          />
        </div>

        <button
          type="button"
          className="navbar-notification"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="navbar-profile-container">

          <button
            type="button"
            className="navbar-profile"
            onClick={() => setShowProfile(!showProfile)}
          >
            <div className="navbar-avatar">AD</div>

            <div className="navbar-profile-info">
              <h4>Administrator</h4>
              <span>Super Admin</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div className="navbar-dropdown">

              <button onClick={() => setShowProfile(false)}>
                <User size={16} />
                My Profile
              </button>

              <button onClick={() => navigate("/admin/settings")}>
                <Settings size={16} />
                Settings
              </button>

              <button onClick={() => navigate("/login")}>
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
