
import React, { useEffect, useState } from "react";
import {
  Building2,
  Users,
  UserRound,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Download,
  CheckCircle,
  BriefcaseBusiness
} from "lucide-react";

import {
  getDepartments,
  getEmployees,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from "../../../services/api";

import "./Departments.css";

const emptyForm = {
  departmentId: "",
  name: "",
  description: "",
  manager: "",
  status: "Active"
};

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD REAL DATABASE DATA
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [departmentResponse, employeeResponse] =
        await Promise.all([
          getDepartments(),
          getEmployees()
        ]);

      setDepartments(departmentResponse.departments || []);
      setEmployees(employeeResponse.employees || []);

    } catch (err) {
      setError(err.message || "Unable to load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeCount = departments.filter(
    (d) => d.status === "Active"
  ).length;

  const inactiveCount = departments.filter(
    (d) => d.status === "Inactive"
  ).length;

  const totalEmployees = departments.reduce(
    (sum, d) => sum + Number(d.employeeCount || 0),
    0
  );

  // SEARCH AND FILTER
  const filteredDepartments = departments.filter((department) => {
    const query = search.toLowerCase();

    const managerName =
      typeof department.manager === "object"
        ? department.manager?.name || ""
        : "";

    const matchesSearch =
      (department.name || "").toLowerCase().includes(query) ||
      (department.departmentId || "").toLowerCase().includes(query) ||
      managerName.toLowerCase().includes(query);

    const matchesStatus =
      filter === "All" || department.status === filter;

    return matchesSearch && matchesStatus;
  });

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (department) => {
    setEditingId(department._id);

    setForm({
      departmentId: department.departmentId || "",
      name: department.name || "",
      description: department.description || "",
      manager:
        typeof department.manager === "object"
          ? department.manager?._id || ""
          : department.manager || "",
      status: department.status || "Active"
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // CREATE OR UPDATE
  const saveDepartment = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const departmentData = {
        departmentId: form.departmentId.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        manager: form.manager || null,
        status: form.status
      };

      if (editingId) {
        await updateDepartment(editingId, departmentData);
        setSuccess("Department updated successfully.");
      } else {
        await createDepartment(departmentData);
        setSuccess("Department created successfully.");
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadData();

    } catch (err) {
      setError(err.message || "Unable to save department.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    const department = departments.find(
      (d) => d._id === id
    );

    if (!department) return;

    const confirmed = window.confirm(
      `Delete ${department.name} department?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteDepartment(id);

      setSuccess("Department deleted successfully.");

      await loadData();

    } catch (err) {
      setError(err.message || "Unable to delete department.");
    }
  };

  // EXPORT REAL DATABASE DATA
  const exportCSV = () => {
    const headers = [
      "Department ID",
      "Department Name",
      "Description",
      "Department Head",
      "Employee Count",
      "Status"
    ];

    const rows = departments.map((d) => [
      d.departmentId,
      d.name,
      d.description || "",
      typeof d.manager === "object"
        ? d.manager?.name || ""
        : "",
      d.employeeCount || 0,
      d.status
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

    const blob = new Blob(
      [csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "NEXORA-Departments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="departments-page">

      {/* HEADER */}
      <div className="departments-heading">
        <div>
          <h1>Department Management</h1>
          <p>
            Organize departments, manage department heads and track employees.
          </p>
        </div>

        <div className="departments-actions">
          <button
            className="departments-export-btn"
            onClick={exportCSV}
            disabled={loading}
          >
            <Download size={17} /> Export
          </button>

          <button
            className="departments-add-btn"
            onClick={openAddModal}
          >
            <Plus size={18} /> Add Department
          </button>
        </div>
      </div>

      {/* MESSAGES */}
      {error && !showModal && (
        <div style={{
          padding: "12px",
          marginBottom: "15px",
          borderRadius: "8px",
          background: "#fee2e2",
          color: "#b91c1c"
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          padding: "12px",
          marginBottom: "15px",
          borderRadius: "8px",
          background: "#dcfce7",
          color: "#166534"
        }}>
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="department-stats">

        <div className="department-stat-card">
          <div className="department-stat-icon blue">
            <Building2 />
          </div>
          <div>
            <p>Total Departments</p>
            <h2>{departments.length}</h2>
          </div>
        </div>

        <div className="department-stat-card">
          <div className="department-stat-icon green">
            <CheckCircle />
          </div>
          <div>
            <p>Active Departments</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="department-stat-card">
          <div className="department-stat-icon purple">
            <Users />
          </div>
          <div>
            <p>Total Employees</p>
            <h2>{totalEmployees}</h2>
          </div>
        </div>

        <div className="department-stat-card">
          <div className="department-stat-icon orange">
            <BriefcaseBusiness />
          </div>
          <div>
            <p>Inactive Departments</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

      </div>

      {/* DEPARTMENT TABLE */}
      <div className="departments-table-section">

        <div className="departments-table-heading">
          <div>
            <h2>All Departments</h2>
            <p>Manage your organization's department records.</p>
          </div>

          <div className="departments-filters">

            <div className="departments-search">
              <Search size={17} />

              <input
                placeholder="Search department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>
        </div>

        <div className="departments-table-wrapper">

          <table className="departments-table">

            <thead>
              <tr>
                <th>DEPARTMENT</th>
                <th>CODE</th>
                <th>DEPARTMENT HEAD</th>
                <th>EMPLOYEES</th>
                <th>DESCRIPTION</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="7" className="departments-empty">
                    Loading departments from database...
                  </td>
                </tr>

              ) : filteredDepartments.length > 0 ? (

                filteredDepartments.map((department) => {

                  const manager =
                    typeof department.manager === "object"
                      ? department.manager?.name || "Not assigned"
                      : "Not assigned";

                  return (
                    <tr key={department._id}>

                      <td>
                        <div className="department-name-cell">

                          <div className="department-avatar">
                            <Building2 size={19} />
                          </div>

                          <div>
                            <strong>{department.name}</strong>
                            <small>{department.departmentId}</small>
                          </div>

                        </div>
                      </td>

                      <td>
                        <span className="department-code">
                          {department.departmentId}
                        </span>
                      </td>

                      <td>
                        <div className="department-head-cell">
                          <UserRound size={16} />
                          {manager}
                        </div>
                      </td>

                      <td>{department.employeeCount || 0}</td>

                      <td>
                        {department.description || "—"}
                      </td>

                      <td>
                        <span
                          className={`department-status ${
                            (department.status || "").toLowerCase()
                          }`}
                        >
                          {department.status}
                        </span>
                      </td>

                      <td>
                        <div className="department-row-actions">

                          <button
                            title="Edit department"
                            onClick={() => openEditModal(department)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="department-delete-btn"
                            title="Delete department"
                            onClick={() => handleDelete(department._id)}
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
                  <td colSpan="7" className="departments-empty">
                    No departments found in the database.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (

        <div className="department-modal-overlay">

          <div className="department-modal">

            <div className="department-modal-heading">

              <div>
                <h2>
                  {editingId ? "Edit Department" : "Add Department"}
                </h2>
                <p>Enter the department information below.</p>
              </div>

              <button
                type="button"
                className="department-close-btn"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>

            </div>

            {error && (
              <div style={{
                padding: "10px",
                marginBottom: "12px",
                borderRadius: "8px",
                background: "#fee2e2",
                color: "#b91c1c"
              }}>
                {error}
              </div>
            )}

            <form onSubmit={saveDepartment}>

              <label>Department ID *</label>

              <input
                value={form.departmentId}
                disabled={Boolean(editingId)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    departmentId: e.target.value.toUpperCase()
                  })
                }
                placeholder="e.g. DEP001"
                required
              />

              <label>Department Name *</label>

              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Engineering"
                required
              />

              <label>Description</label>

              <input
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Department description"
              />

              <label>Department Head</label>

              <select
                value={form.manager}
                onChange={(e) =>
                  setForm({ ...form, manager: e.target.value })
                }
              >
                <option value="">No manager assigned</option>

                {employees
                  .filter((employee) => employee.status === "Active")
                  .map((employee) => (
                    <option
                      key={employee._id}
                      value={employee._id}
                    >
                      {employee.name} ({employee.employeeId})
                    </option>
                  ))}
              </select>

              <label>Status</label>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="department-modal-actions">

                <button
                  type="button"
                  className="department-cancel-btn"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="departments-add-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Department"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
