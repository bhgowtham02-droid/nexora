
import React from "react";
import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";
import AdminNavbar from "../components/AdminNavbar";

import "./AdminLayout.css";

export default function AdminLayout() {
  return (
    <div className="admin-layout">

      <AdminSidebar />

      <div className="admin-main-area">
        <AdminNavbar />

        <main className="admin-page-content">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
