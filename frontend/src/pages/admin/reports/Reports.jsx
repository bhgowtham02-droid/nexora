
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileBarChart,
  Users,
  UserCheck,
  Wallet,
  Building2,
  Download,
  TrendingUp,
  CalendarDays,
  Clock3,
  PieChart,
  BarChart3
} from "lucide-react";

import {
  getEmployees,
  getDepartments,
  getAllAttendance,
  getAllLeaves,
  getAllPayroll,
  getAllPerformance
} from "../../../services/api";

import "./Reports.css";

// Supports common API response formats.
const getRows = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key];
  }

  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  return [];
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

const getDate = (value) => {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const isSameDay = (first, second) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

const escapeCSV = (value) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

const downloadCSV = (rows, filename) => {
  const csv = rows.map(row => row.map(escapeCSV).join(",")).join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};

export default function Reports() {
  const [period, setPeriod] = useState(String(new Date().getFullYear()));
  const [reportType, setReportType] = useState("All Reports");

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [payroll, setPayroll] = useState([]);
  const [performance, setPerformance] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const results = await Promise.all([
        getEmployees(),
        getDepartments(),
        getAllAttendance(),
        getAllLeaves(),
        getAllPayroll(),
        getAllPerformance()
      ]);

      setEmployees(getRows(results[0], ["employees"]));
      setDepartments(getRows(results[1], ["departments"]));
      setAttendance(getRows(results[2], ["attendance", "records"]));
      setLeaves(getRows(results[3], ["leaves"]));
      setPayroll(getRows(results[4], ["payroll", "payrolls", "records"]));
      setPerformance(getRows(results[5], ["performance", "reviews", "records"]));

    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const selectedYear = Number(period);
  const today = new Date();

  const yearEmployees = useMemo(() => {
    return employees.filter(employee => {
      const joiningDate = getDate(employee.joiningDate);

      return !joiningDate || joiningDate.getFullYear() <= selectedYear;
    });
  }, [employees, selectedYear]);

  const activeEmployees = yearEmployees.filter(
    employee => String(employee.status || "").toLowerCase() === "active"
  );

  const todayAttendance = attendance.filter(item => {
    const date = getDate(item.date || item.checkIn);
    return date && isSameDay(date, today);
  });

  const presentToday = todayAttendance.filter(
    item => ["present", "late", "half day"].includes(
      String(item.status || "").toLowerCase()
    )
  ).length;

  const absentToday = todayAttendance.filter(
    item => String(item.status || "").toLowerCase() === "absent"
  ).length;

  const onLeaveToday = todayAttendance.filter(
    item => String(item.status || "").toLowerCase() === "on leave"
  ).length;

  const approvedLeaves = leaves.filter(
    leave => String(leave.status || "").toLowerCase() === "approved"
  );

  const pendingLeaves = leaves.filter(
    leave => String(leave.status || "").toLowerCase() === "pending"
  );

  const payrollForYear = payroll.filter(item => {
    const date = getDate(item.paymentDate || item.createdAt);
    return date && date.getFullYear() === selectedYear;
  });

  const totalPayroll = payrollForYear.reduce(
    (total, item) => total + Number(item.netSalary || 0),
    0
  );

  const departmentStats = departments.map(department => {
    const count = yearEmployees.filter(employee =>
      String(employee.department || "").toLowerCase() ===
      String(department.name || "").toLowerCase()
    ).length;

    return {
      name: department.name || "Unnamed Department",
      employees: count
    };
  });

  const totalDepartmentEmployees = departmentStats.reduce(
    (total, item) => total + item.employees,
    0
  );

  const departmentData = departmentStats.map(item => ({
    ...item,
    percentage: totalDepartmentEmployees
      ? Math.round((item.employees / totalDepartmentEmployees) * 100)
      : 0
  }));

  const attendanceData = Array.from({ length: 12 }, (_, monthIndex) => {
    const monthRecords = attendance.filter(item => {
      const date = getDate(item.date || item.checkIn);

      return date &&
        date.getFullYear() === selectedYear &&
        date.getMonth() === monthIndex;
    });

    const present = monthRecords.filter(item =>
      ["present", "late", "half day"].includes(
        String(item.status || "").toLowerCase()
      )
    ).length;

    const absent = monthRecords.filter(item =>
      String(item.status || "").toLowerCase() === "absent"
    ).length;

    const total = present + absent;

    return {
      month: new Date(selectedYear, monthIndex, 1).toLocaleString(
        "en-US",
        { month: "short" }
      ),
      present: total ? Math.round((present / total) * 100) : 0,
      absent: total ? Math.round((absent / total) * 100) : 0,
      total
    };
  });

  const recentActivities = useMemo(() => {
    const items = [];

    employees.forEach(employee => {
      if (employee.createdAt) {
        items.push({
          id: `employee-${employee._id}`,
          title: "Employee record created",
          description: `${employee.name || "Employee"} - ${employee.department || "Department not specified"}`,
          date: employee.createdAt,
          status: "Completed"
        });
      }
    });

    leaves.forEach(leave => {
      if (leave.updatedAt || leave.createdAt) {
        items.push({
          id: `leave-${leave._id}`,
          title: "Leave request activity",
          description: `${leave.employee?.name || leave.employeeName || "Employee"} - ${leave.leaveType || leave.type || "Leave"}`,
          date: leave.updatedAt || leave.createdAt,
          status: leave.status || "Pending"
        });
      }
    });

    payroll.forEach(item => {
      if (item.paymentDate || item.createdAt) {
        items.push({
          id: `payroll-${item._id}`,
          title: "Payroll record updated",
          description: `${item.employee?.name || "Employee"} - ${item.month || ""} ${item.year || ""}`,
          date: item.paymentDate || item.createdAt,
          status: item.paymentStatus || "Pending"
        });
      }
    });

    performance.forEach(item => {
      if (item.reviewDate || item.createdAt) {
        items.push({
          id: `performance-${item._id}`,
          title: "Performance review recorded",
          description: `${item.employee?.name || "Employee"} - ${item.reviewPeriod || "Review"}`,
          date: item.reviewDate || item.createdAt,
          status: item.status || "Completed"
        });
      }
    });

    return items
      .filter(item => getDate(item.date))
      .sort((a, b) => getDate(b.date) - getDate(a.date))
      .slice(0, 5);
  }, [employees, leaves, payroll, performance]);

  const exportReport = () => {
    const rows = [
      ["NEXORA - COMPANY REPORT"],
      ["Report Period", period],
      [],
      ["EMPLOYEE STATISTICS"],
      ["Total Employees", yearEmployees.length],
      ["Active Employees", activeEmployees.length],
      ["Present Today", presentToday],
      ["Absent Today", absentToday],
      ["On Leave Today", onLeaveToday],
      [],
      ["DEPARTMENT STATISTICS"],
      ["Department", "Employees", "Percentage"],
      ...departmentData.map(item => [
        item.name,
        item.employees,
        `${item.percentage}%`
      ]),
      [],
      ["ATTENDANCE STATISTICS"],
      ["Month", "Present Percentage", "Absent Percentage", "Records"],
      ...attendanceData.map(item => [
        item.month,
        item.present,
        item.absent,
        item.total
      ]),
      [],
      ["PAYROLL STATISTICS"],
      ["Payroll records", payrollForYear.length],
      ["Total recorded payroll", totalPayroll],
      [],
      ["LEAVE STATISTICS"],
      ["Approved Leaves", approvedLeaves.length],
      ["Pending Leaves", pendingLeaves.length]
    ];

    downloadCSV(rows, `NEXORA-Company-Report-${period}.csv`);
  };

  const exportDepartmentReport = () => {
    const rows = [
      ["Department", "Employee Count", "Percentage"],
      ...departmentData.map(item => [
        item.name,
        item.employees,
        `${item.percentage}%`
      ])
    ];

    downloadCSV(rows, `NEXORA-Department-Report-${period}.csv`);
  };

  if (loading) {
    return (
      <div className="reports-page">
        <div className="reports-heading">
          <div>
            <h1>Reports & Analytics</h1>
            <p>Loading live NEXORA database reports...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">

      <div className="reports-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Track company performance and analyse workforce information.</p>
        </div>

        <div className="reports-heading-actions">
          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
          >
            {Array.from({ length: 5 }, (_, index) => {
              const year = new Date().getFullYear() - index;

              return (
                <option key={year} value={year}>
                  Year {year}
                </option>
              );
            })}
          </select>

          <button onClick={exportReport} disabled={!!error}>
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {error && (
        <div className="reports-footer-note">
          <span>{error}</span>
          <button onClick={loadReports}>Retry</button>
        </div>
      )}

      <div className="reports-stat-grid">

        <div className="reports-stat-card">
          <div className="reports-stat-icon blue">
            <Users size={23} />
          </div>
          <div>
            <p>Total Employees</p>
            <h2>{yearEmployees.length}</h2>
            <span>Employee records</span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon green">
            <UserCheck size={23} />
          </div>
          <div>
            <p>Present Today</p>
            <h2>{presentToday}</h2>
            <span>
              {todayAttendance.length
                ? `${Math.round((presentToday / todayAttendance.length) * 100)}% of recorded attendance`
                : "No attendance records today"}
            </span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon orange">
            <Clock3 size={23} />
          </div>
          <div>
            <p>Absent Today</p>
            <h2>{absentToday}</h2>
            <span>{onLeaveToday} employees marked on leave</span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon purple">
            <Wallet size={23} />
          </div>
          <div>
            <p>Recorded Payroll</p>
            <h2>{formatCurrency(totalPayroll)}</h2>
            <span>{payrollForYear.length} payroll records in {period}</span>
          </div>
        </div>

      </div>

      <div className="reports-section-heading">
        <div>
          <h2>Workforce Analytics</h2>
          <p>Live overview of your organisation.</p>
        </div>
      </div>

      <div className="reports-analytics-grid">

        <div className="reports-panel reports-attendance-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Attendance Overview</h3>
              <p>Monthly attendance percentage - {period}</p>
            </div>
            <BarChart3 size={22} />
          </div>

          <div className="reports-chart-legend">
            <span><i className="reports-legend-present" /> Present</span>
            <span><i className="reports-legend-absent" /> Absent</span>
          </div>

          <div className="reports-bar-chart">
            {attendanceData.map(item => (
              <div className="reports-chart-column" key={item.month}>
                <div className="reports-bar-area">
                  <div
                    className="reports-bar-present"
                    style={{ height: `${item.present}%` }}
                    title={`Present: ${item.present}%`}
                  />
                  <div
                    className="reports-bar-absent"
                    style={{ height: `${item.absent}%` }}
                    title={`Absent: ${item.absent}%`}
                  />
                </div>
                <span>{item.month}</span>
              </div>
            ))}
          </div>

          <div className="reports-chart-note">
            <TrendingUp size={16} />
            Attendance is calculated from saved attendance records.
          </div>
        </div>

        <div className="reports-panel reports-department-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Department Distribution</h3>
              <p>Employees across departments</p>
            </div>
            <PieChart size={22} />
          </div>

          <div className="reports-department-list">
            {departmentData.length ? departmentData.map(item => (
              <div className="reports-department-item" key={item.name}>
                <div className="reports-department-info">
                  <strong>{item.name}</strong>
                  <span>{item.employees} employees</span>
                </div>

                <div className="reports-department-progress">
                  <div style={{ width: `${item.percentage}%` }} />
                </div>

                <span className="reports-department-percentage">
                  {item.percentage}%
                </span>
              </div>
            )) : (
              <p>No department records found.</p>
            )}
          </div>

          <button
            className="reports-download-link"
            onClick={exportDepartmentReport}
            disabled={!!error}
          >
            <Download size={16} />
            Download Department Report
          </button>
        </div>

      </div>

      <div className="reports-lower-grid">

        <div className="reports-panel reports-summary-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Workforce Summary</h3>
              <p>Current employee statistics</p>
            </div>
            <Building2 size={22} />
          </div>

          <div className="reports-summary-list">
            <div>
              <span>Total Departments</span>
              <strong>{departments.length}</strong>
            </div>
            <div>
              <span>Employees on Leave Today</span>
              <strong>{onLeaveToday}</strong>
            </div>
            <div>
              <span>Pending Leave Requests</span>
              <strong>{pendingLeaves.length}</strong>
            </div>
            <div>
              <span>Active Employees</span>
              <strong>{activeEmployees.length}</strong>
            </div>
            <div>
              <span>Approved Leave Requests</span>
              <strong>{approvedLeaves.length}</strong>
            </div>
            <div>
              <span>Performance Reviews</span>
              <strong>{performance.length}</strong>
            </div>
          </div>
        </div>

        <div className="reports-panel reports-activity-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Recent Activities</h3>
              <p>Latest database updates</p>
            </div>
            <CalendarDays size={22} />
          </div>

          <div className="reports-activity-list">
            {recentActivities.length ? recentActivities.map(activity => (
              <div className="reports-activity-item" key={activity.id}>
                <div className="reports-activity-icon">
                  <FileBarChart size={17} />
                </div>

                <div className="reports-activity-content">
                  <strong>{activity.title}</strong>
                  <p>{activity.description}</p>
                  <small>
                    {getDate(activity.date)?.toLocaleDateString("en-IN")}
                  </small>
                </div>

                <span className="reports-activity-status">
                  {activity.status}
                </span>
              </div>
            )) : (
              <p>No recent activities found.</p>
            )}
          </div>
        </div>

      </div>

      <div className="reports-footer-note">
        <FileBarChart size={18} />
        <span>
          Report figures are calculated from records returned by the NEXORA
          backend. Attendance figures include only saved attendance entries.
        </span>
      </div>

    </div>
  );
}
