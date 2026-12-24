
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  Wallet,
  Building2,
  Clock,
  TrendingUp,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";

import "./AdminSidebar.css";
import NexoraLogo from "../assets/Nexora.png";

const menuItems = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Employees", path: "/admin/employees", icon: Users },
  { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
  { name: "Leave Management", path: "/admin/leave", icon: CalendarDays },
  { name: "Payroll", path: "/admin/payroll", icon: Wallet },
  { name: "Departments", path: "/admin/departments", icon: Building2 },
  { name: "Work Shifts", path: "/admin/shifts", icon: Clock },
  { name: "Performance", path: "/admin/performance", icon: TrendingUp },
  { name: "Reports", path: "/admin/reports", icon: BarChart3 },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("nexora_token");
    localStorage.removeItem("nexora_user");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <img
          src={NexoraLogo}
          alt="NEXORA Logo"
          className="admin-brand-image"
        />

        <div className="admin-brand-info">
          <h2>NEXORA</h2>
          <span>Human Resource Management</span>
        </div>
      </div>

      <div className="admin-menu-heading">MAIN MENU</div>

      <nav className="admin-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin/dashboard"}
              className={({ isActive }) =>
                isActive ? "admin-menu-link active" : "admin-menu-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-profile">
          <div className="admin-avatar">AD</div>
          <div className="admin-profile-info">
            <h4>Administrator</h4>
            <span>System Admin</span>
          </div>
        </div>

        <button
          type="button"
          className="admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
