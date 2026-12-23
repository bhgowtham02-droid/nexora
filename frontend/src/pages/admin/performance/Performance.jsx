
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  TrendingUp,
  Users,
  Target,
  Award,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Download,
  Star,
  RefreshCw
} from "lucide-react";

import {
  getAllPerformance,
  getEmployees,
  createPerformance,
  updatePerformance,
  deletePerformance
} from "../../../services/api";

import "./Performance.css";

const emptyForm = {
  employeeId: "",
  reviewPeriod: "Q4 2026",
  reviewDate: new Date().toISOString().split("T")[0],
  rating: "3",
  goals: "",
  achievements: "",
  strengths: "",
  improvements: "",
  comments: "",
  status: "Completed"
};

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.performances)) return response.performances;
  if (Array.isArray(response?.employees)) return response.employees;
  return [];
};

export default function Performance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ==================================
  // LOAD PERFORMANCE AND EMPLOYEES
  // ==================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [performanceResponse, employeeResponse] =
        await Promise.all([
          getAllPerformance(),
          getEmployees()
        ]);

      setRecords(getList(performanceResponse));
      setEmployees(getList(employeeResponse));

    } catch (err) {
      setError(err.message || "Unable to load performance records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ==================================
  // EMPLOYEE INFORMATION
  // ==================================

  const getEmployeeName = (record) => {
    if (record.employee && typeof record.employee === "object") {
      return record.employee.name || "Unknown Employee";
    }

    return "Unknown Employee";
  };

  const getEmployeeCode = (record) => {
    if (record.employee && typeof record.employee === "object") {
      return record.employee.employeeId || "N/A";
    }

    return "N/A";
  };

  const getDepartment = (record) => {
    if (record.employee && typeof record.employee === "object") {
      return record.employee.department || "N/A";
    }

    return "N/A";
  };

  // ==================================
  // STATISTICS
  // ==================================

  const averageRating = records.length
    ? (
        records.reduce(
          (sum, record) => sum + Number(record.rating || 0),
          0
        ) / records.length
      ).toFixed(1)
    : "0.0";

  const completedReviews = records.filter(
    record => record.status === "Completed"
  ).length;

  const draftReviews = records.filter(
    record => record.status === "Draft"
  ).length;

  const topPerformer = useMemo(() => {
    if (!records.length) return null;

    return [...records].sort(
      (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
    )[0];
  }, [records]);

  // ==================================
  // SEARCH AND FILTER
  // ==================================

  const filteredRecords = records.filter(record => {
    const query = search.toLowerCase();

    const name = getEmployeeName(record).toLowerCase();
    const employeeCode = getEmployeeCode(record).toLowerCase();
    const department = getDepartment(record).toLowerCase();

    const matchesSearch =
      name.includes(query) ||
      employeeCode.includes(query) ||
      department.includes(query);

    const matchesFilter =
      filter === "All" || record.status === filter;

    return matchesSearch && matchesFilter;
  });

  // ==================================
  // OPEN ADD MODAL
  // ==================================

  const openAdd = () => {
    setEditingId(null);

    setForm({
      ...emptyForm,
      employeeId: ""
    });

    setError("");
    setShowModal(true);
  };

  // ==================================
  // OPEN EDIT MODAL
  // ==================================

  const openEdit = (record) => {
    setEditingId(record._id);

    setForm({
      employeeId:
        typeof record.employee === "object"
          ? record.employee?._id || ""
          : record.employee || "",

      reviewPeriod: record.reviewPeriod || "Q4 2026",

      reviewDate: record.reviewDate
        ? new Date(record.reviewDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],

      rating: String(record.rating ?? 3),

      goals: record.goals || "",
      achievements: record.achievements || "",
      strengths: record.strengths || "",
      improvements: record.improvements || "",
      comments: record.comments || "",

      status: record.status || "Completed"
    });

    setError("");
    setShowModal(true);
  };

  // ==================================
  // SAVE PERFORMANCE REVIEW
  // ==================================

  const saveRecord = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.employeeId) {
      setError("Please select an employee.");
      return;
    }

    const rating = Number(form.rating);

    if (rating < 1 || rating > 5) {
      setError("Rating must be between 1 and 5.");
      return;
    }

    if (!form.reviewPeriod.trim() || !form.reviewDate) {
      setError("Review period and review date are required.");
      return;
    }

    const performanceData = {
      employeeId: form.employeeId,
      reviewPeriod: form.reviewPeriod.trim(),
      reviewDate: form.reviewDate,
      rating,
      goals: form.goals.trim(),
      achievements: form.achievements.trim(),
      strengths: form.strengths.trim(),
      improvements: form.improvements.trim(),
      comments: form.comments.trim(),
      status: form.status
    };

    try {
      setSaving(true);

      if (editingId) {
        await updatePerformance(editingId, performanceData);
      } else {
        await createPerformance(performanceData);
      }

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadData();

    } catch (err) {
      setError(err.message || "Unable to save performance review.");
    } finally {
      setSaving(false);
    }
  };

  // ==================================
  // DELETE PERFORMANCE REVIEW
  // ==================================

  const deleteRecord = async (id) => {
    const record = records.find(item => item._id === id);

    const name = record
      ? getEmployeeName(record)
      : "this employee";

    if (!window.confirm(`Delete performance review for ${name}?`)) {
      return;
    }

    try {
      setError("");

      await deletePerformance(id);

      await loadData();

    } catch (err) {
      setError(err.message || "Unable to delete performance review.");
    }
  };

  // ==================================
  // EXPORT CSV
  // ==================================

  const exportCSV = () => {
    const headers = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Rating",
      "Review Period",
      "Review Date",
      "Status",
      "Achievements",
      "Strengths",
      "Improvements",
      "Comments"
    ];

    const rows = filteredRecords.map(record => [
      getEmployeeCode(record),
      getEmployeeName(record),
      getDepartment(record),
      record.rating,
      record.reviewPeriod,
      record.reviewDate
        ? new Date(record.reviewDate).toLocaleDateString()
        : "",
      record.status,
      record.achievements,
      record.strengths,
      record.improvements,
      record.comments
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row
          .map(value =>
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
    link.download = "NEXORA-Performance-Report.csv";

    link.click();

    URL.revokeObjectURL(url);
  };

  // ==================================
  // CLOSE MODAL
  // ==================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  // ==================================
  // UI
  // ==================================

  return (
    <div className="performance-page">

      {/* PAGE HEADING */}

      <div className="performance-heading">

        <div>
          <h1>Performance Management</h1>
          <p>
            Monitor employee performance, goals and review progress.
          </p>
        </div>

        <div className="performance-actions">

          <button
            className="performance-export-btn"
            onClick={exportCSV}
            disabled={loading || records.length === 0}
          >
            <Download size={17} />
            Export Report
          </button>

          <button
            className="performance-add-btn"
            onClick={openAdd}
          >
            <Plus size={18} />
            Add Review
          </button>

        </div>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "8px",
            background: "#fee2e2",
            color: "#b91c1c",
            fontSize: "14px"
          }}
        >
          {error}
        </div>
      )}

      {/* STATISTICS */}

      <div className="performance-stats">

        <div className="performance-stat-card">

          <div className="performance-stat-icon blue">
            <Users />
          </div>

          <div>
            <p>Employees Reviewed</p>
            <h2>{records.length}</h2>
          </div>

        </div>

        <div className="performance-stat-card">

          <div className="performance-stat-icon green">
            <Star />
          </div>

          <div>
            <p>Average Rating</p>
            <h2>{averageRating} / 5</h2>
          </div>

        </div>

        <div className="performance-stat-card">

          <div className="performance-stat-icon purple">
            <Target />
          </div>

          <div>
            <p>Completed Reviews</p>
            <h2>{completedReviews}</h2>
          </div>

        </div>

        <div className="performance-stat-card">

          <div className="performance-stat-icon orange">
            <Award />
          </div>

          <div>
            <p>Draft Reviews</p>
            <h2>{draftReviews}</h2>
          </div>

        </div>

      </div>

      {/* OVERVIEW */}

      <div className="performance-overview">

        <div className="performance-overview-card">

          <div className="performance-overview-top">

            <div>
              <h2>Review Completion Overview</h2>
              <p>Overall employee review progress</p>
            </div>

            <Target size={23} />

          </div>

          <div className="performance-progress-info">

            <strong>
              {records.length
                ? Math.round(
                    (completedReviews / records.length) * 100
                  )
                : 0}%
            </strong>

            <span>
              {completedReviews} of {records.length} reviews completed
            </span>

          </div>

          <div className="performance-progress-track">

            <div
              className="performance-progress-fill"
              style={{
                width: `${
                  records.length
                    ? (completedReviews / records.length) * 100
                    : 0
                }%`
              }}
            />

          </div>

          <div className="performance-review-summary">

            <span>
              <i className="completed-dot" />
              Completed Reviews: {completedReviews}
            </span>

            <span>
              <i className="pending-dot" />
              Draft Reviews: {draftReviews}
            </span>

          </div>

        </div>

        <div className="performance-overview-card">

          <div className="performance-overview-top">

            <div>
              <h2>Performance Highlights</h2>
              <p>Current review statistics</p>
            </div>

            <TrendingUp size={23} />

          </div>

          <div className="performance-highlight-list">

            <div>
              <span>Top Performer</span>

              <strong>
                {topPerformer
                  ? getEmployeeName(topPerformer)
                  : "No records"}
              </strong>
            </div>

            <div>
              <span>Highest Rating</span>

              <strong>
                {topPerformer
                  ? `${Number(topPerformer.rating).toFixed(1)} / 5`
                  : "N/A"}
              </strong>
            </div>

            <div>
              <span>Completed Reviews</span>

              <strong>{completedReviews} reviews</strong>
            </div>

          </div>

        </div>

      </div>

      {/* PERFORMANCE TABLE */}

      <div className="performance-table-section">

        <div className="performance-table-heading">

          <div>
            <h2>Employee Performance Records</h2>
            <p>
              Review employee ratings and performance feedback.
            </p>
          </div>

          <div className="performance-filters">

            <div className="performance-search">

              <Search size={17} />

              <input
                placeholder="Search employee..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

            </div>

            <select
              value={filter}
              onChange={event => setFilter(event.target.value)}
            >
              <option value="All">All Reviews</option>
              <option value="Completed">Completed</option>
              <option value="Draft">Draft</option>
            </select>

            <button
              type="button"
              onClick={loadData}
              title="Refresh performance records"
              disabled={loading}
            >
              <RefreshCw size={17} />
            </button>

          </div>

        </div>

        <div className="performance-table-wrapper">

          <table className="performance-table">

            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>DEPARTMENT</th>
                <th>RATING</th>
                <th>REVIEW PERIOD</th>
                <th>REVIEW DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="7" className="performance-empty">
                    Loading performance records...
                  </td>
                </tr>

              ) : filteredRecords.length > 0 ? (

                filteredRecords.map(record => {

                  const employeeName = getEmployeeName(record);

                  return (
                    <tr key={record._id}>

                      <td>

                        <div className="performance-employee">

                          <div className="performance-avatar">
                            {employeeName.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{employeeName}</strong>
                            <small>{getEmployeeCode(record)}</small>
                          </div>

                        </div>

                      </td>

                      <td>{getDepartment(record)}</td>

                      <td>

                        <span className="performance-rating">

                          <Star
                            size={15}
                            fill="#f59e0b"
                            color="#f59e0b"
                          />

                          {Number(record.rating).toFixed(1)}

                        </span>

                      </td>

                      <td>{record.reviewPeriod}</td>

                      <td>
                        {record.reviewDate
                          ? new Date(record.reviewDate).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td>

                        <span
                          className={`performance-status ${
                            (record.status || "Draft").toLowerCase()
                          }`}
                        >
                          {record.status || "Draft"}
                        </span>

                      </td>

                      <td>

                        <div className="performance-row-actions">

                          <button
                            title="Edit review"
                            onClick={() => openEdit(record)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="performance-delete-btn"
                            title="Delete review"
                            onClick={() => deleteRecord(record._id)}
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>

                      </td>

                    </tr>
                  );

                })

              ) : (

                <tr>
                  <td colSpan="7" className="performance-empty">
                    No performance records found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (

        <div className="performance-modal-overlay">

          <div className="performance-modal">

            <div className="performance-modal-heading">

              <div>
                <h2>
                  {editingId
                    ? "Edit Performance Review"
                    : "Add Performance Review"}
                </h2>

                <p>Enter employee performance details.</p>
              </div>

              <button
                type="button"
                className="performance-close-btn"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={saveRecord}>

              <label>Employee *</label>

              <select
                value={form.employeeId}
                onChange={event =>
                  setForm({
                    ...form,
                    employeeId: event.target.value
                  })
                }
                required
                disabled={saving || Boolean(editingId)}
              >

                <option value="">Select Employee</option>

                {employees.map(employee => (

                  <option
                    key={employee._id}
                    value={employee._id}
                  >
                    {employee.name} ({employee.employeeId})
                  </option>

                ))}

              </select>

              <label>Review Period *</label>

              <input
                type="text"
                placeholder="Example: Q4 2026"
                value={form.reviewPeriod}
                onChange={event =>
                  setForm({
                    ...form,
                    reviewPeriod: event.target.value
                  })
                }
                required
                disabled={saving}
              />

              <label>Review Date *</label>

              <input
                type="date"
                value={form.reviewDate}
                onChange={event =>
                  setForm({
                    ...form,
                    reviewDate: event.target.value
                  })
                }
                required
                disabled={saving}
              />

              <label>Rating (1-5) *</label>

              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={event =>
                  setForm({
                    ...form,
                    rating: event.target.value
                  })
                }
                required
                disabled={saving}
              />

              <label>Goals</label>

              <textarea
                rows="2"
                placeholder="Employee goals for this review period"
                value={form.goals}
                onChange={event =>
                  setForm({
                    ...form,
                    goals: event.target.value
                  })
                }
                disabled={saving}
              />

              <label>Achievements</label>

              <textarea
                rows="2"
                placeholder="Employee achievements"
                value={form.achievements}
                onChange={event =>
                  setForm({
                    ...form,
                    achievements: event.target.value
                  })
                }
                disabled={saving}
              />

              <label>Strengths</label>

              <textarea
                rows="2"
                placeholder="Employee strengths"
                value={form.strengths}
                onChange={event =>
                  setForm({
                    ...form,
                    strengths: event.target.value
                  })
                }
                disabled={saving}
              />

              <label>Areas for Improvement</label>

              <textarea
                rows="2"
                placeholder="Areas where the employee can improve"
                value={form.improvements}
                onChange={event =>
                  setForm({
                    ...form,
                    improvements: event.target.value
                  })
                }
                disabled={saving}
              />

              <label>Manager Comments</label>

              <textarea
                rows="3"
                maxLength="1000"
                placeholder="Enter review comments"
                value={form.comments}
                onChange={event =>
                  setForm({
                    ...form,
                    comments: event.target.value
                  })
                }
                disabled={saving}
              />

              <label>Review Status</label>

              <select
                value={form.status}
                onChange={event =>
                  setForm({
                    ...form,
                    status: event.target.value
                  })
                }
                disabled={saving}
              >
                <option value="Draft">Draft</option>
                <option value="Completed">Completed</option>
              </select>

              <div className="performance-modal-actions">

                <button
                  type="button"
                  className="performance-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="performance-add-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Review"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
