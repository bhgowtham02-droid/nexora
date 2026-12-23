
import React from "react";
import { Outlet } from "react-router-dom";

import EmployeeSidebar from "../components/EmployeeSidebar";
import EmployeeNavbar from "../components/EmployeeNavbar";

import "./EmployeeLayout.css";

export default function EmployeeLayout() {
  return (
    <div className="employee-layout">

      <EmployeeSidebar />

      <div className="employee-main-area">

        <EmployeeNavbar />

        <main className="employee-page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
