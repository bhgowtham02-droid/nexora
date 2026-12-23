
import React, { useEffect, useState } from "react";

import {
  Users,
  UserCheck,
  UserX,
  CalendarDays,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Clock
} from "lucide-react";

import {
  getEmployees,
  getAllAttendance,
  getAllLeaves
} from "../../../services/api";

import {
  getPendingApprovals,
  approveRegistration,
  rejectRegistration
} from "../../../services/adminApprovalApi";

import "./Dashboard.css";

const getArray = (response, keys) => {
  if (Array.isArray(response)) return response;

  if (!response || typeof response !== "object") return [];

  for (const key of keys) {
    if (Array.isArray(response[key])) return response[key];
  }

  if (response.data) return getArray(response.data, keys);

  return [];
};

const getEmployeeId = (record) => {
  const employee = record?.employee;

  if (employee && typeof employee === "object") {
    return employee._id || employee.id;
  }

  return employee || record?.employeeId;
};

const getEmployeeName = (record) => {
  if (record?.employee && typeof record.employee === "object") {
    return record.employee.name || "Employee";
  }

  return record?.name || "Employee";
};

const getDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const isToday = (value) => {
  const date = getDate(value);
  if (!date) return false;

  const today = new Date();

  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
};

const formatTime = (value) => {
  const date = getDate(value);

  if (!date) return "";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatActivityDate = (value) => {
  const date = getDate(value);

  if (!date) return "Recently";

  if (isToday(date)) {
    return `Today · ${formatTime(date)}`;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);

  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvalLoading, setApprovalLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [approvalError, setApprovalError] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load dashboard information
  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
          getEmployees(),
          getAllAttendance(),
          getAllLeaves()
        ]);

        if (!mounted) return;

        const [employeeResult, attendanceResult, leaveResult] = results;

        const failures = [];

        if (employeeResult.status === "fulfilled") {
          setEmployees(
            getArray(employeeResult.value, [
              "employees",
              "records"
            ])
          );
        } else {
          setEmployees([]);
          failures.push("Employee data");
        }

        if (attendanceResult.status === "fulfilled") {
          setAttendance(
            getArray(attendanceResult.value, [
              "attendance",
              "records"
            ])
          );
        } else {
          setAttendance([]);
          failures.push("Attendance data");
        }

        if (leaveResult.status === "fulfilled") {
          setLeaves(
            getArray(leaveResult.value, [
              "leaves",
              "records"
            ])
          );
        } else {
          setLeaves([]);
          failures.push("Leave data");
        }

        if (failures.length > 0) {
          setError(
            `Could not load: ${failures.join(", ")}. Check your backend and API permissions.`
          );
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load dashboard data.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  // Load pending employee registrations
  const loadPendingApprovals = async () => {
    try {
      setApprovalLoading(true);
      setApprovalError("");

      const response = await getPendingApprovals();

      setPendingUsers(
        getArray(response, ["users", "pendingUsers", "records"])
      );
    } catch (err) {
      setApprovalError(
        err.message || "Unable to load pending registrations."
      );
    } finally {
      setApprovalLoading(false);
    }
  };

  useEffect(() => {
    loadPendingApprovals();
  }, []);

  // Approve registration
  const handleApprove = async (userId) => {
    if (!window.confirm("Are you sure you want to approve this employee?")) {
      return;
    }

    try {
      setProcessingId(userId);
      setApprovalError("");
      setApprovalMessage("");

      const response = await approveRegistration(userId);

      setApprovalMessage(
        response.message || "Employee approved successfully."
      );

      await loadPendingApprovals();
    } catch (err) {
      setApprovalError(err.message || "Approval failed.");
    } finally {
      setProcessingId("");
    }
  };

  // Reject registration
  const handleReject = async (userId) => {
    if (!window.confirm("Are you sure you want to reject this registration?")) {
      return;
    }

    try {
      setProcessingId(userId);
      setApprovalError("");
      setApprovalMessage("");

      const response = await rejectRegistration(userId);

      setApprovalMessage(
        response.message || "Registration rejected successfully."
      );

      await loadPendingApprovals();
    } catch (err) {
      setApprovalError(err.message || "Rejection failed.");
    } finally {
      setProcessingId("");
    }
  };

  const activeEmployees = employees.filter(
    (employee) =>
      String(employee.status || "Active").toLowerCase() === "active"
  );

  const todayAttendance = attendance.filter((record) =>
    isToday(record.date || record.checkIn || record.createdAt)
  );

  const presentRecords = todayAttendance.filter((record) =>
    ["present", "late", "half day"].includes(
      String(record.status || "").toLowerCase()
    )
  );

  const absentRecords = todayAttendance.filter(
    (record) =>
      String(record.status || "").toLowerCase() === "absent"
  );

  const onLeaveRecords = todayAttendance.filter(
    (record) =>
      String(record.status || "").toLowerCase() === "on leave"
  );

  const approvedLeavesToday = leaves.filter((leave) => {
    const status = String(leave.status || "").toLowerCase();

    if (!["approved", "accepted"].includes(status)) return false;

    const start = getDate(leave.startDate);
    const end = getDate(leave.endDate);

    if (!start || !end) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDay = new Date(start);
    startDay.setHours(0, 0, 0, 0);

    const endDay = new Date(end);
    endDay.setHours(23, 59, 59, 999);

    return today >= startDay && today <= endDay;
  });

  const onLeaveCount = Math.max(
    onLeaveRecords.length,
    new Set(approvedLeavesToday.map(getEmployeeId).filter(Boolean)).size
  );

  const pendingLeaves = leaves.filter((leave) =>
    ["pending"].includes(String(leave.status || "").toLowerCase())
  );

  const cards = [
    {
      title: "Total Employees",
      value: employees.length,
      change: `${activeEmployees.length} active employees`,
      icon: Users,
      color: "blue"
    },
    {
      title: "Present Today",
      value: presentRecords.length,
      change: employees.length
        ? `${((presentRecords.length / employees.length) * 100).toFixed(1)}% of employees`
        : "No employee records",
      icon: UserCheck,
      color: "green"
    },
    {
      title: "Absent Today",
      value: absentRecords.length,
      change: "Recorded absent employees",
      icon: UserX,
      color: "red"
    },
    {
      title: "Leave Requests",
      value: pendingLeaves.length,
      change: `${onLeaveCount} employees on approved leave today`,
      icon: CalendarDays,
      color: "orange"
    }
  ];

  const recentActivities = [
    ...employees.map((employee) => ({
      title: "Employee registered",
      description: `${employee.name || "New employee"}${employee.department ? ` joined ${employee.department}` : ""}`,
      date: employee.createdAt,
      color: "blue",
      type: "employee"
    })),

    ...leaves.map((leave) => ({
      title: "Leave request submitted",
      description: `${getEmployeeName(leave)} submitted a leave request`,
      date: leave.createdAt,
      color: "green",
      type: "leave"
    })),

    ...attendance.map((record) => ({
      title: "Attendance updated",
      description: `${getEmployeeName(record)} - ${record.status || "Attendance recorded"}`,
      date: record.updatedAt || record.createdAt || record.checkIn,
      color: "orange",
      type: "attendance"
    }))
  ]
    .filter((activity) => getDate(activity.date))
    .sort(
      (a, b) =>
        getDate(b.date).getTime() - getDate(a.date).getTime()
    )
    .slice(0, 5);

  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Here's what's happening in your organisation today.</p>
        </div>

        <button className="dashboard-date" type="button">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
          })}
        </button>
      </div>

      {error && (
        <div role="alert" style={{
          padding: "12px 16px",
          marginBottom: "18px",
          borderRadius: "8px",
          background: "#fff7ed",
          color: "#9a3412"
        }}>
          {error}
        </div>
      )}

      {/* Pending Employee Registrations */}
      <section style={{
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "14px",
        padding: "22px",
        marginBottom: "24px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "18px"
        }}>
          <div>
            <h2 style={{
              margin: 0,
              fontSize: "19px",
              color: "#172033",
              display: "flex",
              alignItems: "center",
              gap: "9px"
            }}>
              <ShieldCheck size={22} color="#2563eb" />
              Pending Registrations
              <span style={{
                background: "#fff7ed",
                color: "#c2410c",
                borderRadius: "20px",
                padding: "3px 10px",
                fontSize: "13px"
              }}>
                {pendingUsers.length}
              </span>
            </h2>

            <p style={{
              margin: "7px 0 0",
              color: "#64748b",
              fontSize: "13px"
            }}>
              Review new employee accounts before allowing login.
            </p>
          </div>

          <button
            type="button"
            onClick={loadPendingApprovals}
            disabled={approvalLoading}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              padding: "9px 13px",
              border: "1px solid #dbe3ee",
              background: "#ffffff",
              borderRadius: "8px",
              cursor: approvalLoading ? "not-allowed" : "pointer",
              color: "#334155"
            }}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {approvalError && (
          <div role="alert" style={{
            padding: "11px 14px",
            background: "#fef2f2",
            color: "#b91c1c",
            borderRadius: "8px",
            marginBottom: "14px",
            fontSize: "13px"
          }}>
            {approvalError}
          </div>
        )}

        {approvalMessage && (
          <div role="status" style={{
            padding: "11px 14px",
            background: "#f0fdf4",
            color: "#15803d",
            borderRadius: "8px",
            marginBottom: "14px",
            fontSize: "13px"
          }}>
            {approvalMessage}
          </div>
        )}

        {approvalLoading ? (
          <p style={{ color: "#64748b" }}>
            Loading registration requests...
          </p>
        ) : pendingUsers.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "30px 12px",
            color: "#64748b"
          }}>
            <CheckCircle2
              size={35}
              color="#16a34a"
              style={{ marginBottom: "8px" }}
            />
            <h3 style={{
              margin: "0 0 6px",
              color: "#334155",
              fontSize: "16px"
            }}>
              No Pending Registrations
            </h3>
            <p style={{ margin: 0, fontSize: "13px" }}>
              All employee registration requests have been reviewed.
            </p>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gap: "12px"
          }}>
            {pendingUsers.map((user) => {
              const employee =
                user.employee && typeof user.employee === "object"
                  ? user.employee
                  : {};

              const userId = user._id;

              return (
                <div
                  key={userId}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "16px",
                    flexWrap: "wrap",
                    border: "1px solid #e5e7eb",
                    borderRadius: "10px",
                    padding: "15px"
                  }}
                >
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    minWidth: "200px",
                    flex: 1
                  }}>
                    <div style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "50%",
                      background: "#eff6ff",
                      color: "#2563eb",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}>
                      <Users size={20} />
                    </div>

                    <div>
                      <h3 style={{
                        margin: 0,
                        fontSize: "15px",
                        color: "#172033"
                      }}>
                        {user.name || employee.name || "Employee"}
                      </h3>

                      <p style={{
                        margin: "4px 0",
                        color: "#64748b",
                        fontSize: "13px"
                      }}>
                        {user.email || employee.email || "No email available"}
                      </p>

                      <span style={{
                        color: "#94a3b8",
                        fontSize: "12px"
                      }}>
                        {employee.employeeId
                          ? `Employee ID: ${employee.employeeId}`
                          : "Employee registration"}
                        {employee.department
                          ? ` · ${employee.department}`
                          : ""}
                      </span>
                    </div>
                  </div>

                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "9px",
                    flexWrap: "wrap"
                  }}>
                    <span style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#c2410c",
                      background: "#fff7ed",
                      padding: "7px 10px",
                      borderRadius: "7px",
                      fontSize: "12px"
                    }}>
                      <Clock size={14} />
                      Pending
                    </span>

                    <button
                      type="button"
                      onClick={() => handleApprove(userId)}
                      disabled={processingId === userId}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        border: "none",
                        borderRadius: "7px",
                        padding: "9px 12px",
                        background: "#16a34a",
                        color: "#ffffff",
                        cursor: "pointer",
                        opacity: processingId === userId ? 0.6 : 1
                      }}
                    >
                      <CheckCircle2 size={15} />
                      {processingId === userId ? "Please wait..." : "Approve"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReject(userId)}
                      disabled={processingId === userId}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        border: "1px solid #fecaca",
                        borderRadius: "7px",
                        padding: "9px 12px",
                        background: "#fff1f2",
                        color: "#dc2626",
                        cursor: "pointer",
                        opacity: processingId === userId ? 0.6 : 1
                      }}
                    >
                      <XCircle size={15} />
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="dashboard-cards">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="dashboard-card" key={card.title}>
              <div className="dashboard-card-top">
                <div>
                  <p>{card.title}</p>
                  <h2>{loading ? "..." : card.value}</h2>
                </div>

                <div className={`dashboard-icon ${card.color}`}>
                  <Icon size={23} />
                </div>
              </div>

              <span className="dashboard-change">
                {loading ? "Loading information..." : card.change}
              </span>
            </div>
          );
        })}
      </div>

      <div className="dashboard-content-grid">

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Attendance Overview</h3>
              <p>Today's employee attendance summary</p>
            </div>

            <TrendingUp size={21} color="#2563eb" />
          </div>

          <div className="attendance-summary">
            <div className="attendance-circle">
              <div>
                <h2>
                  {loading || employees.length === 0
                    ? "0%"
                    : `${((presentRecords.length / employees.length) * 100).toFixed(0)}%`}
                </h2>
                <span>Present</span>
              </div>
            </div>

            <div className="attendance-details">
              <p>
                <span className="dot present"></span>
                Present <b>{loading ? "..." : presentRecords.length}</b>
              </p>

              <p>
                <span className="dot absent"></span>
                Absent <b>{loading ? "..." : absentRecords.length}</b>
              </p>

              <p>
                <span className="dot leave"></span>
                On Leave <b>{loading ? "..." : onLeaveCount}</b>
              </p>
            </div>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Activities</h3>
              <p>Latest updates from your organisation</p>
            </div>
          </div>

          {loading ? (
            <p>Loading recent activities...</p>
          ) : recentActivities.length === 0 ? (
            <p>No recent activities available.</p>
          ) : (
            recentActivities.map((activity, index) => (
              <div className="activity-item" key={`${activity.type}-${index}`}>
                <span className={`activity-dot ${activity.color}`}></span>

                <div>
                  <h4>{activity.title}</h4>
                  <p>{activity.description}</p>
                  <small>{formatActivityDate(activity.date)}</small>
                </div>
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}
