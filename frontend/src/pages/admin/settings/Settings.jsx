
import React, { useState } from "react";
import {
  Building2,
  UserRound,
  Bell,
  ShieldCheck,
  SlidersHorizontal,
  Save,
  Camera,
  LockKeyhole,
  Mail,
  Phone,
  MapPin,
  Globe,
  Clock,
  CheckCircle2
} from "lucide-react";
import "./Settings.css";

const initialCompany = {
  name: "NEXORA Technologies",
  email: "admin@nexora.com",
  phone: "+91 98765 43210",
  address: "Tirupati, Andhra Pradesh, India",
  website: "www.nexora.com",
  timezone: "Asia/Kolkata"
};

const initialProfile = {
  name: "Administrator",
  email: "admin@nexora.com",
  phone: "+91 98765 43210",
  role: "System Administrator"
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState("company");
  const [company, setCompany] = useState(initialCompany);
  const [profile, setProfile] = useState(initialProfile);

  const [notifications, setNotifications] = useState({
    email: true,
    leave: true,
    attendance: true,
    payroll: false,
    performance: true
  });

  const [preferences, setPreferences] = useState({
    language: "English",
    dateFormat: "DD/MM/YYYY",
    timezone: "Asia/Kolkata"
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
    sessionTimeout: "30"
  });

  const [password, setPassword] = useState({
    current: "",
    next: "",
    confirm: ""
  });

  const [message, setMessage] = useState("");

  const showSaved = () => {
    setMessage("Settings saved successfully.");
    window.setTimeout(() => setMessage(""), 3000);
  };

  const updateCompany = (field, value) => {
    setCompany(previous => ({ ...previous, [field]: value }));
  };

  const updateProfile = (field, value) => {
    setProfile(previous => ({ ...previous, [field]: value }));
  };

  const updateNotification = field => {
    setNotifications(previous => ({
      ...previous,
      [field]: !previous[field]
    }));
  };

  const updateSecurity = (field, value) => {
    setSecurity(previous => ({ ...previous, [field]: value }));
  };

  const changePassword = event => {
    event.preventDefault();

    if (!password.current || !password.next || !password.confirm) {
      alert("Please complete all password fields.");
      return;
    }

    if (password.next.length < 8) {
      alert("New password must contain at least 8 characters.");
      return;
    }

    if (password.next !== password.confirm) {
      alert("New password and confirmation do not match.");
      return;
    }

    alert("Password form validated. Connect backend authentication to change the actual password.");

    setPassword({ current: "", next: "", confirm: "" });
  };

  const tabs = [
    { id: "company", label: "Company Profile", icon: Building2 },
    { id: "profile", label: "Admin Profile", icon: UserRound },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: ShieldCheck },
    { id: "preferences", label: "Preferences", icon: SlidersHorizontal }
  ];

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your company, account and system preferences.</p>
        </div>
      </div>

      {message && (
        <div className="settings-success-message">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <div className="settings-sidebar-title">SETTINGS MENU</div>

          {tabs.map(tab => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                className={`settings-tab ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        <main className="settings-content">

          {activeTab === "company" && (
            <section className="settings-card">
              <div className="settings-card-heading">
                <div>
                  <h2>Company Profile</h2>
                  <p>Update your organisation's information.</p>
                </div>
                <Building2 size={23} />
              </div>

              <div className="settings-company-banner">
                <div className="settings-company-logo">N</div>
                <div>
                  <h3>{company.name}</h3>
                  <p>Smart Human Resource Management System</p>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Company Name</label>
                  <input
                    value={company.name}
                    onChange={e => updateCompany("name", e.target.value)}
                  />
                </div>

                <div className="settings-field">
                  <label>Company Email</label>
                  <div className="settings-input-icon">
                    <Mail size={17} />
                    <input
                      type="email"
                      value={company.email}
                      onChange={e => updateCompany("email", e.target.value)}
                    />
                  </div>
                </div>

                <div className="settings-field">
                  <label>Contact Number</label>
                  <div className="settings-input-icon">
                    <Phone size={17} />
                    <input
                      value={company.phone}
                      onChange={e => updateCompany("phone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="settings-field">
                  <label>Website</label>
                  <div className="settings-input-icon">
                    <Globe size={17} />
                    <input
                      value={company.website}
                      onChange={e => updateCompany("website", e.target.value)}
                    />
                  </div>
                </div>

                <div className="settings-field full">
                  <label>Company Address</label>
                  <div className="settings-input-icon">
                    <MapPin size={17} />
                    <input
                      value={company.address}
                      onChange={e => updateCompany("address", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="settings-card-footer">
                <button className="settings-save-btn" onClick={showSaved}>
                  <Save size={17} /> Save Company Details
                </button>
              </div>
            </section>
          )}

          {activeTab === "profile" && (
            <section className="settings-card">
              <div className="settings-card-heading">
                <div>
                  <h2>Administrator Profile</h2>
                  <p>Manage your administrator account information.</p>
                </div>
                <UserRound size={23} />
              </div>

              <div className="settings-profile-banner">
                <div className="settings-profile-avatar">A</div>
                <div>
                  <h3>{profile.name}</h3>
                  <p>{profile.role}</p>
                  <span>Administrator Account</span>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Full Name</label>
                  <input
                    value={profile.name}
                    onChange={e => updateProfile("name", e.target.value)}
                  />
                </div>

                <div className="settings-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={e => updateProfile("email", e.target.value)}
                  />
                </div>

                <div className="settings-field">
                  <label>Phone Number</label>
                  <input
                    value={profile.phone}
                    onChange={e => updateProfile("phone", e.target.value)}
                  />
                </div>

                <div className="settings-field">
                  <label>Role</label>
                  <input value={profile.role} disabled />
                </div>
              </div>

              <div className="settings-card-footer">
                <button className="settings-save-btn" onClick={showSaved}>
                  <Save size={17} /> Save Profile
                </button>
              </div>
            </section>
          )}

          {activeTab === "notifications" && (
            <section className="settings-card">
              <div className="settings-card-heading">
                <div>
                  <h2>Notification Settings</h2>
                  <p>Choose which system notifications you want to receive.</p>
                </div>
                <Bell size={23} />
              </div>

              <div className="settings-options-list">
                {[
                  {
                    id: "email",
                    title: "Email Notifications",
                    description: "Receive important system updates through email."
                  },
                  {
                    id: "leave",
                    title: "Leave Management",
                    description: "Get notified about new leave requests and approvals."
                  },
                  {
                    id: "attendance",
                    title: "Attendance Alerts",
                    description: "Receive attendance and absence notifications."
                  },
                  {
                    id: "payroll",
                    title: "Payroll Notifications",
                    description: "Get updates when payroll processing is due."
                  },
                  {
                    id: "performance",
                    title: "Performance Updates",
                    description: "Receive employee review and performance updates."
                  }
                ].map(item => (
                  <div className="settings-option" key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifications[item.id]}
                      className={`settings-toggle ${notifications[item.id] ? "on" : ""}`}
                      onClick={() => updateNotification(item.id)}
                    >
                      <span />
                    </button>
                  </div>
                ))}
              </div>

              <div className="settings-card-footer">
                <button className="settings-save-btn" onClick={showSaved}>
                  <Save size={17} /> Save Notifications
                </button>
              </div>
            </section>
          )}

          {activeTab === "security" && (
            <section className="settings-card">
              <div className="settings-card-heading">
                <div>
                  <h2>Security Settings</h2>
                  <p>Manage account protection and login preferences.</p>
                </div>
                <ShieldCheck size={23} />
              </div>

              <div className="settings-security-notice">
                <ShieldCheck size={22} />
                <div>
                  <strong>Protect your administrator account</strong>
                  <p>Use strong passwords and review your security settings regularly.</p>
                </div>
              </div>

              <div className="settings-options-list">
                <div className="settings-option">
                  <div>
                    <strong>Two-Factor Authentication</strong>
                    <p>Enable an additional verification step for account access.</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={security.twoFactor}
                    className={`settings-toggle ${security.twoFactor ? "on" : ""}`}
                    onClick={() => updateSecurity("twoFactor", !security.twoFactor)}
                  >
                    <span />
                  </button>
                </div>

                <div className="settings-option">
                  <div>
                    <strong>Login Alerts</strong>
                    <p>Receive alerts about new account login activity.</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={security.loginAlerts}
                    className={`settings-toggle ${security.loginAlerts ? "on" : ""}`}
                    onClick={() => updateSecurity("loginAlerts", !security.loginAlerts)}
                  >
                    <span />
                  </button>
                </div>
              </div>

              <div className="settings-field settings-timeout-field">
                <label>Session Timeout</label>
                <select
                  value={security.sessionTimeout}
                  onChange={e => updateSecurity("sessionTimeout", e.target.value)}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="120">2 hours</option>
                </select>
              </div>

              <div className="settings-card-footer">
                <button className="settings-save-btn" onClick={showSaved}>
                  <Save size={17} /> Save Security Settings
                </button>
              </div>

              <div className="settings-password-section">
                <h3><LockKeyhole size={19} /> Change Password</h3>
                <p>Update your administrator password.</p>

                <form onSubmit={changePassword}>
                  <div className="settings-field">
                    <label>Current Password</label>
                    <input
                      type="password"
                      value={password.current}
                      onChange={e => setPassword({ ...password, current: e.target.value })}
                      required
                    />
                  </div>

                  <div className="settings-form-grid">
                    <div className="settings-field">
                      <label>New Password</label>
                      <input
                        type="password"
                        value={password.next}
                        onChange={e => setPassword({ ...password, next: e.target.value })}
                        minLength="8"
                        required
                      />
                    </div>

                    <div className="settings-field">
                      <label>Confirm Password</label>
                      <input
                        type="password"
                        value={password.confirm}
                        onChange={e => setPassword({ ...password, confirm: e.target.value })}
                        minLength="8"
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" className="settings-save-btn">
                    <LockKeyhole size={17} /> Validate Password Change
                  </button>
                </form>
              </div>
            </section>
          )}

          {activeTab === "preferences" && (
            <section className="settings-card">
              <div className="settings-card-heading">
                <div>
                  <h2>System Preferences</h2>
                  <p>Customise how information is displayed in NEXORA.</p>
                </div>
                <SlidersHorizontal size={23} />
              </div>

              <div className="settings-preference-list">
                <div className="settings-field">
                  <label>Language</label>
                  <select
                    value={preferences.language}
                    onChange={e => setPreferences({ ...preferences, language: e.target.value })}
                  >
                    <option>English</option>
                    <option>Telugu</option>
                    <option>Hindi</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label>Date Format</label>
                  <select
                    value={preferences.dateFormat}
                    onChange={e => setPreferences({ ...preferences, dateFormat: e.target.value })}
                  >
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label>Time Zone</label>
                  <select
                    value={preferences.timezone}
                    onChange={e => setPreferences({ ...preferences, timezone: e.target.value })}
                  >
                    <option value="Asia/Kolkata">India Standard Time (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="Europe/London">London</option>
                    <option value="America/New_York">New York</option>
                  </select>
                </div>
              </div>

              <div className="settings-preference-info">
                <Clock size={19} />
                <span>Selected time zone: {preferences.timezone}</span>
              </div>

              <div className="settings-card-footer">
                <button className="settings-save-btn" onClick={showSaved}>
                  <Save size={17} /> Save Preferences
                </button>
              </div>
            </section>
          )}

        </main>
      </div>
    </div>
  );
}
