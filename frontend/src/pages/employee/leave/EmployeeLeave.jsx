
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  CalendarDays,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Send,
  X
} from "lucide-react";

import { apiRequest } from "../../../services/api";
import "./Leave.css";

const initialForm = {
  leaveType: "Casual Leave",
  startDate: "",
  endDate: "",
  reason: ""
};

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
  const unique = new Map();

  records.forEach((leave) => {
    if (leave?._id) {
      unique.set(String(leave._id), leave);
    }
  });

  return Array.from(unique.values());
};

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Leave() {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchLeaves = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiRequest("/leaves/my");

      if (!response.success) {
        throw new Error(
          response.message || "Unable to load leave applications."
        );
      }

      setLeaves(
        getUniqueLeaves(
          Array.isArray(response.leaves) ? response.leaves : []
        )
      );
    } catch (err) {
      setError(err.message || "Unable to load your leave applications.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const pending = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const approved = leaves.filter(
    (leave) => leave.status === "Approved"
  ).length;

  const rejected = leaves.filter(
    (leave) => leave.status === "Rejected"
  ).length;

  const approvedDays = leaves
    .filter((leave) => leave.status === "Approved")
    .reduce((sum, leave) => sum + Number(leave.days || 0), 0);

  const sortedLeaves = useMemo(() => {
    return [...leaves].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [leaves]);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const openForm = () => {
    setError("");
    setNotice("");
    setForm(initialForm);
    setShowForm(true);
  };

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setForm(initialForm);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    if (!form.startDate || !form.endDate || !form.reason.trim()) {
      setError("Please complete all leave application fields.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    if (form.reason.trim().length > 500) {
      setError("Reason cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await apiRequest("/leaves", {
        method: "POST",
        body: JSON.stringify({
          leaveType: form.leaveType,
          startDate: form.startDate,
          endDate: form.endDate,
          reason: form.reason.trim()
        })
      });

      if (!response.success) {
        throw new Error(
          response.message || "Unable to submit leave application."
        );
      }

      if (response.leave?._id) {
        setLeaves((previous) =>
          getUniqueLeaves([response.leave, ...previous])
        );
      } else {
        await fetchLeaves(true);
      }

      setForm(initialForm);
      setShowForm(false);
      setNotice(
        "Your leave application has been submitted successfully."
      );
    } catch (err) {
      setError(err.message || "Unable to submit leave application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="leave-page">

      {/* HEADER */}
      <div className="leave-heading">
        <div>
          <h1>My Leave</h1>
          <p>
            Apply for leave and track your leave applications.
          </p>
        </div>

        <div className="leave-heading-actions">
          <button
            type="button"
            className="leave-export-btn"
            onClick={() => fetchLeaves(true)}
            disabled={refreshing}
          >
            <RefreshCw size={17} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="leave-add-btn"
            onClick={openForm}
          >
            <Plus size={18} />
            Apply Leave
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
            <p>Total Applications</p>
            <h2>{leaves.length}</h2>
            <span>Your leave requests</span>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending</p>
            <h2>{pending}</h2>
            <span>Awaiting review</span>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Approved</p>
            <h2>{approved}</h2>
            <span>Approved applications</span>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <p>Rejected</p>
            <h2>{rejected}</h2>
            <span>Rejected applications</span>
          </div>
        </div>

      </div>

      {/* LEAVE SUMMARY */}
      <div className="leave-summary-panel">
        <div className="leave-summary-title">
          <div>
            <h3>Leave Summary</h3>
            <p>Your current leave application overview.</p>
          </div>

          <div className="leave-summary-total">
            <CalendarDays size={19} />
            <span>{approvedDays} approved leave days</span>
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

      {/* NOTIFICATIONS */}
      {notice && (
        <div className="leave-notice">
          <CheckCircle size={16} />
          {notice}
          <button
            type="button"
            onClick={() => setNotice("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="leave-notice">
          <XCircle size={16} />
          {error}
          <button
            type="button"
            onClick={() => setError("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* APPLICATION HISTORY */}
      <div className="leave-table-panel">

        <div className="leave-table-heading">
          <div>
            <h3>My Leave Applications</h3>
            <p>
              View the status and details of your applications.
            </p>
          </div>
        </div>

        <div className="leave-table-wrapper">
          <table className="leave-table">

            <thead>
              <tr>
                <th>LEAVE TYPE</th>
                <th>LEAVE PERIOD</th>
                <th>DAYS</th>
                <th>REASON</th>
                <th>STATUS</th>
                <th>REVIEW COMMENT</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="leave-empty">
                    Loading your leave applications...
                  </td>
                </tr>
              ) : sortedLeaves.length === 0 ? (
                <tr>
                  <td colSpan="6" className="leave-empty">
                    You have not submitted any leave applications yet.
                  </td>
                </tr>
              ) : (
                sortedLeaves.map((leave) => (
                  <tr key={leave._id}>

                    <td>
                      <strong>{leave.leaveType}</strong>
                    </td>

                    <td>
                      <div className="leave-period">
                        <strong>
                          {formatDate(leave.startDate)}
                        </strong>
                        <span>
                          to {formatDate(leave.endDate)}
                        </span>
                      </div>
                    </td>

                    <td>
                      {leave.days}{" "}
                      {leave.days === 1 ? "day" : "days"}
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

                    <td className="leave-reason">
                      {leave.reviewComment || "--"}
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        <div className="leave-table-footer">
          Showing {sortedLeaves.length} leave applications
        </div>

      </div>

      {/* APPLY LEAVE MODAL */}
      {showForm && (
        <div
          className="leave-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <div
            className="leave-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-modal-title"
          >

            <div className="leave-modal-heading">
              <div>
                <h2 id="leave-modal-title">Apply for Leave</h2>
                <p>
                  Complete the details below to submit your request.
                </p>
              </div>

              <button
                type="button"
                className="leave-modal-close"
                onClick={closeForm}
                disabled={submitting}
                aria-label="Close leave form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="leave-form-grid">

                <label>
                  Leave Type
                  <select
                    value={form.leaveType}
                    onChange={(event) =>
                      updateForm("leaveType", event.target.value)
                    }
                    required
                  >
                    <option value="Casual Leave">Casual Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Earned Leave">Earned Leave</option>
                    <option value="Unpaid Leave">Unpaid Leave</option>
                  </select>
                </label>

                <label>
                  From Date
                  <input
                    type="date"
                    required
                    min={getToday()}
                    value={form.startDate}
                    onChange={(event) => {
                      const selectedDate = event.target.value;

                      setForm((previous) => ({
                        ...previous,
                        startDate: selectedDate,
                        endDate:
                          previous.endDate &&
                          selectedDate > previous.endDate
                            ? ""
                            : previous.endDate
                      }));
                    }}
                  />
                </label>

                <label>
                  To Date
                  <input
                    type="date"
                    required
                    min={form.startDate || getToday()}
                    value={form.endDate}
                    onChange={(event) =>
                      updateForm("endDate", event.target.value)
                    }
                  />
                </label>

                <label className="leave-full-width">
                  Reason for Leave
                  <textarea
                    required
                    rows="4"
                    maxLength="500"
                    value={form.reason}
                    onChange={(event) =>
                      updateForm("reason", event.target.value)
                    }
                    placeholder="Explain why you need leave..."
                  />
                  <small>
                    {form.reason.length}/500 characters
                  </small>
                </label>

              </div>

              <div className="leave-form-footer">

                <button
                  type="button"
                  className="leave-cancel-btn"
                  onClick={closeForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="leave-submit-btn"
                  disabled={submitting}
                >
                  <Send size={16} />
                  {submitting
                    ? "Submitting..."
                    : "Submit Application"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
