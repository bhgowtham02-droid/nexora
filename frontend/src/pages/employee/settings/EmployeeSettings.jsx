
import React, { useEffect, useState } from "react";
import {
  UserRound,
  Bell,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  Mail,
  Smartphone,
  Monitor,
  Globe,
  Moon,
  Sun,
  Languages,
  Save,
  CheckCircle2,
  KeyRound,
  ChevronRight,
  Shield,
  Clock3,
  CalendarDays,
  Wallet,
  TrendingUp
} from "lucide-react";

import {
  getEmployeeSettings,
  updateEmployeeSettingsProfile,
  updateEmployeeSettingsPreferences,
  updateEmployeeSettingsNotifications,
  changeEmployeePassword
} from "../../../services/api";

import "./EmployeeSettings.css";

export default function EmployeeSettings() {
  const [activeSection, setActiveSection] = useState("Profile");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    employeeId: "",
    department: "",
    designation: "",
    status: "Active"
  });

  const [preferences, setPreferences] = useState({
    theme: "Light",
    language: "English",
    timezone: "Asia/Kolkata"
  });

  const [notifications, setNotifications] = useState({
    email: true,
    attendance: true,
    leave: true,
    payroll: true,
    performance: true,
    announcements: false
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
    sessionAlerts: true
  });

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: ""
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const showSavedMessage = (text) => {
    setMessage(text);
    setError("");

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEmployeeSettings();

      if (!response.success) {
        throw new Error(response.message || "Unable to load settings.");
      }

      setProfile({
        name: response.profile?.name || "",
        email: response.profile?.email || "",
        phone: response.profile?.phone || "",
        employeeId: response.profile?.employeeId || "",
        department: response.profile?.department || "",
        designation: response.profile?.designation || "",
        status: response.profile?.status || "Active"
      });

      setPreferences((previous) => ({
        ...previous,
        language: response.preferences?.language || "English",
        timezone: response.preferences?.timezone || "Asia/Kolkata"
      }));

      setNotifications((previous) => ({
        ...previous,
        ...(response.notifications || {})
      }));

    } catch (err) {
      setError(err.message || "Unable to load employee settings.");
    } finally {
      setLoading(false);
    }
  };

  // SAVE PROFILE
  const handleProfileSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await updateEmployeeSettingsProfile({
        name: profile.name,
        email: profile.email,
        phone: profile.phone
      });

      if (!response.success) {
        throw new Error(response.message || "Profile update failed.");
      }

      setProfile((previous) => ({
        ...previous,
        ...response.profile
      }));

      showSavedMessage("Profile updated successfully.");

    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // SAVE PREFERENCES
  const handlePreferenceSave = async () => {
    try {
      setSaving(true);
      setError("");

      const response = await updateEmployeeSettingsPreferences({
        language: preferences.language,
        timezone: preferences.timezone
      });

      if (!response.success) {
        throw new Error(response.message || "Preference update failed.");
      }

      showSavedMessage("Language and timezone saved successfully.");

    } catch (err) {
      setError(err.message || "Unable to save preferences.");
    } finally {
      setSaving(false);
    }
  };

  // SAVE NOTIFICATIONS
  const handleNotificationSave = async () => {
    try {
      setSaving(true);
      setError("");

      const response = await updateEmployeeSettingsNotifications(
        notifications
      );

      if (!response.success) {
        throw new Error(response.message || "Notification update failed.");
      }

      showSavedMessage("Notification preferences saved successfully.");

    } catch (err) {
      setError(err.message || "Unable to save notifications.");
    } finally {
      setSaving(false);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (!password.current || !password.newPassword || !password.confirm) {
      setError("Please complete all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirm) {
      setError("New password and confirmation do not match.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await changeEmployeePassword({
        currentPassword: password.current,
        newPassword: password.newPassword,
        confirmPassword: password.confirm
      });

      if (!response.success) {
        throw new Error(response.message || "Password change failed.");
      }

      setPassword({
        current: "",
        newPassword: "",
        confirm: ""
      });

      showSavedMessage(
        "Password changed successfully. Please log in again."
      );

    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setSaving(false);
    }
  };

  const toggleNotification = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key]
    }));
  };

  const toggleSecurity = (key) => {
    setSecurity((previous) => ({
      ...previous,
      [key]: !previous[key]
    }));
  };

  const menuItems = [
    {
      name: "Profile",
      icon: <UserRound size={18} />,
      description: "Personal account information"
    },
    {
      name: "Preferences",
      icon: <Monitor size={18} />,
      description: "Customize your workspace"
    },
    {
      name: "Notifications",
      icon: <Bell size={18} />,
      description: "Manage notifications"
    },
    {
      name: "Security",
      icon: <ShieldCheck size={18} />,
      description: "Password and account security"
    }
  ];

  if (loading) {
    return (
      <div className="es-page">
        <h2>Loading your settings...</h2>
      </div>
    );
  }

  return (
    <div className="es-page">
      <div className="es-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your account, preferences and security settings.</p>
        </div>

        <div className="es-account-status">
          <span className="es-status-dot" />
          Account {profile.status}
        </div>
      </div>

      {message && (
        <div className="es-message">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="es-message">
          <Shield size={17} />
          {error}
        </div>
      )}

      <div className="es-layout">
        <aside className="es-sidebar">
          <div className="es-user-card">
            <div className="es-avatar">
              {profile.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{profile.name}</strong>
              <span>Employee · {profile.employeeId}</span>
            </div>
          </div>

          <div className="es-menu-label">ACCOUNT SETTINGS</div>

          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`es-menu-item ${
                activeSection === item.name ? "active" : ""
              }`}
              onClick={() => setActiveSection(item.name)}
            >
              {item.icon}

              <div>
                <strong>{item.name}</strong>
                <span>{item.description}</span>
              </div>

              <ChevronRight size={16} />
            </button>
          ))}

          <div className="es-sidebar-note">
            <Shield size={18} />
            <strong>Your account matters</strong>
            <p>Keep your personal information and password secure.</p>
          </div>
        </aside>

        <main className="es-content">

          {/* PROFILE */}
          {activeSection === "Profile" && (
            <section className="es-panel">
              <div className="es-panel-heading">
                <div>
                  <h2>Personal Information</h2>
                  <p>Manage your basic account details.</p>
                </div>
                <UserRound size={21} />
              </div>

              <form onSubmit={handleProfileSave}>
                <div className="es-profile-banner">
                  <div className="es-large-avatar">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3>{profile.name}</h3>
                    <p>{profile.designation} · {profile.department}</p>
                    <span>Employee ID: {profile.employeeId}</span>
                  </div>
                </div>

                <div className="es-form-grid">
                  <div className="es-field">
                    <label>Full Name</label>
                    <input
                      value={profile.name}
                      onChange={(e) =>
                        setProfile({ ...profile, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="es-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="es-field">
                    <label>Phone Number</label>
                    <input
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                    />
                  </div>

                  <div className="es-field">
                    <label>Employee ID</label>
                    <input value={profile.employeeId} disabled />
                  </div>

                  <div className="es-field">
                    <label>Department</label>
                    <input value={profile.department} disabled />
                  </div>

                  <div className="es-field">
                    <label>Designation</label>
                    <input value={profile.designation} disabled />
                  </div>
                </div>

                <div className="es-form-footer">
                  <span>Organization-controlled fields are read-only.</span>

                  <button
                    type="submit"
                    className="es-primary-btn"
                    disabled={saving}
                  >
                    <Save size={16} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* PREFERENCES */}
          {activeSection === "Preferences" && (
            <section className="es-panel">
              <div className="es-panel-heading">
                <div>
                  <h2>Workspace Preferences</h2>
                  <p>Personalize your NEXORA workspace.</p>
                </div>
                <Monitor size={21} />
              </div>

              <div className="es-setting-group">
                <div className="es-setting-description">
                  <div className="es-setting-icon">
                    <Sun size={19} />
                  </div>

                  <div>
                    <strong>Appearance</strong>
                    <span>Choose your preferred display theme.</span>
                  </div>
                </div>

                <div className="es-theme-options">
                  {["Light", "Dark", "System"].map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className={preferences.theme === theme ? "selected" : ""}
                      onClick={() =>
                        setPreferences({ ...preferences, theme })
                      }
                    >
                      {theme === "Light" && <Sun size={20} />}
                      {theme === "Dark" && <Moon size={20} />}
                      {theme === "System" && <Monitor size={20} />}
                      {theme}
                    </button>
                  ))}
                </div>
              </div>

              <div className="es-setting-group">
                <div className="es-setting-description">
                  <div className="es-setting-icon">
                    <Languages size={19} />
                  </div>

                  <div>
                    <strong>Language</strong>
                    <span>Select your preferred language.</span>
                  </div>
                </div>

                <select
                  value={preferences.language}
                  onChange={(e) =>
                    setPreferences({
                      ...preferences,
                      language: e.target.value
                    })
                  }
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Telugu</option>
                </select>
              </div>

              <div className="es-setting-group">
                <div className="es-setting-description">
                  <div className="es-setting-icon">
                    <Globe size={19} />
                  </div>

                  <div>
                    <strong>Time Zone</strong>
                    <span>Set your local time zone.</span>
                  </div>
                </div>

                <select
                  value={preferences.timezone}
                  onChange={(e) =>
                    setPreferences({
                      ...preferences,
                      timezone: e.target.value
                    })
                  }
                >
                  <option value="Asia/Kolkata">India Standard Time (IST)</option>
                  <option value="Europe/London">London</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="Asia/Dubai">Dubai</option>
                </select>
              </div>

              <div className="es-form-footer">
                <span>Language and timezone are saved to your account.</span>

                <button
                  type="button"
                  className="es-primary-btn"
                  onClick={handlePreferenceSave}
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Preferences"}
                </button>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS */}
          {activeSection === "Notifications" && (
            <section className="es-panel">
              <div className="es-panel-heading">
                <div>
                  <h2>Notification Settings</h2>
                  <p>Choose which updates you want to receive.</p>
                </div>
                <Bell size={21} />
              </div>

              <div className="es-notification-intro">
                <Bell size={20} />
                <div>
                  <strong>Stay informed</strong>
                  <p>Manage the notifications you receive from NEXORA.</p>
                </div>
              </div>

              <div className="es-toggle-list">
                {[
                  {
                    key: "email",
                    title: "Email Notifications",
                    text: "Receive important updates through email.",
                    icon: <Mail size={19} />
                  },
                  {
                    key: "attendance",
                    title: "Attendance Updates",
                    text: "Check-in, check-out and attendance alerts.",
                    icon: <Clock3 size={19} />
                  },
                  {
                    key: "leave",
                    title: "Leave Notifications",
                    text: "Updates about leave applications and approvals.",
                    icon: <CalendarDays size={19} />
                  },
                  {
                    key: "payroll",
                    title: "Payroll Notifications",
                    text: "Salary payment and payslip updates.",
                    icon: <Wallet size={19} />
                  },
                  {
                    key: "performance",
                    title: "Performance Updates",
                    text: "Performance reviews, goals and feedback.",
                    icon: <TrendingUp size={19} />
                  },
                  {
                    key: "announcements",
                    title: "Company Announcements",
                    text: "News and important company announcements.",
                    icon: <Smartphone size={19} />
                  }
                ].map((item) => (
                  <div className="es-toggle-row" key={item.key}>
                    <div className="es-toggle-icon">{item.icon}</div>

                    <div className="es-toggle-text">
                      <strong>{item.title}</strong>
                      <span>{item.text}</span>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifications[item.key]}
                      className={`es-switch ${
                        notifications[item.key] ? "on" : ""
                      }`}
                      onClick={() => toggleNotification(item.key)}
                    >
                      <span />
                    </button>
                  </div>
                ))}
              </div>

              <div className="es-form-footer">
                <span>Notification preferences are saved to your account.</span>

                <button
                  type="button"
                  className="es-primary-btn"
                  onClick={handleNotificationSave}
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Notifications"}
                </button>
              </div>
            </section>
          )}

          {/* SECURITY */}
          {activeSection === "Security" && (
            <>
              <section className="es-panel">
                <div className="es-panel-heading">
                  <div>
                    <h2>Change Password</h2>
                    <p>Update your account password.</p>
                  </div>
                  <LockKeyhole size={21} />
                </div>

                <form onSubmit={handlePasswordChange}>
                  <div className="es-password-field">
                    <label>Current Password</label>

                    <div>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password.current}
                        onChange={(e) =>
                          setPassword({
                            ...password,
                            current: e.target.value
                          })
                        }
                        placeholder="Enter current password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="es-password-field">
                    <label>New Password</label>

                    <input
                      type="password"
                      value={password.newPassword}
                      onChange={(e) =>
                        setPassword({
                          ...password,
                          newPassword: e.target.value
                        })
                      }
                      placeholder="Minimum 8 characters"
                      required
                    />
                  </div>

                  <div className="es-password-field">
                    <label>Confirm New Password</label>

                    <div>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={password.confirm}
                        onChange={(e) =>
                          setPassword({
                            ...password,
                            confirm: e.target.value
                          })
                        }
                        placeholder="Confirm your new password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="es-password-hint">
                    <KeyRound size={16} />
                    Use at least 8 characters and avoid reusing an old password.
                  </div>

                  <div className="es-form-footer">
                    <span>Your password is securely hashed by the backend.</span>

                    <button
                      type="submit"
                      className="es-primary-btn"
                      disabled={saving}
                    >
                      <LockKeyhole size={16} />
                      {saving ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="es-panel es-security-panel">
                <div className="es-panel-heading">
                  <div>
                    <h2>Account Security</h2>
                    <p>Additional security preferences.</p>
                  </div>
                  <ShieldCheck size={21} />
                </div>

                <div className="es-toggle-list">
                  {[
                    {
                      key: "twoFactor",
                      title: "Two-Factor Authentication",
                      text: "Require an additional verification step during login.",
                      icon: <ShieldCheck size={19} />
                    },
                    {
                      key: "loginAlerts",
                      title: "Login Alerts",
                      text: "Receive alerts about account login activity.",
                      icon: <Mail size={19} />
                    },
                    {
                      key: "sessionAlerts",
                      title: "Session Alerts",
                      text: "Receive alerts about account session activity.",
                      icon: <Monitor size={19} />
                    }
                  ].map((item) => (
                    <div className="es-toggle-row" key={item.key}>
                      <div className="es-toggle-icon">{item.icon}</div>

                      <div className="es-toggle-text">
                        <strong>{item.title}</strong>
                        <span>{item.text}</span>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={security[item.key]}
                        className={`es-switch ${
                          security[item.key] ? "on" : ""
                        }`}
                        onClick={() => toggleSecurity(item.key)}
                      >
                        <span />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="es-form-footer">
                  <span>These additional security options are currently visual settings only.</span>
                </div>
              </section>
            </>
          )}

          <div className="es-security-footer">
            <ShieldCheck size={18} />
            <span>
              NEXORA protects your account information. Never share your
              password with anyone.
            </span>
          </div>
        </main>
      </div>
    </div>
  );
}
