
import React, { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Mail,
  Phone,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
  RefreshCw
} from "lucide-react";

import {
  getEmployees,
  getDepartments,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from "../../../services/api";

import "./Employees.css";

const emptyForm = {
  employeeId: "",
  name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  employmentType: "Full-Time",
  joiningDate: "",
  salary: 0,
  status: "Active",
  temporaryPassword: ""
};

const formatDateForInput = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toISOString().slice(0, 10);
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD EMPLOYEES AND DEPARTMENTS
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [employeeResponse, departmentResponse] =
        await Promise.all([
          getEmployees(),
          getDepartments()
        ]);

      setEmployees(employeeResponse.employees || []);
      setDepartments(departmentResponse.departments || []);

    } catch (err) {
      setError(err.message || "Unable to load employee information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // GENERATE A RANDOM TEMPORARY PASSWORD
  const generateTemporaryPassword = () => {
    const characters =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$!";

    const randomValues = new Uint32Array(12);
    window.crypto.getRandomValues(randomValues);

    const generatedPassword = Array.from(randomValues)
      .map((value) => characters[value % characters.length])
      .join("");

    setForm((previous) => ({
      ...previous,
      temporaryPassword: generatedPassword
    }));

    setShowTemporaryPassword(true);
  };

  // SEARCH AND FILTER
  const filteredEmployees = employees.filter((employee) => {
    const term = search.toLowerCase();

    const matchesSearch =
      (employee.name || "").toLowerCase().includes(term) ||
      (employee.employeeId || "").toLowerCase().includes(term) ||
      (employee.email || "").toLowerCase().includes(term);

    const matchesDepartment =
      department === "All" ||
      employee.department === department;

    const matchesStatus =
      status === "All" ||
      employee.status === status;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);

    setForm({
      ...emptyForm,
      department: departments[0]?.name || ""
    });

    setShowTemporaryPassword(false);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (employee) => {
    setEditingId(employee._id);

    setForm({
      employeeId: employee.employeeId || "",
      name: employee.name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      department: employee.department || "",
      designation: employee.designation || "",
      employmentType: employee.employmentType || "Full-Time",
      joiningDate: formatDateForInput(employee.joiningDate),
      salary: employee.salary ?? 0,
      status: employee.status || "Active",
      temporaryPassword: ""
    });

    setShowTemporaryPassword(false);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // SAVE OR UPDATE EMPLOYEE
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!editingId && form.temporaryPassword.trim().length < 8) {
        setError("Temporary password must contain at least 8 characters.");
        setSaving(false);
        return;
      }

      const employeeData = {
        employeeId: form.employeeId.trim().toUpperCase(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        department: form.department,
        designation: form.designation.trim(),
        salary: Number(form.salary),
        joiningDate: form.joiningDate,
        employmentType: form.employmentType,
        status: form.status
      };

      if (editingId) {
        await updateEmployee(editingId, employeeData);

        setSuccess("Employee updated successfully.");

      } else {
        await createEmployee({
          ...employeeData,
          temporaryPassword: form.temporaryPassword
        });

        setSuccess(
          `Employee created successfully. Temporary password: ${form.temporaryPassword}. Share it securely with the employee.`
        );
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      setShowTemporaryPassword(false);

      await loadData();

    } catch (err) {
      setError(err.message || "Unable to save employee.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE EMPLOYEE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteEmployee(id);

      setSuccess("Employee deleted successfully.");

      await loadData();

    } catch (err) {
      setError(err.message || "Unable to delete employee.");
    }
  };

  const activeCount = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  const inactiveCount = employees.filter(
    (employee) => employee.status === "Inactive"
  ).length;

  return (
    <div className="employees-page">

      {/* PAGE HEADER */}
      <div className="employees-heading">
        <div>
          <h1>Employee Management</h1>
          <p>Manage your organisation's employee information.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={openAddForm}
        >
          <UserPlus size={18} />
          Add Employee
        </button>
      </div>

      {/* SUCCESS AND ERROR MESSAGES */}
      {error && !showForm && (
        <div style={{
          padding: "12px 16px",
          marginBottom: "16px",
          borderRadius: "8px",
          background: "#fee2e2",
          color: "#b91c1c"
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          padding: "12px 16px",
          marginBottom: "16px",
          borderRadius: "8px",
          background: "#dcfce7",
          color: "#166534",
          lineHeight: "1.6"
        }}>
          {success}
        </div>
      )}

      {/* EMPLOYEE STATISTICS */}
      <div className="employee-stats">

        <div className="employee-stat-card">
          <div className="employee-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <p>Total Employees</p>
            <h2>{employees.length}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon green">
            <Users size={22} />
          </div>
          <div>
            <p>Active Employees</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon orange">
            <Users size={22} />
          </div>
          <div>
            <p>Inactive Employees</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

      </div>

      {/* EMPLOYEE TABLE */}
      <div className="employees-table-panel">

        <div className="employees-table-heading">
          <div>
            <h3>All Employees</h3>
            <p>Employee directory and information</p>
          </div>

          <div className="employee-filters">

            <div className="employee-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search employees..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
            >
              <option value="All">All Departments</option>

              {departments.map((item) => (
                <option key={item._id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>
        </div>

        <div className="employees-table-wrapper">

          <table className="employees-table">

            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>CONTACT</th>
                <th>DEPARTMENT</th>
                <th>POSITION</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6" className="employee-empty">
                    Loading employees from database...
                  </td>
                </tr>
              ) : filteredEmployees.length > 0 ? (

                filteredEmployees.map((employee) => (
                  <tr key={employee._id}>

                    <td>
                      <div className="employee-name-cell">

                        <div className="employee-avatar">
                          {(employee.name || "E").charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{employee.name}</strong>
                          <span>{employee.employeeId}</span>
                        </div>

                      </div>
                    </td>

                    <td>
                      <div className="employee-contact">

                        <span>
                          <Mail size={13} />
                          {employee.email}
                        </span>

                        <span>
                          <Phone size={13} />
                          {employee.phone}
                        </span>

                      </div>
                    </td>

                    <td>{employee.department}</td>

                    <td>{employee.designation}</td>

                    <td>
                      <span
                        className={`employee-status ${
                          employee.status === "Active"
                            ? "active"
                            : "leave"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    <td>
                      <div className="employee-actions">

                        <button
                          title="Edit"
                          onClick={() => openEditForm(employee)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => handleDelete(employee._id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan="6" className="employee-empty">
                    No employees found in the database.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        <div className="employees-table-footer">
          Showing {loading ? 0 : filteredEmployees.length} of {employees.length} employees
        </div>

      </div>

      {/* ADD / EDIT EMPLOYEE MODAL */}
      {showForm && (

        <div className="employee-modal-overlay">

          <div className="employee-modal">

            <div className="employee-modal-heading">

              <div>
                <h2>
                  {editingId ? "Edit Employee" : "Add New Employee"}
                </h2>

                <p>Enter employee information below.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={20} />
              </button>

            </div>

            {error && (
              <div style={{
                padding: "10px",
                marginBottom: "15px",
                borderRadius: "8px",
                background: "#fee2e2",
                color: "#b91c1c"
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="employee-form-grid">

                <label>
                  Employee ID

                  <input
                    required
                    value={form.employeeId}
                    disabled={Boolean(editingId)}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        employeeId: event.target.value
                      })
                    }
                    placeholder="Example: EMP001"
                  />
                </label>

                <label>
                  Full Name

                  <input
                    required
                    value={form.name}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        name: event.target.value
                      })
                    }
                    placeholder="Enter full name"
                  />
                </label>

                <label>
                  Email Address

                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        email: event.target.value
                      })
                    }
                    placeholder="employee@nexora.com"
                  />
                </label>

                <label>
                  Phone Number

                  <input
                    required
                    value={form.phone}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        phone: event.target.value
                      })
                    }
                    placeholder="+91 XXXXX XXXXX"
                  />
                </label>

                <label>
                  Department

                  <select
                    required
                    value={form.department}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        department: event.target.value
                      })
                    }
                  >
                    <option value="">Select Department</option>

                    {departments
                      .filter((item) => item.status === "Active")
                      .map((item) => (
                        <option key={item._id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Job Position

                  <input
                    required
                    value={form.designation}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        designation: event.target.value
                      })
                    }
                    placeholder="Enter job position"
                  />
                </label>

                <label>
                  Employment Type

                  <select
                    value={form.employmentType}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        employmentType: event.target.value
                      })
                    }
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Intern">Intern</option>
                  </select>
                </label>

                <label>
                  Joining Date

                  <input
                    required
                    type="date"
                    value={form.joiningDate}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        joiningDate: event.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Monthly Salary

                  <input
                    type="number"
                    min="0"
                    value={form.salary}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        salary: event.target.value
                      })
                    }
                    placeholder="Enter salary"
                  />
                </label>

                <label>
                  Employment Status

                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value
                      })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>

                {!editingId && (
                  <label style={{ gridColumn: "1 / -1" }}>
                    Temporary Password

                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}>
                      <input
                        required
                        type={showTemporaryPassword ? "text" : "password"}
                        minLength={8}
                        value={form.temporaryPassword}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            temporaryPassword: event.target.value
                          })
                        }
                        placeholder="Generate or enter a temporary password"
                        autoComplete="new-password"
                        style={{ flex: 1, minWidth: 0 }}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowTemporaryPassword(!showTemporaryPassword)
                        }
                        title="Show or hide temporary password"
                        style={{
                          padding: "10px",
                          border: "1px solid #d1d5db",
                          borderRadius: "8px",
                          background: "#fff",
                          cursor: "pointer"
                        }}
                      >
                        {showTemporaryPassword
                          ? <EyeOff size={18} />
                          : <Eye size={18} />
                        }
                      </button>

                      <button
                        type="button"
                        onClick={generateTemporaryPassword}
                        title="Generate temporary password"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "10px",
                          border: "1px solid #d1d5db",
                          borderRadius: "8px",
                          background: "#fff",
                          cursor: "pointer",
                          whiteSpace: "nowrap"
                        }}
                      >
                        <RefreshCw size={17} />
                        Generate
                      </button>
                    </div>

                    <small style={{
                      display: "block",
                      marginTop: "7px",
                      color: "#64748b",
                      fontWeight: "400"
                    }}>
                      Give this temporary password to the employee.
                      They must create a permanent password during activation.
                    </small>
                  </label>
                )}

              </div>

              <div className="employee-form-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-employee-btn"
                  disabled={saving || departments.filter(
                    (item) => item.status === "Active"
                  ).length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Employee"
                      : "Create Employee"}
                </button>

              </div>

              {departments.filter(
                (item) => item.status === "Active"
              ).length === 0 && (
                <p style={{
                  color: "#b91c1c",
                  marginTop: "12px",
                  fontSize: "13px"
                }}>
                  Create an active department before adding an employee.
                </p>
              )}

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
