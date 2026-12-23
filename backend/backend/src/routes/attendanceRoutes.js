
const express = require("express");

const router = express.Router();

const {
  getAllAttendance,
  getMyAttendance,
  getEmployeeAttendance,
  adminManualAttendance
} = require("../controllers/attendanceController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All attendance routes require authentication
router.use(protect);

// Admin: View all attendance
router.get(
  "/",
  authorize("admin"),
  getAllAttendance
);

// Employee: View own attendance
router.get(
  "/my",
  authorize("employee"),
  getMyAttendance
);

// Admin: View specific employee attendance
router.get(
  "/employee/:employeeId",
  authorize("admin"),
  getEmployeeAttendance
);

// Admin ONLY: Create or correct manual attendance
router.post(
  "/manual",
  authorize("admin"),
  adminManualAttendance
);

module.exports = router;
