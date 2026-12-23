
import React, { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
  Building2,
  Pencil,
  Save,
  X,
  ShieldCheck,
  BadgeCheck,
  Clock3,
  Camera
} from "lucide-react";

import {
  getEmployeeSettings,
  updateEmployeeSettingsProfile
} from "../../../services/api";

import "./EmployeeProfile.css";

export default function EmployeeProfile() {
  const [profile, setProfile] = useState({
    name: "",
    employeeId: "",
    email: "",
    phone: "",
    address: "",
    department: "",
    designation: "",
    employmentType: "",
    manager: "",
    education: "",
    officeLocation: "",
    joiningDate: "",
    status: "Active"
  });

  const [originalProfile, setOriginalProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEmployeeSettings();

      if (!response.success || !response.profile) {
        throw new Error(response.message || "Unable to load profile.");
      }

      const data = response.profile;

      const employeeProfile = {
        name: data.name || "",
        employeeId: data.employeeId || "",
        email: data.email || "",
        phone: data.phone || "",
        address: "",
        department: data.department || "",
        designation: data.designation || "",
        employmentType: data.employmentType || "",
        manager: "",
        education: "",
        officeLocation: "",
        joiningDate: "",
        status: data.status || "Active"
      };

      setProfile(employeeProfile);
      setOriginalProfile(employeeProfile);

    } catch (err) {
      setError(err.message || "Unable to load employee profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    setProfile((previous) => ({
      ...previous,
      [event.target.name]: event.target.value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await updateEmployeeSettingsProfile({
        name: profile.name,
        email: profile.email,
        phone: profile.phone
      });

      if (!response.success) {
        throw new Error(response.message || "Profile update failed.");
      }

      const updatedProfile = {
        ...profile,
        name: response.profile.name || "",
        email: response.profile.email || "",
        phone: response.profile.phone || ""
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);
      setEditing(false);
      setMessage("Profile updated successfully.");

      setTimeout(() => setMessage(""), 3000);

    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setEditing(false);
    setMessage("");
    setError("");
  };

  const personalFields = [
    { key: "name", label: "Full Name", icon: UserRound },
    { key: "email", label: "Email Address", icon: Mail },
    { key: "phone", label: "Phone Number", icon: Phone },
    { key: "address", label: "Residential Address", icon: MapPin },
    { key: "education", label: "Education", icon: GraduationCap }
  ];

  const workFields = [
    { key: "employeeId", label: "Employee ID", icon: BadgeCheck },
    { key: "department", label: "Department", icon: Building2 },
    { key: "designation", label: "Designation", icon: BriefcaseBusiness },
    { key: "employmentType", label: "Employment Type", icon: BriefcaseBusiness },
    { key: "manager", label: "Reporting Manager", icon: UserRound },
    { key: "officeLocation", label: "Office Location", icon: MapPin },
    { key: "joiningDate", label: "Joining Date", icon: CalendarDays }
  ];

  const renderFields = (fields) =>
    fields.map((field) => {
      const Icon = field.icon;
      const editableFields = ["name", "email", "phone"];

      return (
        <div className="ep-field" key={field.key}>
          <label htmlFor={`ep-${field.key}`}>
            {field.label}
          </label>

          <div className="ep-input-wrap">
            <Icon size={17} />

            <input
              id={`ep-${field.key}`}
              name={field.key}
              value={profile[field.key] || ""}
              onChange={handleChange}
              disabled={!editing || !editableFields.includes(field.key)}
              placeholder="Not available"
            />
          </div>
        </div>
      );
    });

  if (loading) {
    return (
      <div className="ep-page">
        <h2>Loading your profile...</h2>
      </div>
    );
  }

  if (error && !profile.employeeId) {
    return (
      <div className="ep-page">
        <h2>Unable to load profile</h2>
        <p>{error}</p>
        <button className="ep-primary-btn" onClick={loadProfile}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="ep-page">
      <div className="ep-page-heading">
        <div>
          <span className="ep-eyebrow">EMPLOYEE SELF SERVICE</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and employment details.</p>
        </div>

        {!editing ? (
          <button
            className="ep-primary-btn"
            onClick={() => setEditing(true)}
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        ) : (
          <div className="ep-heading-actions">
            <button className="ep-secondary-btn" onClick={handleCancel}>
              <X size={16} /> Cancel
            </button>

            <button
              className="ep-primary-btn"
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {message && (
        <div className="ep-success-message">
          <BadgeCheck size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="ep-success-message">
          {error}
        </div>
      )}

      <section className="ep-profile-banner">
        <div className="ep-avatar-area">
          <div className="ep-avatar">
            <UserRound size={45} />
          </div>
          <div className="ep-avatar-camera">
            <Camera size={15} />
          </div>
        </div>

        <div className="ep-profile-main">
          <div className="ep-name-row">
            <h2>{profile.name || "Employee"}</h2>
            <span className="ep-active-badge">
              <span />
              {profile.status}
            </span>
          </div>

          <p>{profile.designation || "Employee"}</p>

          <div className="ep-profile-meta">
            <span>
              <BadgeCheck size={14} />
              {profile.employeeId || "N/A"}
            </span>
            <span>
              <Building2 size={14} />
              {profile.department || "N/A"}
            </span>
            <span>
              <MapPin size={14} />
              {profile.officeLocation || "Not available"}
            </span>
          </div>
        </div>

        <div className="ep-profile-member">
          <span>EMPLOYEE SINCE</span>
          <strong>{profile.joiningDate || "Not available"}</strong>
          <div>
            <ShieldCheck size={15} />
            Verified Employee
          </div>
        </div>
      </section>

      <div className="ep-content-grid">
        <section className="ep-card">
          <div className="ep-card-heading">
            <div className="ep-heading-icon blue">
              <UserRound size={20} />
            </div>
            <div>
              <h3>Personal Information</h3>
              <p>Your basic personal and contact details</p>
            </div>
          </div>

          <div className="ep-fields-grid">
            {renderFields(personalFields)}
          </div>
        </section>

        <section className="ep-card">
          <div className="ep-card-heading">
            <div className="ep-heading-icon purple">
              <BriefcaseBusiness size={20} />
            </div>
            <div>
              <h3>Employment Information</h3>
              <p>Your official job and workplace details</p>
            </div>
          </div>

          <div className="ep-fields-grid">
            {renderFields(workFields)}
          </div>
        </section>
      </div>

      <section className="ep-summary-card">
        <div className="ep-summary-heading">
          <div>
            <h3>Employment Summary</h3>
            <p>Your current employment overview</p>
          </div>
          <div className="ep-summary-icon">
            <Clock3 size={19} />
          </div>
        </div>

        <div className="ep-summary-grid">
          <div>
            <span>Employment Status</span>
            <strong className="ep-summary-active">
              {profile.status || "Active"}
            </strong>
          </div>
          <div>
            <span>Employment Type</span>
            <strong>{profile.employmentType || "Not available"}</strong>
          </div>
          <div>
            <span>Department</span>
            <strong>{profile.department || "Not available"}</strong>
          </div>
          <div>
            <span>Reporting Manager</span>
            <strong>{profile.manager || "Not available"}</strong>
          </div>
        </div>
      </section>

      <div className="ep-information-note">
        <ShieldCheck size={18} />
        <p>
          Your employee information is confidential. Your editable profile
          details are saved securely in the database.
        </p>
      </div>
    </div>
  );
}
