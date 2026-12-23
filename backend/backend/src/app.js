
const express = require("express");
const cors = require("cors");

// ==============================
// IMPORT ROUTES
// ==============================

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const payrollRoutes = require("./routes/payrollRoutes");
const performanceRoutes = require("./routes/performanceRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const employeeSettingsRoutes = require("./routes/employeeSettingsRoutes");
const shiftRoutes = require("./routes/shiftRoutes");
const webauthnRoutes = require("./routes/webauthnRoutes");

// ==============================
// EXPRESS APP
// ==============================

const app = express();

// ==============================
// MIDDLEWARE
// ==============================

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json());

// ==============================
// API ROUTES
// ==============================

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/performance", performanceRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/employee-settings", employeeSettingsRoutes);
app.use("/api/shifts", shiftRoutes);

// WebAuthn security routes
app.use("/api/webauthn", webauthnRoutes);

// ==============================
// WELCOME ROUTE
// ==============================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    application: "NEXORA",
    message: "Welcome to NEXORA HRMS API",
    modules: [
      "Authentication",
      "Employee Management",
      "Department Management",
      "Attendance Management",
      "Leave Management",
      "Payroll Management",
      "Performance Management",
      "Admin Settings",
      "Employee Settings",
      "Shift Management",
      "WebAuthn Security"
    ]
  });
});

// ==============================
// UNKNOWN ROUTE HANDLER
// ==============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// ==============================
// GLOBAL ERROR HANDLER
// ==============================

app.use((err, req, res, next) => {
  console.error("NEXORA API Error:", err.message);

  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

module.exports = app;
