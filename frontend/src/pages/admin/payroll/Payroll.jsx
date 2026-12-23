
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Users,
  IndianRupee,
  TrendingUp,
  Search,
  Download,
  Plus,
  X,
  RefreshCw
} from "lucide-react";

import {
  getAllPayroll,
  getEmployees,
  createPayroll,
  updatePaymentStatus
} from "../../../services/api";

import "./Payroll.css";

const currentDate = new Date();

const initialForm = {
  employeeId: "",
  month: String(currentDate.getMonth() + 1),
  year: String(currentDate.getFullYear()),
  basicSalary: "",
  allowances: "0",
  deductions: "0",
  paymentMethod: "Bank Transfer",
  remarks: ""
};

export default function Payroll() {
  const [payroll, setPayroll] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const money = amount =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);

  // LOAD PAYROLL AND EMPLOYEES
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [payrollResponse, employeeResponse] = await Promise.all([
        getAllPayroll(),
        getEmployees()
      ]);

      setPayroll(payrollResponse.payroll || []);
      setEmployees(employeeResponse.employees || []);

    } catch (err) {
      setError(err.message || "Unable to load payroll information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // CALCULATE TOTALS
  const totalSalary = useMemo(
    () => payroll.reduce((sum, item) => sum + Number(item.netSalary || 0), 0),
    [payroll]
  );

  const paidCount = payroll.filter(
    item => item.paymentStatus === "Paid"
  ).length;

  const pendingCount = payroll.filter(
    item => item.paymentStatus === "Pending"
  ).length;

  const totalEmployees = new Set(
    payroll.map(item => item.employee?._id).filter(Boolean)
  ).size;

  // SEARCH AND FILTER
  const filteredPayroll = useMemo(() => {
    return payroll.filter(item => {
      const employee = item.employee || {};

      const matchesSearch =
        (employee.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (employee.employeeId || "").toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.paymentStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [payroll, search, filter]);

  // HANDLE EMPLOYEE SELECTION
  const handleEmployeeChange = event => {
    const employeeId = event.target.value;

    const selectedEmployee = employees.find(
      employee => employee._id === employeeId
    );

    setForm(previous => ({
      ...previous,
      employeeId,
      basicSalary: selectedEmployee?.salary
        ? String(selectedEmployee.salary)
        : ""
    }));
  };

  // CREATE PAYROLL
  const handleSubmit = async event => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!form.employeeId) {
        throw new Error("Please select an employee.");
      }

      const basicSalary = Number(form.basicSalary);
      const allowances = Number(form.allowances);
      const deductions = Number(form.deductions);

      if (
        !Number.isFinite(basicSalary) ||
        !Number.isFinite(allowances) ||
        !Number.isFinite(deductions) ||
        basicSalary < 0 ||
        allowances < 0 ||
        deductions < 0
      ) {
        throw new Error("Please enter valid salary amounts.");
      }

      if (deductions > basicSalary + allowances) {
        throw new Error("Deductions cannot exceed gross salary.");
      }

      const payload = {
        employeeId: form.employeeId,
        month: Number(form.month),
        year: Number(form.year),
        basicSalary,
        allowances,
        deductions,
        paymentMethod: form.paymentMethod,
        remarks: form.remarks
      };

      const response = await createPayroll(payload);

      setPayroll(previous => [
        response.payroll,
        ...previous
      ]);

      setSuccess("Payroll record created successfully.");

      setForm(initialForm);
      setShowModal(false);

    } catch (err) {
      setError(err.message || "Unable to create payroll.");
    } finally {
      setSaving(false);
    }
  };

  // UPDATE PAYMENT STATUS
  const handleStatusUpdate = async (item, status) => {
    try {
      setUpdatingId(item._id);
      setError("");
      setSuccess("");

      const payload = {
        paymentStatus: status,
        ...(status === "Paid"
          ? { paymentDate: new Date().toISOString() }
          : {})
      };

      const response = await updatePaymentStatus(
        item._id,
        status,
        payload.paymentDate
      );

      setPayroll(previous =>
        previous.map(record =>
          record._id === item._id
            ? response.payroll
            : record
        )
      );

      setSuccess(`Payment marked as ${status}.`);

    } catch (err) {
      setError(err.message || "Unable to update payment status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // EXPORT CSV
  const exportCSV = () => {
    const headers = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Month",
      "Year",
      "Basic Salary",
      "Allowances",
      "Deductions",
      "Gross Salary",
      "Net Salary",
      "Payment Status"
    ];

    const rows = filteredPayroll.map(item => [
      item.employee?.employeeId || "",
      item.employee?.name || "",
      item.employee?.department || "",
      item.month,
      item.year,
      item.basicSalary,
      item.allowances,
      item.deductions,
      item.grossSalary,
      item.netSalary,
      item.paymentStatus
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "NEXORA-Payroll.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const getMonthName = month =>
    new Date(2000, Number(month) - 1, 1).toLocaleString("en-IN", {
      month: "long"
    });

  return (
    <div className="payroll-page">

      {/* HEADER */}
      <div className="payroll-heading">
        <div>
          <h1>Payroll Management</h1>
          <p>Manage employee salaries, bonuses and monthly payments.</p>
        </div>

        <div className="payroll-actions">
          <button
            className="payroll-export-btn"
            onClick={exportCSV}
            disabled={payroll.length === 0}
          >
            <Download size={17} /> Export
          </button>

          <button
            className="payroll-add-btn"
            onClick={() => {
              setError("");
              setSuccess("");
              setForm(initialForm);
              setShowModal(true);
            }}
          >
            <Plus size={18} /> Add Payroll
          </button>
        </div>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="payroll-message error">
          {error}
        </div>
      )}

      {success && (
        <div className="payroll-message success">
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="payroll-stats">

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon blue">
            <Wallet />
          </div>
          <div>
            <p>Total Net Payroll</p>
            <h2>{money(totalSalary)}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon green">
            <Users />
          </div>
          <div>
            <p>Total Employees</p>
            <h2>{totalEmployees}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon purple">
            <TrendingUp />
          </div>
          <div>
            <p>Paid Records</p>
            <h2>{paidCount}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon orange">
            <IndianRupee />
          </div>
          <div>
            <p>Pending Payments</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

      </div>

      {/* PAYROLL TABLE */}
      <div className="payroll-table-section">

        <div className="payroll-table-heading">
          <div>
            <h2>Employee Salary Details</h2>
            <p>View and manage monthly payroll records.</p>
          </div>

          <div className="payroll-filters">

            <div className="payroll-search">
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
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <button
              className="payroll-export-btn"
              onClick={loadData}
              disabled={loading}
              title="Refresh payroll"
            >
              <RefreshCw size={16} />
            </button>

          </div>
        </div>

        <div className="payroll-table-wrapper">

          <table className="payroll-table">

            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>DEPARTMENT</th>
                <th>MONTH</th>
                <th>BASIC SALARY</th>
                <th>ALLOWANCES</th>
                <th>DEDUCTIONS</th>
                <th>NET SALARY</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="9" className="payroll-empty">
                    Loading payroll records...
                  </td>
                </tr>
              ) : filteredPayroll.length === 0 ? (
                <tr>
                  <td colSpan="9" className="payroll-empty">
                    No payroll records found.
                  </td>
                </tr>
              ) : (
                filteredPayroll.map(item => (
                  <tr key={item._id}>

                    <td>
                      <strong>{item.employee?.name || "Unknown Employee"}</strong>
                      <small>{item.employee?.employeeId || "N/A"}</small>
                    </td>

                    <td>{item.employee?.department || "N/A"}</td>

                    <td>
                      {getMonthName(item.month)} {item.year}
                    </td>

                    <td>{money(item.basicSalary)}</td>

                    <td className="payroll-positive">
                      {money(item.allowances)}
                    </td>

                    <td className="payroll-negative">
                      {money(item.deductions)}
                    </td>

                    <td>
                      <strong>{money(item.netSalary)}</strong>
                    </td>

                    <td>
                      <span
                        className={`payroll-status ${String(
                          item.paymentStatus
                        ).toLowerCase()}`}
                      >
                        {item.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <button
                        className="payroll-status-btn"
                        disabled={updatingId === item._id}
                        onClick={() =>
                          handleStatusUpdate(
                            item,
                            item.paymentStatus === "Paid"
                              ? "Pending"
                              : "Paid"
                          )
                        }
                      >
                        {updatingId === item._id
                          ? "Updating..."
                          : item.paymentStatus === "Paid"
                            ? "Mark Pending"
                            : "Mark Paid"}
                      </button>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* ADD PAYROLL MODAL */}
      {showModal && (
        <div
          className="payroll-modal-overlay"
          onClick={event => {
            if (event.target === event.currentTarget && !saving) {
              setShowModal(false);
            }
          }}
        >

          <div className="payroll-modal">

            <div className="payroll-modal-heading">
              <div>
                <h2>Add Payroll Record</h2>
                <p>Enter employee monthly salary details.</p>
              </div>

              <button
                type="button"
                className="payroll-close-btn"
                onClick={() => setShowModal(false)}
                disabled={saving}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Employee *</label>

              <select
                value={form.employeeId}
                onChange={handleEmployeeChange}
                required
              >
                <option value="">Select Employee</option>

                {employees
                  .filter(employee => employee.status === "Active")
                  .map(employee => (
                    <option
                      key={employee._id}
                      value={employee._id}
                    >
                      {employee.employeeId} - {employee.name}
                    </option>
                  ))}
              </select>

              <label>Payroll Month *</label>

              <select
                value={form.month}
                onChange={event =>
                  setForm({ ...form, month: event.target.value })
                }
                required
              >
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {getMonthName(index + 1)}
                  </option>
                ))}
              </select>

              <label>Payroll Year *</label>

              <input
                type="number"
                min="2000"
                value={form.year}
                onChange={event =>
                  setForm({ ...form, year: event.target.value })
                }
                required
              />

              <label>Basic Salary (₹) *</label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.basicSalary}
                onChange={event =>
                  setForm({ ...form, basicSalary: event.target.value })
                }
                required
              />

              <label>Allowances (₹)</label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.allowances}
                onChange={event =>
                  setForm({ ...form, allowances: event.target.value })
                }
              />

              <label>Deductions (₹)</label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.deductions}
                onChange={event =>
                  setForm({ ...form, deductions: event.target.value })
                }
              />

              <label>Payment Method</label>

              <select
                value={form.paymentMethod}
                onChange={event =>
                  setForm({ ...form, paymentMethod: event.target.value })
                }
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
              </select>

              <label>Remarks</label>

              <textarea
                value={form.remarks}
                onChange={event =>
                  setForm({ ...form, remarks: event.target.value })
                }
                placeholder="Optional payroll remarks"
                maxLength={500}
              />

              <button
                className="payroll-add-btn payroll-submit-btn"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Payroll"}
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
