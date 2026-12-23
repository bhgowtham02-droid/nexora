
import React, { useEffect, useState } from "react";

import {
  Clock3,
  CalendarDays,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  CalendarCheck,
  Bell,
  CheckCircle2,
  Coffee,
  BriefcaseBusiness,
  CircleUserRound,
  ClipboardList,
  Megaphone,
  MapPin
} from "lucide-react";

import {
  getCurrentUser,
  getEmployeeById
} from "../../../services/api";

import "./EmployeeDashboard.css";

export default function EmployeeDashboard() {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        setLoading(true);
        setError("");

        const currentUser = getCurrentUser();

        if (!currentUser || !currentUser.employee) {
          throw new Error("Employee login information not found. Please log in again.");
        }

        const response = await getEmployeeById(currentUser.employee);

        if (!response.success || !response.employee) {
          throw new Error("Unable to load employee information.");
        }

        setEmployee(response.employee);
      } catch (err) {
        setError(err.message || "Unable to load employee details.");
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, []);

  const stats = [
    {
      title: "Attendance",
      value: "--",
      suffix: "Days",
      note: "Attendance summary",
      icon: CalendarCheck,
      color: "blue",
      trend: "Monthly"
    },
    {
      title: "Leave Balance",
      value: "--",
      suffix: "Days Available",
      note: "Leave information",
      icon: CalendarDays,
      color: "orange",
      trend: "Available"
    },
    {
      title: "Monthly Salary",
      value: employee
        ? `₹${Number(employee.salary || 0).toLocaleString("en-IN")}`
        : "--",
      suffix: "Per Month",
      note: "Employee salary",
      icon: Wallet,
      color: "green",
      trend: "Salary"
    },
    {
      title: "Performance",
      value: "--",
      suffix: "/ 5.0 Rating",
      note: "Latest performance score",
      icon: TrendingUp,
      color: "purple",
      trend: "Latest"
    }
  ];

  const activities = [
    {
      title: "Welcome to NEXORA",
      description: "Your employee workspace is ready.",
      time: "Today",
      icon: CheckCircle2,
      color: "green"
    },
    {
      title: "Employee profile",
      description: "Your employee information is available.",
      time: "Today",
      icon: CircleUserRound,
      color: "blue"
    },
    {
      title: "Stay updated",
      description: "Check your workspace regularly for updates.",
      time: "Today",
      icon: Bell,
      color: "purple"
    }
  ];

  if (loading) {
    return (
      <div className="ew-dashboard">
        <div className="ew-panel">
          Loading your employee dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ew-dashboard">
        <div className="ew-panel">
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ew-dashboard">

      {/* Welcome Section */}
      <section className="ew-welcome">
        <div className="ew-welcome-content">
          <span className="ew-welcome-label">
            MY WORKSPACE
          </span>

          <h1>Welcome, {employee.name}! 👋</h1>

          <p>
            Welcome to your workspace. Here's what's happening
            with your work today.
          </p>

          <div className="ew-welcome-date">
            <CalendarDays size={16} />
            {formattedDate}
          </div>
        </div>

        <div className="ew-welcome-illustration">
          <div className="ew-illustration-circle">
            <BriefcaseBusiness size={55} strokeWidth={1.4} />
          </div>
          <div className="ew-illustration-small">
            <CheckCircle2 size={19} />
          </div>
        </div>
      </section>

      {/* Employee Information */}
      <section className="ew-employee-strip">
        <div className="ew-employee-avatar">
          <CircleUserRound size={34} />
        </div>

        <div className="ew-employee-info">
          <h3>{employee.name}</h3>
          <p>{employee.designation} · {employee.employeeId}</p>
        </div>

        <div className="ew-employee-divider" />

        <div className="ew-employee-detail">
          <span>Department</span>
          <strong>{employee.department || "Not assigned"}</strong>
        </div>

        <div className="ew-employee-divider" />

        <div className="ew-employee-detail">
          <span>Employment Type</span>
          <strong>{employee.employmentType || "Full-Time"}</strong>
        </div>

        <div className="ew-employee-status">
          <span />
          {employee.status}
        </div>
      </section>

      {/* Overview Heading */}
      <div className="ew-section-heading">
        <div>
          <h2>Your Overview</h2>
          <p>A quick look at your work information.</p>
        </div>

        <span className="ew-updated-label">
          <span />
          Updated today
        </span>
      </div>

      {/* Statistics */}
      <section className="ew-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="ew-stat-card" key={item.title}>
              <div className="ew-stat-top">
                <div className={`ew-stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>

                <span className={`ew-stat-trend ${item.color}`}>
                  {item.trend}
                </span>
              </div>

              <p className="ew-stat-title">{item.title}</p>

              <div className="ew-stat-value">
                <h3>{item.value}</h3>
                <span>{item.suffix}</span>
              </div>

              <p className="ew-stat-note">{item.note}</p>
            </div>
          );
        })}
      </section>

      {/* Main Workspace Grid */}
      <section className="ew-main-grid">

        {/* Attendance */}
        <div className="ew-panel ew-attendance-panel">
          <div className="ew-panel-heading">
            <div>
              <h2>Today's Attendance</h2>
              <p>Your attendance activity for today</p>
            </div>

            <div className="ew-panel-icon blue">
              <Clock3 size={20} />
            </div>
          </div>

          <div className="ew-attendance-status">
            <div className="ew-present-indicator">
              <CheckCircle2 size={19} />
              <span>Attendance information</span>
            </div>

            <span className="ew-live-status">Employee</span>
          </div>

          <div className="ew-time-grid">
            <div className="ew-time-box">
              <span>CHECK IN</span>
              <h3>--:--</h3>
              <p>Today's arrival</p>
            </div>

            <div className="ew-time-box">
              <span>CHECK OUT</span>
              <h3>--:--</h3>
              <p>Today's departure</p>
            </div>
          </div>

          <div className="ew-working-hours">
            <div>
              <span>Working hours</span>
              <strong>Not available</strong>
            </div>

            <div className="ew-hours-track">
              <div />
            </div>
            <p>Your attendance details will appear here.</p>
          </div>

          <button className="ew-text-button" type="button">
            View Attendance <ArrowRight size={16} />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="ew-panel ew-quick-panel">
          <div className="ew-panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Frequently used services</p>
            </div>

            <div className="ew-panel-icon purple">
              <ArrowUpRight size={20} />
            </div>
          </div>

          <div className="ew-quick-actions">
            <button type="button" className="ew-quick-action">
              <div className="ew-quick-icon blue">
                <CalendarDays size={21} />
              </div>
              <div>
                <strong>Apply for Leave</strong>
                <span>Submit a leave request</span>
              </div>
              <ArrowRight size={17} />
            </button>

            <button type="button" className="ew-quick-action">
              <div className="ew-quick-icon green">
                <Wallet size={21} />
              </div>
              <div>
                <strong>View Payslip</strong>
                <span>Check salary details</span>
              </div>
              <ArrowRight size={17} />
            </button>

            <button type="button" className="ew-quick-action">
              <div className="ew-quick-icon orange">
                <ClipboardList size={21} />
              </div>
              <div>
                <strong>My Performance</strong>
                <span>View your progress</span>
              </div>
              <ArrowRight size={17} />
            </button>

            <button type="button" className="ew-quick-action">
              <div className="ew-quick-icon purple">
                <CircleUserRound size={21} />
              </div>
              <div>
                <strong>My Profile</strong>
                <span>Manage personal details</span>
              </div>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Workspace */}
      <section className="ew-bottom-grid">

        {/* Recent Activities */}
        <div className="ew-panel ew-activity-panel">
          <div className="ew-panel-heading">
            <div>
              <h2>Recent Activities</h2>
              <p>Your latest workspace updates</p>
            </div>

            <button className="ew-view-all" type="button">
              View all <ArrowRight size={15} />
            </button>
          </div>

          <div className="ew-activity-list">
            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <div className="ew-activity-item" key={activity.title}>
                  <div className={`ew-activity-icon ${activity.color}`}>
                    <Icon size={19} />
                  </div>

                  <div className="ew-activity-content">
                    <strong>{activity.title}</strong>
                    <p>{activity.description}</p>
                  </div>

                  <span className="ew-activity-time">
                    {activity.time}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Announcements */}
        <div className="ew-panel ew-announcement-panel">
          <div className="ew-panel-heading">
            <div>
              <h2>Company Updates</h2>
              <p>Important announcements</p>
            </div>

            <div className="ew-panel-icon orange">
              <Megaphone size={20} />
            </div>
          </div>

          <div className="ew-announcement-content">
            <div className="ew-announcement-tag">
              <Bell size={13} /> ANNOUNCEMENT
            </div>

            <h3>Welcome to your NEXORA workspace!</h3>

            <p>
              Stay connected with company updates, HR notifications
              and important employee information here.
            </p>

            <div className="ew-announcement-footer">
              <span>
                <MapPin size={14} /> HR Department
              </span>
              <span>{formattedDate}</span>
            </div>
          </div>

          <div className="ew-holiday-note">
            <Coffee size={18} />
            <div>
              <strong>Stay productive!</strong>
              <span>Take regular breaks and maintain your work-life balance.</span>
            </div>
          </div>
        </div>

      </section>

      <div className="ew-demo-note">
        <span>i</span>
        Your personal employee information is loaded from your NEXORA account.
      </div>

    </div>
  );
}
