
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  CalendarCheck,
  CalendarDays,
  Wallet,
  TrendingUp,
  Settings,
  LogOut,
} from "lucide-react";

import "./EmployeeSidebar.css";
import NexoraLogo from "../assets/Nexora.png";
import { getCurrentUser, clearAuthData } from "../services/api";

const menuItems = [
  { name: "Dashboard", path: "/employee/dashboard", icon: LayoutDashboard },
  { name: "My Profile", path: "/employee/profile", icon: UserRound },
  { name: "My Attendance", path: "/employee/attendance", icon: CalendarCheck },
  { name: "Leave Management", path: "/employee/leave", icon: CalendarDays },
  { name: "My Payroll", path: "/employee/payroll", icon: Wallet },
  { name: "My Performance", path: "/employee/performance", icon: TrendingUp },
  { name: "Settings", path: "/employee/settings", icon: Settings },
];

export default function EmployeeSidebar() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  const employeeName = currentUser?.name || "Employee";
  const employeeInitial = employeeName.charAt(0).toUpperCase();

  const handleLogout = () => {
    clearAuthData();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="employee-sidebar">
      <div className="employee-sidebar-brand">
        <img
          src={NexoraLogo}
          alt="NEXORA Logo"
          className="employee-brand-image"
        />

        <div>
          <h2>NEXORA</h2>
          <span>Employee Portal</span>
        </div>
      </div>

      <div className="employee-sidebar-section">
        <div className="employee-menu-heading">WORKSPACE</div>

        <nav className="employee-sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/employee/dashboard"}
                className={({ isActive }) =>
                  isActive
                    ? "employee-nav-link active"
                    : "employee-nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="employee-sidebar-bottom">
        <div className="employee-sidebar-user">
          <div className="employee-user-avatar">
            {employeeInitial}
          </div>

          <div className="employee-user-details">
            <h4>{employeeName}</h4>
            <span>Employee</span>
          </div>
        </div>

        <button
          type="button"
          className="employee-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
