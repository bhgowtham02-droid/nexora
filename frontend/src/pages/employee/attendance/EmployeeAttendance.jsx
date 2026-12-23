
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  startRegistration,
  startAuthentication
} from "@simplewebauthn/browser";

import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Coffee,
  Timer,
  ChevronLeft,
  ChevronRight,
  ArrowDownToLine,
  MapPin,
  CalendarCheck,
  TrendingUp,
  Fingerprint,
  LoaderCircle
} from "lucide-react";

import {
  getMyAttendance,
  getWebAuthnStatus,
  getWebAuthnRegistrationOptions,
  verifyWebAuthnRegistration,
  getAttendanceAuthenticationOptions,
  verifyAttendanceAction
} from "../../services/api";

import "./EmployeeAttendance.css";

// ==============================
// DATE AND TIME HELPERS
// ==============================

const getDateKey = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatTime = (value) => {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
};

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatHours = (checkIn, checkOut) => {
  if (!checkIn) return "--";

  if (!checkOut) return "In progress";

  const difference =
    new Date(checkOut).getTime() -
    new Date(checkIn).getTime();

  if (!Number.isFinite(difference) || difference < 0) {
    return "--";
  }

  const totalMinutes = Math.floor(difference / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
};

const getAttendanceArray = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.attendance)) {
    return data.attendance;
  }

  if (Array.isArray(data?.records)) {
    return data.records;
  }

  if (Array.isArray(data?.data?.attendance)) {
    return data.data.attendance;
  }

  return [];
};

const getWebAuthnOptions = (data) => {
  return (
    data?.options ||
    data?.registrationOptions ||
    data?.authenticationOptions ||
    data?.data?.options ||
    data
  );
};

// ==============================
// MAIN COMPONENT
// ==============================

