
import React, { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router-dom";

import Login from "./pages/auth/Login";
import ProtectedRoute from "./components/ProtectedRoute";

import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/admin/dashboard/Dashboard";
import Employees from "./pages/admin/employees/Employees";
import Attendance from "./pages/admin/attendance/Attendance";
import Leave from "./pages/admin/leave/Leave";
import Payroll from "./pages/admin/payroll/Payroll";
import Departments from "./pages/admin/departments/Departments";
import Shifts from "./pages/admin/shifts/Shifts";
import Performance from "./pages/admin/performance/Performance";
import Reports from "./pages/admin/reports/Reports";
import Settings from "./pages/admin/settings/Settings";

import EmployeeLayout from "./layouts/EmployeeLayout";
import EmployeeDashboard from "./pages/employee/dashboard/EmployeeDashboard";
import EmployeeProfile from "./pages/employee/profile/EmployeeProfile";
import FaceAttendance from "./pages/employee/attendance/FaceAttendance";
import EmployeeLeave from "./pages/employee/leave/EmployeeLeave";
import EmployeePayroll from "./pages/employee/payroll/EmployeePayroll";
import EmployeePerformance from "./pages/employee/performance/EmployeePerformance";
import EmployeeSettings from "./pages/employee/settings/EmployeeSettings";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const pageContainers = document.querySelectorAll(
      ".employee-page-content, .admin-page-content"
    );

    pageContainers.forEach((container) => {
      container.scrollTop = 0;
    });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        {/* PUBLIC LOGIN */}
        <Route path="/login" element={<Login />} />

        {/* PROTECTED ADMIN PORTAL */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<Navigate to="/admin/dashboard" replace />}
            />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="leave" element={<Leave />} />
            <Route path="payroll" element={<Payroll />} />
            <Route path="departments" element={<Departments />} />
            <Route path="shifts" element={<Shifts />} />
            <Route path="performance" element={<Performance />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        {/* PROTECTED EMPLOYEE PORTAL */}
        <Route element={<ProtectedRoute allowedRole="employee" />}>
          <Route path="/employee" element={<EmployeeLayout />}>
            <Route
              index
              element={<Navigate to="/employee/dashboard" replace />}
            />
            <Route path="dashboard" element={<EmployeeDashboard />} />
            <Route path="profile" element={<EmployeeProfile />} />
            <Route path="attendance" element={<FaceAttendance />} />
            <Route path="leave" element={<EmployeeLeave />} />
            <Route path="payroll" element={<EmployeePayroll />} />
            <Route path="performance" element={<EmployeePerformance />} />
            <Route path="settings" element={<EmployeeSettings />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
