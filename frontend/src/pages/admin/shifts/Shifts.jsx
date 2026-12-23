
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Clock,
  Users,
  Sun,
  Moon,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Download,
  RefreshCw
} from "lucide-react";

import {
  getShifts,
  createShift,
  updateShift,
  deleteShift
} from "../../../services/api";

import "./Shifts.css";

const emptyForm = {
  name: "",
  code: "",
  start: "09:00",
  end: "18:00",
  breakTime: "60",
  days: "Mon - Fri",
  status: "Active"
};

const getShiftArray = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.shifts)) return response.shifts;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.shifts)) return response.data.shifts;

  return [];
};

const formatTime = (value) => {
  if (!value || !value.includes(":")) return "--";

  const [hour, minute] = value.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${String(minute).padStart(2, "0")} ${suffix}`;
};

export default function Shifts() {
  const [shifts, setShifts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  // ==============================
  // LOAD SHIFTS FROM BACKEND
  // ==============================

  const loadShifts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getShifts();
      const records = getShiftArray(response);

      setShifts(
        records.map((shift) => ({
          ...shift,
          id: shift._id,
          employees: Number(shift.employees || 0),
          breakTime: Number(shift.breakTime || 0)
        }))
      );
    } catch (err) {
      setError(err.message || "Unable to load shifts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShifts();
  }, [loadShifts]);

  // ==============================
  // STATISTICS
  // ==============================

  const activeShifts = shifts.filter(
    (shift) => shift.status === "Active"
  ).length;

  const nightShifts = shifts.filter((shift) => {
    const startHour = Number(shift.start?.split(":")[0]);
    return startHour >= 20 || startHour < 6;
  }).length;

  const assignedEmployees = shifts.reduce(
    (total, shift) => total + Number(shift.employees || 0),
    0
  );

  // ==============================
  // SEARCH AND FILTER
  // ==============================

  const filteredShifts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return shifts.filter((shift) => {
      const matchesSearch =
        shift.name?.toLowerCase().includes(query) ||
        shift.code?.toLowerCase().includes(query) ||
        shift.shiftId?.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || shift.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [shifts, search, filter]);

  // ==============================
  // OPEN ADD MODAL
  // ==============================

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  // ==============================
  // OPEN EDIT MODAL
  // ==============================

  const openEdit = (shift) => {
    setEditingId(shift.id);

    setForm({
      name: shift.name || "",
      code: shift.code || "",
      start: shift.start || "09:00",
      end: shift.end || "18:00",
      breakTime: String(shift.breakTime ?? 60),
      days: shift.days || "Mon - Fri",
      status: shift.status || "Active"
    });

    setError("");
    setShowModal(true);
  };

  // ==============================
  // SAVE SHIFT
  // ==============================

  const saveShift = async (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const breakTime = Number(form.breakTime);

    if (!name || !code) {
      setError("Please enter shift name and code.");
      return;
    }

    if (!Number.isFinite(breakTime) || breakTime < 0 || breakTime > 480) {
      setError("Break time must be between 0 and 480 minutes.");
      return;
    }

    if (form.start === form.end) {
      setError("Start time and end time cannot be the same.");
      return;
    }

    const duplicateCode = shifts.some(
      (shift) =>
        shift.code?.toLowerCase() === code.toLowerCase() &&
        shift.id !== editingId
    );

    if (duplicateCode) {
      setError("This shift code already exists.");
      return;
    }

    const shiftData = {
      name,
      code,
      start: form.start,
      end: form.end,
      breakTime,
      days: form.days,
      status: form.status
    };

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await updateShift(editingId, shiftData);
      } else {
        await createShift(shiftData);
      }

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadShifts();
    } catch (err) {
      setError(err.message || "Unable to save shift.");
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // DELETE SHIFT
  // ==============================

  const handleDeleteShift = async (id) => {
    const shift = shifts.find((item) => item.id === id);

    if (!shift) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${shift.name}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await deleteShift(id);

      await loadShifts();
    } catch (err) {
      setError(err.message || "Unable to delete shift.");
    } finally {
      setDeletingId(null);
    }
  };

  // ==============================
  // EXPORT CSV
  // ==============================

  const exportCSV = () => {
    const headers = [
      "Shift ID",
      "Shift Name",
      "Code",
      "Start Time",
      "End Time",
      "Break Minutes",
      "Employees",
      "Working Days",
      "Status"
    ];

    const rows = filteredShifts.map((shift) => [
      shift.shiftId || shift.id,
      shift.name,
      shift.code,
      shift.start,
      shift.end,
      shift.breakTime,
      shift.employees,
      shift.days,
      shift.status
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "NEXORA-Shifts.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // ==============================
  // CLOSE MODAL
  // ==============================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  return (
    <div className="shifts-page">

      {/* PAGE HEADING */}

      <div className="shifts-heading">
        <div>
          <h1>Shift Management</h1>
          <p>Create and manage employee working shifts and schedules.</p>
        </div>

        <div className="shifts-actions">
          <button
            className="shifts-export-btn"
            onClick={exportCSV}
            disabled={loading || filteredShifts.length === 0}
          >
            <Download size={17} />
            Export
          </button>

          <button className="shifts-add-btn" onClick={openAdd}>
            <Plus size={18} />
            Add Shift
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && !showModal && (
        <div role="alert">
          {error}
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="shifts-stats">

        <div className="shifts-stat-card">
          <div className="shifts-stat-icon blue">
            <Clock />
          </div>
          <div>
            <p>Total Shifts</p>
            <h2>{loading ? "..." : shifts.length}</h2>
          </div>
        </div>

        <div className="shifts-stat-card">
          <div className="shifts-stat-icon green">
            <Sun />
          </div>
          <div>
            <p>Active Shifts</p>
            <h2>{loading ? "..." : activeShifts}</h2>
          </div>
        </div>

        <div className="shifts-stat-card">
          <div className="shifts-stat-icon purple">
            <Users />
          </div>
          <div>
            <p>Assigned Employees</p>
            <h2>{loading ? "..." : assignedEmployees}</h2>
          </div>
        </div>

        <div className="shifts-stat-card">
          <div className="shifts-stat-icon orange">
            <Moon />
          </div>
          <div>
            <p>Night Shifts</p>
            <h2>{loading ? "..." : nightShifts}</h2>
          </div>
        </div>

      </div>

      {/* SHIFT TABLE */}

      <div className="shifts-table-section">

        <div className="shifts-table-heading">
          <div>
            <h2>All Working Shifts</h2>
            <p>View and manage employee shift schedules.</p>
          </div>

          <div className="shifts-filters">

            <div className="shifts-search">
              <Search size={17} />

              <input
                placeholder="Search shifts..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              type="button"
              title="Refresh shifts"
              onClick={loadShifts}
              disabled={loading}
            >
              <RefreshCw size={17} />
            </button>

          </div>
        </div>

        <div className="shifts-table-wrapper">

          <table className="shifts-table">

            <thead>
              <tr>
                <th>SHIFT NAME</th>
                <th>CODE</th>
                <th>WORKING HOURS</th>
                <th>BREAK</th>
                <th>EMPLOYEES</th>
                <th>WORKING DAYS</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="8" className="shifts-empty">
                    Loading shifts...
                  </td>
                </tr>
              ) : filteredShifts.length === 0 ? (
                <tr>
                  <td colSpan="8" className="shifts-empty">
                    No shifts found. Add your first shift.
                  </td>
                </tr>
              ) : (
                filteredShifts.map((shift) => (

                  <tr key={shift.id}>

                    <td>
                      <div className="shift-name-cell">

                        <div className="shift-avatar">
                          <Clock size={18} />
                        </div>

                        <div>
                          <strong>{shift.name}</strong>
                          <small>{shift.shiftId || shift.id}</small>
                        </div>

                      </div>
                    </td>

                    <td>
                      <span className="shift-code">
                        {shift.code}
                      </span>
                    </td>

                    <td>
                      {formatTime(shift.start)} - {formatTime(shift.end)}
                    </td>

                    <td>{shift.breakTime} min</td>

                    <td>
                      <strong>{shift.employees}</strong>
                    </td>

                    <td>{shift.days}</td>

                    <td>
                      <span
                        className={`shift-status ${shift.status?.toLowerCase()}`}
                      >
                        {shift.status}
                      </span>
                    </td>

                    <td>
                      <div className="shift-row-actions">

                        <button
                          type="button"
                          title="Edit shift"
                          onClick={() => openEdit(shift)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="shift-delete-btn"
                          title="Delete shift"
                          disabled={deletingId === shift.id}
                          onClick={() => handleDeleteShift(shift.id)}
                        >
                          {deletingId === shift.id
                            ? "..."
                            : <Trash2 size={16} />}
                        </button>

                      </div>
                    </td>

                  </tr>

                ))
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (

        <div className="shift-modal-overlay">

          <div className="shift-modal">

            <div className="shift-modal-heading">

              <div>
                <h2>
                  {editingId ? "Edit Shift" : "Create New Shift"}
                </h2>

                <p>Enter working shift details below.</p>
              </div>

              <button
                type="button"
                className="shift-close-btn"
                onClick={closeModal}
                disabled={saving}
              >
                <X />
              </button>

            </div>

            <form onSubmit={saveShift}>

              <label>Shift Name *</label>

              <input
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="General Shift"
                required
                maxLength={100}
              />

              <label>Shift Code *</label>

              <input
                value={form.code}
                onChange={(event) =>
                  setForm({
                    ...form,
                    code: event.target.value.toUpperCase()
                  })
                }
                placeholder="GEN"
                required
                maxLength={20}
              />

              <div className="shift-form-grid">

                <div>
                  <label>Start Time</label>

                  <input
                    type="time"
                    value={form.start}
                    onChange={(event) =>
                      setForm({ ...form, start: event.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label>End Time</label>

                  <input
                    type="time"
                    value={form.end}
                    onChange={(event) =>
                      setForm({ ...form, end: event.target.value })
                    }
                    required
                  />
                </div>

              </div>

              <div className="shift-form-grid">

                <div>
                  <label>Break (minutes)</label>

                  <input
                    type="number"
                    min="0"
                    max="480"
                    value={form.breakTime}
                    onChange={(event) =>
                      setForm({ ...form, breakTime: event.target.value })
                    }
                  />
                </div>

                <div>
                  <label>Employees</label>

                  <input
                    type="number"
                    value={
                      editingId
                        ? shifts.find((shift) => shift.id === editingId)?.employees ?? 0
                        : 0
                    }
                    disabled
                    readOnly
                    title="Employee count is calculated from employee shift assignments."
                  />
                </div>

              </div>

              <label>Working Days</label>

              <select
                value={form.days}
                onChange={(event) =>
                  setForm({ ...form, days: event.target.value })
                }
              >
                <option>Mon - Fri</option>
                <option>Mon - Sat</option>
                <option>Sat - Sun</option>
                <option>All Days</option>
                <option>Flexible</option>
              </select>

              <label>Status</label>

              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value })
                }
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>

              {error && (
                <p role="alert">
                  {error}
                </p>
              )}

              <div className="shift-modal-actions">

                <button
                  type="button"
                  className="shift-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="shifts-add-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Shift"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