export default function EmployeeAttendance() {
  const [records, setRecords] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [notice, setNotice] = useState({
    type: "",
    message: ""
  });

  // ==============================
  // LOAD ATTENDANCE
  // ==============================

  const loadAttendance = useCallback(async () => {
    try {
      const data = await getMyAttendance();

      const attendanceRecords = getAttendanceArray(data);

      setRecords(
        attendanceRecords.sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        )
      );
    } catch (error) {
      setNotice({
        type: "error",
        message: error.message || "Unable to load attendance."
      });
    }
  }, []);

  // ==============================
  // LOAD WINDOWS HELLO STATUS
  // ==============================

  const loadWebAuthnStatus = useCallback(async () => {
    try {
      const data = await getWebAuthnStatus();

      const credentials =
        data?.credentials ||
        data?.data?.credentials ||
        [];

      const registered =
        data?.registered === true ||
        data?.isRegistered === true ||
        data?.data?.registered === true ||
        credentials.length > 0;

      setIsRegistered(registered);
    } catch (error) {
      setIsRegistered(false);

      setNotice({
        type: "error",
        message:
          error.message ||
          "Unable to check Windows Hello registration."
      });
    }
  }, []);

  // ==============================
  // INITIAL PAGE LOAD
  // ==============================

  useEffect(() => {
    const initializePage = async () => {
      setLoading(true);

      await Promise.all([
        loadAttendance(),
        loadWebAuthnStatus()
      ]);

      setLoading(false);
    };

    initializePage();
  }, [loadAttendance, loadWebAuthnStatus]);

  // ==============================
  // TODAY'S ATTENDANCE
  // ==============================

  const todayRecord = useMemo(() => {
    const todayKey = getDateKey(new Date());

    return records.find(
      (record) => getDateKey(record.date) === todayKey
    );
  }, [records]);

  const today = {
    checkIn: todayRecord?.checkIn
      ? formatTime(todayRecord.checkIn)
      : "",

    checkOut: todayRecord?.checkOut
      ? formatTime(todayRecord.checkOut)
      : "",

    checkedIn: Boolean(
      todayRecord?.checkIn && !todayRecord?.checkOut
    )
  };

  // ==============================
  // WINDOWS HELLO REGISTRATION
  // ==============================

  const handleRegisterWindowsHello = async () => {
    try {
      setProcessing(true);

      setNotice({
        type: "",
        message: ""
      });

      const optionResponse =
        await getWebAuthnRegistrationOptions();

      const options = getWebAuthnOptions(optionResponse);

      const registrationResponse =
        await startRegistration({
          optionsJSON: options
        });

      await verifyWebAuthnRegistration(
        registrationResponse,
        "Windows Hello"
      );

      await loadWebAuthnStatus();

      setNotice({
        type: "success",
        message:
          "Windows Hello has been registered successfully."
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error.name === "NotAllowedError"
            ? "Windows Hello registration was cancelled or not completed."
            : error.message || "Windows Hello registration failed."
      });
    } finally {
      setProcessing(false);
    }
  };

  // ==============================
  // WINDOWS HELLO ATTENDANCE
  // ==============================

  const handleAttendance = async (action) => {
    try {
      setProcessing(true);

      setNotice({
        type: "",
        message: ""
      });

      const optionResponse =
        await getAttendanceAuthenticationOptions(action);

      const options = getWebAuthnOptions(optionResponse);

      const authenticationResponse =
        await startAuthentication({
          optionsJSON: options
        });

      const result = await verifyAttendanceAction(
        authenticationResponse,
        action
      );

      await loadAttendance();

      setNotice({
        type: "success",
        message:
          result.message ||
          (action === "check-in"
            ? "Check In completed successfully."
            : "Check Out completed successfully.")
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error.name === "NotAllowedError"
            ? "Windows Hello verification was cancelled or not completed."
            : error.message || "Attendance verification failed."
      });
    } finally {
      setProcessing(false);
    }
  };

  // ==============================
  // MONTH CALENDAR
  // ==============================

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    )
  ];

  const changeMonth = (direction) => {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );
  };

  const monthlyRecords = useMemo(() => {
    return records.filter((record) => {
      const date = new Date(record.date);

      return (
        date.getFullYear() === year &&
        date.getMonth() === month
      );
    });
  }, [records, year, month]);

  const attendanceDays = useMemo(() => {
    const days = {};

    monthlyRecords.forEach((record) => {
      const date = new Date(record.date);
      const day = date.getDate();

      const status = (record.status || "").toLowerCase();

      if (status === "present") {
        days[day] = "present";
      } else if (status === "late") {
        days[day] = "late";
      } else if (status === "absent") {
        days[day] = "absent";
      } else if (
        status === "on leave" ||
        status === "leave"
      ) {
        days[day] = "leave";
      }
    });

    return days;
  }, [monthlyRecords]);

  // ==============================
  // MONTHLY STATISTICS
  // ==============================

  const presentDays = monthlyRecords.filter(
    (record) =>
      ["present", "late"].includes(
        (record.status || "").toLowerCase()
      )
  ).length;

  const absentDays = monthlyRecords.filter(
    (record) =>
      (record.status || "").toLowerCase() === "absent"
  ).length;

  const leaveDays = monthlyRecords.filter(
    (record) =>
      ["on leave", "leave"].includes(
        (record.status || "").toLowerCase()
      )
  ).length;

  const weeklyOffDays = Array.from(
    { length: daysInMonth },
    (_, index) => new Date(year, month, index + 1)
  ).filter(
    (date) => date.getDay() === 0 || date.getDay() === 6
  ).length;

  const attendanceRate =
    presentDays + absentDays > 0
      ? (
          (presentDays / (presentDays + absentDays)) *
          100
        ).toFixed(1)
      : "0.0";

  const stats = [
    {
      title: "Present Days",
      value: String(presentDays).padStart(2, "0"),
      note: "This month",
      icon: CheckCircle2,
      color: "green"
    },
    {
      title: "Absent Days",
      value: String(absentDays).padStart(2, "0"),
      note: "This month",
      icon: XCircle,
      color: "red"
    },
    {
      title: "Leave Taken",
      value: String(leaveDays).padStart(2, "0"),
      note: "This month",
      icon: CalendarDays,
      color: "orange"
    },
    {
      title: "Attendance Rate",
      value: `${attendanceRate}%`,
      note: "Monthly attendance",
      icon: TrendingUp,
      color: "blue"
    }
  ];

  // ==============================
  // EXPORT CSV
  // ==============================

  const downloadCSV = () => {
    const header = [
      "Date",
      "Day",
      "Check In",
      "Check Out",
      "Working Hours",
      "Status"
    ];

    const rows = records.map((record) => {
      const date = new Date(record.date);

      return [
        formatDate(record.date),
        date.toLocaleDateString("en-IN", {
          weekday: "long"
        }),
        formatTime(record.checkIn),
        formatTime(record.checkOut),
        formatHours(record.checkIn, record.checkOut),
        record.status || "--"
      ];
    });

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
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
    link.download = "NEXORA_Attendance_History.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ==============================
  // PAGE UI
  // ==============================

  return (
    <div className="ea-page">

      <div className="ea-page-heading">
        <div>
          <span className="ea-eyebrow">
            EMPLOYEE SELF SERVICE
          </span>

          <h1>My Attendance</h1>

          <p>
            Track your working hours, attendance and daily check-in activity.
          </p>
        </div>

        <button
          className="ea-export-btn"
          onClick={downloadCSV}
          disabled={loading}
        >
          <ArrowDownToLine size={17} />
          Export Attendance
        </button>
      </div>

      {/* Attendance statistics */}

      <section className="ea-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="ea-stat-card" key={item.title}>
              <div className="ea-stat-top">
                <div className={`ea-stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <p>{item.title}</p>
              <h2>{loading ? "--" : item.value}</h2>
              <span>{item.note}</span>
            </div>
          );
        })}
      </section>

      {/* Check in and check out */}

      <section className="ea-live-card">
        <div className="ea-live-header">
          <div>
            <span className="ea-eyebrow">
              DAILY TIME TRACKER
            </span>

            <h2>Today's Attendance</h2>

            <p>
              Record your workday activity using Windows Hello.
            </p>
          </div>

          <span
            className={`ea-live-badge ${
              today.checkedIn ? "active" : "inactive"
            }`}
          >
            <span />

            {today.checkedIn
              ? "Currently Working"
              : today.checkOut
                ? "Checked Out"
                : "Not Checked In"}
          </span>
        </div>

        <div className="ea-live-details">
          <div className="ea-live-time">
            <div className="ea-live-time-icon">
              <Clock3 size={22} />
            </div>

            <div>
              <span>CHECK IN TIME</span>
              <strong>{today.checkIn || "--:--"}</strong>
              <small>Today's arrival time</small>
            </div>
          </div>

          <div className="ea-live-time">
            <div className="ea-live-time-icon checkout">
              <Timer size={22} />
            </div>

            <div>
              <span>CHECK OUT TIME</span>
              <strong>{today.checkOut || "--:--"}</strong>

              <small>
                {today.checkOut
                  ? "Today's departure time"
                  : "Not checked out yet"}
              </small>
            </div>
          </div>

          <div className="ea-live-time">
            <div className="ea-live-time-icon location">
              <MapPin size={22} />
            </div>

            <div>
              <span>WORK LOCATION</span>
              <strong>Office</strong>
              <small>Tirupati Office</small>
            </div>
          </div>
        </div>

        <div className="ea-live-actions">

          {loading ? (
            <button className="ea-checkin-btn" disabled>
              <LoaderCircle size={18} />
              Loading...
            </button>
          ) : !isRegistered ? (
            <button
              className="ea-checkin-btn"
              onClick={handleRegisterWindowsHello}
              disabled={processing}
            >
              {processing ? (
                <LoaderCircle size={18} />
              ) : (
                <Fingerprint size={18} />
              )}

              {processing
                ? "Registering..."
                : "Register Windows Hello"}
            </button>
          ) : today.checkedIn ? (
            <button
              className="ea-checkout-btn"
              onClick={() => handleAttendance("check-out")}
              disabled={processing}
            >
              {processing ? (
                <LoaderCircle size={18} />
              ) : (
                <ArrowDownToLine size={18} />
              )}

              {processing ? "Verifying..." : "Check Out"}
            </button>
          ) : today.checkOut ? (
            <button className="ea-checkin-btn" disabled>
              <CheckCircle2 size={18} />
              Today's Attendance Completed
            </button>
          ) : (
            <button
              className="ea-checkin-btn"
              onClick={() => handleAttendance("check-in")}
              disabled={processing}
            >
              {processing ? (
                <LoaderCircle size={18} />
              ) : (
                <CheckCircle2 size={18} />
              )}

              {processing ? "Verifying..." : "Check In"}
            </button>
          )}

          <span>
            <Fingerprint size={15} />
            {isRegistered
              ? "Windows Hello verification enabled"
              : "Register Windows Hello to mark attendance"}
          </span>
        </div>

        {notice.message && (
          <div
            className={`ea-notice ${
              notice.type === "error" ? "error" : "success"
            }`}
            role="status"
          >
            {notice.message}
          </div>
        )}
      </section>

      {/* Calendar and monthly summary */}

      <section className="ea-calendar-grid">

        <div className="ea-panel ea-calendar-panel">
          <div className="ea-panel-heading">
            <div>
              <h2>Attendance Calendar</h2>
              <p>View your attendance month by month.</p>
            </div>

            <div className="ea-calendar-icon">
              <CalendarDays size={20} />
            </div>
          </div>

          <div className="ea-calendar-navigation">
            <h3>
              {currentMonth.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric"
              })}
            </h3>

            <div>
              <button
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="ea-calendar-weekdays">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <span key={day}>{day}</span>
              )
            )}
          </div>

          <div className="ea-calendar-days">
            {calendarCells.map((day, index) => {
              const dateKey = day
                ? getDateKey(new Date(year, month, day))
                : "";

              const isToday =
                dateKey === getDateKey(new Date());

              const weekend =
                day &&
                (
                  new Date(year, month, day).getDay() === 0 ||
                  new Date(year, month, day).getDay() === 6
                );

              const status = day
                ? attendanceDays[day] || (weekend ? "weekend" : "")
                : "";

              return (
                <div
                  key={`${day}-${index}`}
                  className={`ea-calendar-day ${status} ${
                    isToday ? "today" : ""
                  }`}
                >
                  {day && (
                    <>
                      <span>{day}</span>
                      {status && <i />}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="ea-calendar-legend">
            <span><i className="present" /> Present</span>
            <span><i className="late" /> Late</span>
            <span><i className="weekend" /> Weekend</span>
            <span><i className="absent" /> Absent</span>
          </div>
        </div>

        <div className="ea-panel ea-summary-panel">
          <div className="ea-panel-heading">
            <div>
              <h2>Monthly Summary</h2>
              <p>Your attendance breakdown.</p>
            </div>

            <div className="ea-calendar-icon">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="ea-summary-highlight">
            <div>
              <span>Attendance Rate</span>
              <h2>{attendanceRate}%</h2>
              <small>Based on recorded attendance</small>
            </div>

            <div className="ea-summary-circle">
              <span>{Math.round(Number(attendanceRate))}%</span>
            </div>
          </div>

          <div className="ea-summary-row">
            <span><i className="present" /> Present Days</span>
            <strong>{presentDays} Days</strong>
          </div>

          <div className="ea-summary-row">
            <span><i className="absent" /> Absent Days</span>
            <strong>{absentDays} Days</strong>
          </div>

          <div className="ea-summary-row">
            <span><i className="leave" /> Leave Taken</span>
            <strong>{leaveDays} Days</strong>
          </div>

          <div className="ea-summary-row">
            <span><i className="weekend" /> Weekly Off</span>
            <strong>{weeklyOffDays} Days</strong>
          </div>

          <div className="ea-summary-footer">
            <CalendarCheck size={17} />
            Monthly report based on backend records
          </div>
        </div>
      </section>

      {/* Attendance history */}

      <section className="ea-panel ea-history-panel">
        <div className="ea-panel-heading">
          <div>
            <h2>Attendance History</h2>
            <p>Your recent daily attendance records.</p>
          </div>

          <span className="ea-record-count">
            {loading ? "Loading..." : `${records.length} Records`}
          </span>
        </div>

        <div className="ea-table-wrap">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Day</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Working Hours</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center" }}>
                    No attendance records found.
                  </td>
                </tr>
              )}

              {records.map((record) => {
                const date = new Date(record.date);

                const status = record.status || "Present";

                return (
                  <tr key={record._id || record.date}>
                    <td>
                      <strong>{formatDate(record.date)}</strong>
                    </td>

                    <td>
                      {date.toLocaleDateString("en-IN", {
                        weekday: "long"
                      })}
                    </td>

                    <td>{formatTime(record.checkIn)}</td>
                    <td>{formatTime(record.checkOut)}</td>

                    <td>
                      {formatHours(
                        record.checkIn,
                        record.checkOut
                      )}
                    </td>

                    <td>
                      <span
                        className={`ea-status ${status.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="ea-note">
        <Coffee size={17} />
        <span>
          Attendance records are retrieved from NEXORA. Windows Hello
          verification is required for Check In and Check Out.
        </span>
      </div>

    </div>
  );
}
