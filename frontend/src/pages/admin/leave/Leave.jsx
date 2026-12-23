
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  Check,
  X,
  Clock,
  Users,
  CalendarCheck,
  Download,
  RefreshCw
} from "lucide-react";

import { apiRequest } from "../../../services/api";
import "./Leave.css";

const formatDate = (value) => {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
};

const getUniqueLeaves = (records) => {
  const uniqueRecords = new Map();

  records.forEach((leave) => {
    if (leave && leave._id) {
      uniqueRecords.set(String(leave._id), leave);
    }
  });

  return Array.from(uniqueRecords.values());
};

export default function Leave() {
  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Fetch real leave applications from MongoDB
  const fetchLeaves = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiRequest("/leaves");

      if (!response.success) {
        throw new Error(response.message || "Unable to load leave applications.");
      }

      const records = Array.isArray(response.leaves)
        ? response.leaves
        : [];

      // Remove duplicate records using MongoDB _id
      setLeaves(getUniqueLeaves(records));

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  // Search and filter
  const filteredLeaves = useMemo(() => {
    const term = search.trim().toLowerCase();

    return leaves.filter((leave) => {
      const employee = leave.employee || {};

      const employeeName = employee.name || "";
      const employeeId = employee.employeeId || "";
      const leaveType = leave.leaveType || "";
      const status = leave.status || "";

      const matchesSearch =
        employeeName.toLowerCase().includes(term) ||
        employeeId.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || status === statusFilter;

      const matchesType =
        typeFilter === "All" || leaveType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [leaves, search, statusFilter, typeFilter]);

  // Dashboard statistics
  const pending = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const approved = leaves.filter(
    (leave) => leave.status === "Approved"
  ).length;

  const rejected = leaves.filter(
    (leave) => leave.status === "Rejected"
  ).length;

  const totalDays = leaves
    .filter((leave) => leave.status === "Approved")
    .reduce((sum, leave) => sum + Number(leave.days || 0), 0);

  // Approve or reject through backend
  const updateLeaveStatus = async (id, newStatus) => {
    try {
      setProcessingId(id);
      setError("");
      setNotice("");

      const response = await apiRequest(`/leaves/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: newStatus,
          reviewComment: ""
        })
      });

      if (!response.success) {
        throw new Error(response.message || "Unable to update leave status.");
      }

      // Update the existing record instead of adding another record
      if (response.leave) {
        setLeaves((previous) =>
          getUniqueLeaves(
            previous.map((leave) =>
              String(leave._id) === String(id)
                ? response.leave
                : leave
            )
          )
        );
      } else {
        await fetchLeaves(true);
      }

      setNotice(`Leave request ${newStatus.toLowerCase()} successfully.`);

    } catch (err) {
      setError(err.message || "Unable to update leave status.");
    } finally {
      setProcessingId(null);
    }
  };

  // Export live filtered records
  const exportCSV = () => {
    const headings = [
      "Request ID",
      "Employee ID",
      "Employee Name",
      "Department",
      "Leave Type",
      "From",
      "To",
      "Days",
      "Reason",
      "Status"
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filteredLeaves.map((leave) => {
      const employee = leave.employee || {};

      return [
        leave._id,
        employee.employeeId,
        employee.name,
        employee.department,
        leave.leaveType,
        formatDate(leave.startDate),
        formatDate(leave.endDate),
        leave.days,
        leave.reason,
        leave.status
      ];
    });

    const csv = [
      headings.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "NEXORA_Leave_Report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="leave-page">

      {/* PAGE HEADER */}
      <div className="leave-heading">
        <div>
          <h1>Leave Management</h1>
          <p>Manage employee leave applications and approvals.</p>
        </div>

        <div className="leave-heading-actions">
          <button
            className="leave-export-btn"
            onClick={exportCSV}
            disabled={filteredLeaves.length === 0}
          >
            <Download size={17} />
            Export Report
          </button>

          <button
            className="leave-export-btn"
            onClick={() => fetchLeaves(true)}
            disabled={refreshing}
          >
            <RefreshCw size={17} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="leave-stats">

        <div className="leave-stat-card">
          <div className="leave-stat-icon blue">
            <CalendarDays size={22} />
          </div>
          <div>
            <p>Total Requests</p>
            <h2>{leaves.length}</h2>
            <span>All leave applications</span>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending Requests</p>
            <h2>{pending}</h2>
            <span>Awaiting approval</span>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon green">
            <CalendarCheck size={22} />
          </div>
          <div>
            <p>Approved Requests</p>
            <h2>{approved}</h2>
            <span>Approved applications</span>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon red">
            <X size={22} />
          </div>
          <div>
            <p>Rejected Requests</p>
            <h2>{rejected}</h2>
            <span>Rejected applications</span>
          </div>
        </div>

      </div>

      {/* OVERVIEW */}
      <div className="leave-summary-panel">
        <div className="leave-summary-title">
          <div>
            <h3>Leave Overview</h3>
            <p>Current leave request summary</p>
          </div>

          <div className="leave-summary-total">
            <Users size={19} />
            <span>{totalDays} approved leave days</span>
          </div>
        </div>

        <div className="leave-summary-grid">
          <div>
            <span className="leave-summary-label">Pending</span>
            <strong>{pending}</strong>
            <div className="leave-summary-line pending-line"></div>
          </div>

          <div>
            <span className="leave-summary-label">Approved</span>
            <strong>{approved}</strong>
            <div className="leave-summary-line approved-line"></div>
          </div>

          <div>
            <span className="leave-summary-label">Rejected</span>
            <strong>{rejected}</strong>
            <div className="leave-summary-line rejected-line"></div>
          </div>
        </div>
      </div>

      {/* LEAVE TABLE */}
      <div className="leave-table-panel">

        <div className="leave-table-heading">
          <div>
            <h3>Leave Applications</h3>
            <p>Review and manage employee leave requests.</p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="leave-filters">

          <div className="leave-search">
            <Search size={17} />
            <input
              placeholder="Search employee or ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="All">All Leave Types</option>
            <option value="Casual Leave">Casual Leave</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Earned Leave">Earned Leave</option>
            <option value="Unpaid Leave">Unpaid Leave</option>
          </select>

        </div>

        {/* NOTIFICATIONS */}
        {notice && (
          <div className="leave-notice">
            <Check size={16} />
            {notice}
            <button onClick={() => setNotice("")}>Dismiss</button>
          </div>
        )}

        {error && (
          <div className="leave-notice">
            <X size={16} />
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        {/* TABLE */}
        <div className="leave-table-wrapper">
          <table className="leave-table">

            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>LEAVE TYPE</th>
                <th>LEAVE PERIOD</th>
                <th>DAYS</th>
                <th>REASON</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="leave-empty">
                    Loading leave applications...
                  </td>
                </tr>
              ) : error && leaves.length === 0 ? (
                <tr>
                  <td colSpan="7" className="leave-empty">
                    Unable to load leave applications.
                  </td>
                </tr>
              ) : filteredLeaves.length === 0 ? (
                <tr>
                  <td colSpan="7" className="leave-empty">
                    No leave applications found.
                  </td>
                </tr>
              ) : (
                filteredLeaves.map((leave) => {
                  const employee = leave.employee || {};
                  const employeeName = employee.name || "Unknown Employee";
                  const employeeId = employee.employeeId || "--";
                  const id = String(leave._id);

                  return (
                    <tr key={id}>

                      <td>
                        <div className="leave-employee">
                          <div className="leave-avatar">
                            {employeeName.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{employeeName}</strong>
                            <span>{employeeId}</span>
                          </div>
                        </div>
                      </td>

                      <td>{leave.leaveType}</td>

                      <td>
                        <div className="leave-period">
                          <strong>{formatDate(leave.startDate)}</strong>
                          <span>to {formatDate(leave.endDate)}</span>
                        </div>
                      </td>

                      <td>
                        {leave.days} {leave.days === 1 ? "day" : "days"}
                      </td>

                      <td className="leave-reason">
                        {leave.reason || "--"}
                      </td>

                      <td>
                        <span
                          className={`leave-status ${(leave.status || "").toLowerCase()}`}
                        >
                          {leave.status}
                        </span>
                      </td>

                      <td>
                        {leave.status === "Pending" ? (
                          <div className="leave-actions">

                            <button
                              className="leave-approve-btn"
                              title="Approve"
                              disabled={processingId === id}
                              onClick={() =>
                                updateLeaveStatus(id, "Approved")
                              }
                            >
                              <Check size={16} />
                            </button>

                            <button
                              className="leave-reject-btn"
                              title="Reject"
                              disabled={processingId === id}
                              onClick={() =>
                                updateLeaveStatus(id, "Rejected")
                              }
                            >
                              <X size={16} />
                            </button>

                          </div>
                        ) : (
                          <span className="leave-action-completed">
                            Reviewed
                          </span>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>
          </table>
        </div>

        <div className="leave-table-footer">
          Showing {filteredLeaves.length} of {leaves.length} leave applications
        </div>

      </div>

    </div>
  );
}
