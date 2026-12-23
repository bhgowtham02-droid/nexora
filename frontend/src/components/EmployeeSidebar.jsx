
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
  Building2
} from "lucide-react";

import { getCurrentUser, clearAuthData } from "../services/api";
import "./EmployeeSidebar.css";

export default function EmployeeSidebar() {
  const navigate = useNavigate();

  const currentUser = getCurrentUser();
  const employeeName = currentUser?.name || "Employee";
  const employeeInitial = employeeName.charAt(0).toUpperCase();

  const menuItems = [
    { name: "Dashboard", path: "/employee/dashboard", icon: LayoutDashboard },
    { name: "My Profile", path: "/employee/profile", icon: UserRound },
    { name: "My Attendance", path: "/employee/attendance", icon: CalendarCheck },
    { name: "Leave Management", path: "/employee/leave", icon: CalendarDays },
    { name: "My Payroll", path: "/employee/payroll", icon: Wallet },
    { name: "My Performance", path: "/employee/performance", icon: TrendingUp },
    { name: "Settings", path: "/employee/settings", icon: Settings }
  ];

  const handleLogout = () => {
    clearAuthData();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="employee-sidebar">
      <div className="employee-sidebar-brand">
        <div className="employee-brand-icon">
          <Building2 size={23} />
        </div>

        <div>
          <h2>NEXORA</h2>
          <p>Employee Portal</p>
        </div>
      </div>

      <div className="employee-sidebar-section">
        <p className="employee-menu-heading">WORKSPACE</p>

        <nav className="employee-sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "employee-nav-link active" : "employee-nav-link"
                }
              >
                <Icon size={19} strokeWidth={1.9} />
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
            <p>Employee</p>
          </div>
        </div>

        <button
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
