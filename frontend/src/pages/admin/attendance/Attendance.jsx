
import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  Download,
  RefreshCw,
  AlertCircle,
  Plus,
  Pencil,
  X,
  Save
} from "lucide-react";

import {
  getAllAttendance,
  getEmployees
} from "../../../services/api";

import {
  adminManualAttendance
} from "../../../services/adminAttendanceApi";

import "./Attendance.css";

const getToday = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatTime = (value) => {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
};

const toTimeInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
};

const calculateWorkingHours = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return "--";

  const start = new Date(checkIn);
  const end = new Date(checkOut);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end < start
  ) {
    return "--";
  }

  const minutes = Math.floor((end - start) / 60000);
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${String(remainingMinutes).padStart(2, "0")}m`;
};

const getMethodLabel = (method) => {
  const methods = {
    face: "Face Recognition",
    fingerprint: "Fingerprint",
    nfc: "NFC Card",
    windows_hello: "Windows Hello",
    admin_manual: "Admin Manual"
  };

  return methods[method] || "Not recorded";
};

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(15, 23, 42, 0.65)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "20px",
  zIndex: 9999
};

const modalStyle = {
  background: "#ffffff",
  width: "100%",
  maxWidth: "560px",
  maxHeight: "90vh",
  overflowY: "auto",
  borderRadius: "14px",
  padding: "24px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.2)"
};

const fieldStyle = {
  width: "100%",
  padding: "11px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  background: "#ffffff"
};

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: 600,
  color: "#334155",
  marginBottom: "7px"
};

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [selectedDate, setSelectedDate] = useState(getToday());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Manual attendance form
  const [showManualForm, setShowManualForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  const [formEmployee, setFormEmployee] = useState("");
  const [formDate, setFormDate] = useState(getToday());
  const [formCheckIn, setFormCheckIn] = useState("");
  const [formCheckOut, setFormCheckOut] = useState("");
  const [formStatus, setFormStatus] = useState("Present");
  const [formRemarks, setFormRemarks] = useState("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [attendanceResponse, employeeResponse] =
        await Promise.all([
          getAllAttendance(),
          getEmployees()
        ]);

      setRecords(attendanceResponse.attendance || []);
      setEmployees(employeeResponse.employees || []);
    } catch (err) {
      setError(err.message || "Unable to load attendance records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const departments = useMemo(() => {
    return [
      ...new Set(
        employees
          .map(employee => employee.department)
          .filter(Boolean)
      )
    ].sort();
  }, [employees]);

  const dateRecords = useMemo(() => {
    return records.filter(record => {
      if (!record.date) return false;

      return (
        new Date(record.date).toISOString().slice(0, 10) ===
        selectedDate
      );
    });
  }, [records, selectedDate]);

  const filteredRecords = useMemo(() => {
    const term = search.toLowerCase();

    return dateRecords.filter(record => {
      const employee = record.employee || {};

      const employeeName = employee.name || "";
      const employeeId = employee.employeeId || "";
      const employeeDepartment = employee.department || "";

      const matchesSearch =
        employeeName.toLowerCase().includes(term) ||
        employeeId.toLowerCase().includes(term);

      const matchesDepartment =
        department === "All" ||
        employeeDepartment === department;

      const matchesStatus =
        status === "All" ||
        record.status === status;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesStatus
      );
    });
  }, [dateRecords, search, department, status]);

  const total = employees.length;

  const present = dateRecords.filter(
    record => record.status === "Present"
  ).length;

  const late = dateRecords.filter(
    record => record.status === "Late"
  ).length;

  const absent = dateRecords.filter(
    record => record.status === "Absent"
  ).length;

  const onLeave = dateRecords.filter(
    record => record.status === "On Leave"
  ).length;

  const resetFilters = () => {
    setSearch("");
    setDepartment("All");
    setStatus("All");
  };

  const openManualForm = (record = null) => {
    setFormError("");
    setSuccessMessage("");
    setEditingRecord(record);

    if (record) {
      setFormEmployee(record.employee?._id || "");
      setFormDate(
        record.date
          ? new Date(record.date).toISOString().slice(0, 10)
          : getToday()
      );
      setFormCheckIn(toTimeInput(record.checkIn));
      setFormCheckOut(toTimeInput(record.checkOut));
      setFormStatus(record.status || "Present");
      setFormRemarks(record.remarks || "");
    } else {
      setFormEmployee("");
      setFormDate(selectedDate);
      setFormCheckIn("");
      setFormCheckOut("");
      setFormStatus("Present");
      setFormRemarks("");
    }

    setShowManualForm(true);
  };

  const closeManualForm = () => {
    if (saving) return;

    setShowManualForm(false);
    setEditingRecord(null);
    setFormError("");
  };

  const handleManualSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (!formEmployee) {
      setFormError("Please select an employee.");
      return;
    }

    if (!formDate) {
      setFormError("Please select an attendance date.");
      return;
    }

    if (!formCheckIn && !formCheckOut) {
      setFormError("Enter at least a Check In or Check Out time.");
      return;
    }

    if (
      formCheckIn &&
      formCheckOut &&
      formCheckOut <= formCheckIn
    ) {
      setFormError("Check Out must be later than Check In.");
      return;
    }

    if (formRemarks.length > 500) {
      setFormError("Remarks cannot exceed 500 characters.");
      return;
    }

    try {
      setSaving(true);

      const result = await adminManualAttendance({
        employeeId: formEmployee,
        date: formDate,
        checkIn: formCheckIn,
        checkOut: formCheckOut,
        status: formStatus,
        remarks: formRemarks
      });

      setSuccessMessage(
        result.message || "Manual attendance saved successfully."
      );

      setShowManualForm(false);
      setEditingRecord(null);
      setSelectedDate(formDate);

      await loadData();
    } catch (err) {
      setFormError(
        err.message || "Unable to save manual attendance."
      );
    } finally {
      setSaving(false);
    }
  };

  const exportCSV = () => {
    const headings = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Designation",
      "Date",
      "Check In",
      "Check Out",
      "Working Hours",
      "Status",
      "Check In Method",
      "Verification Status"
    ];

    const rows = filteredRecords.map(record => {
      const employee = record.employee || {};

      return [
        employee.employeeId || "",
        employee.name || "",
        employee.department || "",
        employee.designation || "",
        selectedDate,
        formatTime(record.checkIn),
        formatTime(record.checkOut),
        calculateWorkingHours(record.checkIn, record.checkOut),
        record.status || "",
        getMethodLabel(record.checkInMethod),
        record.verificationStatus || ""
      ];
    });

    const escapeCSV = value =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
      headings.map(escapeCSV).join(","),
      ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `NEXORA_Attendance_${selectedDate}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="attendance-page">

      <div className="attendance-heading">
        <div>
          <h1>Attendance Management</h1>
          <p>Monitor employee attendance and working hours.</p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            className="attendance-reset-btn"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <button
            className="attendance-export-btn"
            onClick={exportCSV}
            disabled={loading || filteredRecords.length === 0}
          >
            <Download size={17} />
            Export Report
          </button>

          <button
            className="attendance-export-btn"
            onClick={() => openManualForm()}
          >
            <Plus size={17} />
            Manual Attendance
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="attendance-notice" style={{ color: "#15803d" }}>
          {successMessage}
        </div>
      )}

      <div className="attendance-date-bar">
        <div className="attendance-date-label">
          <CalendarDays size={19} />
          <span>Attendance Date</span>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={event => setSelectedDate(event.target.value)}
          aria-label="Select attendance date"
        />

        <span className="attendance-date-note">
          Showing actual database records
        </span>
      </div>

      {error && (
        <div className="attendance-notice">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="attendance-stats">

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <p>Total Employees</p>
            <h2>{loading ? "..." : total}</h2>
            <span>Registered employees</span>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <p>Present</p>
            <h2>{loading ? "..." : present}</h2>
            <span>Recorded as present</span>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon red">
            <UserX size={22} />
          </div>
          <div>
            <p>Absent</p>
            <h2>{loading ? "..." : absent}</h2>
            <span>Recorded as absent</span>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Late Arrivals</p>
            <h2>{loading ? "..." : late}</h2>
            <span>{onLeave} employees on leave</span>
          </div>
        </div>

      </div>

      <div className="attendance-overview-panel">
        <div className="attendance-overview-heading">
          <div>
            <h3>Attendance Summary</h3>
            <p>Distribution of recorded attendance</p>
          </div>

          <span className="attendance-summary-date">
            {selectedDate}
          </span>
        </div>

        <div className="attendance-progress-list">

          {[
            {
              label: "Present",
              count: present,
              dot: "present-dot",
              fill: "present-fill"
            },
            {
              label: "Late",
              count: late,
              dot: "late-dot",
              fill: "late-fill"
            },
            {
              label: "Absent",
              count: absent,
              dot: "absent-dot",
              fill: "absent-fill"
            },
            {
              label: "On Leave",
              count: onLeave,
              dot: "leave-dot",
              fill: "leave-fill"
            }
          ].map(item => (
            <div
              className="attendance-progress-item"
              key={item.label}
            >
              <div className="attendance-progress-label">
                <span>
                  <i className={`progress-dot ${item.dot}`}></i>
                  {item.label}
                </span>
                <strong>{item.count}</strong>
              </div>

              <div className="attendance-progress-track">
                <div
                  className={`attendance-progress-fill ${item.fill}`}
                  style={{
                    width: `${
                      dateRecords.length
                        ? item.count / dateRecords.length * 100
                        : 0
                    }%`
                  }}
                ></div>
              </div>
            </div>
          ))}

        </div>
      </div>

      <div className="attendance-records-panel">

        <div className="attendance-records-heading">
          <div>
            <h3>Employee Attendance Records</h3>
            <p>View actual attendance records from MongoDB.</p>
          </div>

          <button
            className="attendance-reset-btn"
            onClick={resetFilters}
          >
            <RefreshCw size={15} />
            Reset Filters
          </button>
        </div>

        <div className="attendance-filters">

          <div className="attendance-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search employee or ID..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            value={department}
            onChange={event => setDepartment(event.target.value)}
          >
            <option value="All">All Departments</option>

            {departments.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={event => setStatus(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
            <option value="Half Day">Half Day</option>
            <option value="On Leave">On Leave</option>
          </select>

        </div>

        <div className="attendance-table-wrapper">
          <table className="attendance-table">

            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>DEPARTMENT</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th>WORKING HOURS</th>
                <th>STATUS</th>
                <th>VERIFICATION</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="8" className="attendance-empty">
                    Loading attendance records...
                  </td>
                </tr>
              ) : filteredRecords.map(record => {
                const employee = record.employee || {};

                const employeeName =
                  employee.name || "Unknown Employee";

                const employeeId =
                  employee.employeeId || "No Employee ID";

                return (
                  <tr key={record._id}>

                    <td>
                      <div className="attendance-employee">
                        <div className="attendance-avatar">
                          {employeeName.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{employeeName}</strong>
                          <span>{employeeId}</span>
                        </div>
                      </div>
                    </td>

                    <td>{employee.department || "--"}</td>

                    <td>{formatTime(record.checkIn)}</td>

                    <td>{formatTime(record.checkOut)}</td>

                    <td>
                      {calculateWorkingHours(
                        record.checkIn,
                        record.checkOut
                      )}
                    </td>

                    <td>
                      <span
                        className={`attendance-status ${
                          (record.status || "Pending")
                            .toLowerCase()
                            .replaceAll(" ", "-")
                        }`}
                      >
                        {record.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <span>
                        {record.verificationStatus || "Pending"}
                      </span>
                      <div style={{ fontSize: "11px", color: "#64748b" }}>
                        {getMethodLabel(record.checkInMethod)}
                      </div>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="attendance-reset-btn"
                        onClick={() => openManualForm(record)}
                        title="Edit attendance"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                    </td>

                  </tr>
                );
              })}

              {!loading && filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="8" className="attendance-empty">
                    No attendance records found for this date.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="attendance-table-footer">
          Showing {filteredRecords.length} of {dateRecords.length} recorded attendance entries
        </div>

      </div>

      {/* ADMIN MANUAL ATTENDANCE MODAL */}
      {showManualForm && (
        <div
          style={modalOverlayStyle}
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeManualForm();
            }
          }}
        >
          <div style={modalStyle}>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px"
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: "21px", color: "#0f172a" }}>
                  {editingRecord ? "Edit Attendance" : "Manual Attendance"}
                </h2>

                <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#64748b" }}>
                  Admin can manually record or correct attendance.
                </p>
              </div>

              <button
                type="button"
                onClick={closeManualForm}
                disabled={saving}
                style={{
                  border: "none",
                  background: "#f1f5f9",
                  borderRadius: "8px",
                  padding: "8px",
                  cursor: "pointer"
                }}
              >
                <X size={19} />
              </button>
            </div>

            {formError && (
              <div
                style={{
                  background: "#fef2f2",
                  color: "#b91c1c",
                  border: "1px solid #fecaca",
                  padding: "11px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  marginBottom: "16px"
                }}
              >
                <AlertCircle size={15} style={{ verticalAlign: "middle", marginRight: "7px" }} />
                {formError}
              </div>
            )}

            <form onSubmit={handleManualSubmit}>

              <div style={{ marginBottom: "16px" }}>
                <label style={labelStyle}>Select Employee *</label>

                <select
                  value={formEmployee}
                  onChange={event => setFormEmployee(event.target.value)}
                  style={fieldStyle}
                  required
                  disabled={saving || Boolean(editingRecord)}
                >
                  <option value="">Choose an employee</option>

                  {employees.map(employee => (
                    <option
                      key={employee._id}
                      value={employee._id}
                    >
                      {employee.name} ({employee.employeeId || "No ID"})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label style={labelStyle}>Attendance Date *</label>

                <input
                  type="date"
                  value={formDate}
                  onChange={event => setFormDate(event.target.value)}
                  style={fieldStyle}
                  required
                  disabled={saving}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                  marginBottom: "16px"
                }}
              >
                <div>
                  <label style={labelStyle}>Check In</label>

                  <input
                    type="time"
                    value={formCheckIn}
                    onChange={event => setFormCheckIn(event.target.value)}
                    style={fieldStyle}
                    disabled={saving}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Check Out</label>

                  <input
                    type="time"
                    value={formCheckOut}
                    onChange={event => setFormCheckOut(event.target.value)}
                    style={fieldStyle}
                    disabled={saving}
                  />
                </div>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label style={labelStyle}>Attendance Status *</label>

                <select
                  value={formStatus}
                  onChange={event => setFormStatus(event.target.value)}
                  style={fieldStyle}
                  disabled={saving}
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Absent">Absent</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>Remarks</label>

                <textarea
                  value={formRemarks}
                  onChange={event => setFormRemarks(event.target.value)}
                  placeholder="Enter reason or additional information..."
                  maxLength={500}
                  rows={3}
                  style={{
                    ...fieldStyle,
                    resize: "vertical"
                  }}
                  disabled={saving}
                />

                <div style={{ textAlign: "right", fontSize: "11px", color: "#64748b" }}>
                  {formRemarks.length}/500
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px"
                }}
              >
                <button
                  type="button"
                  className="attendance-reset-btn"
                  onClick={closeManualForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="attendance-export-btn"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Attendance"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
