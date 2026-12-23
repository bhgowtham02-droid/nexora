
const express = require("express");

const router = express.Router();

const {
  createPayroll,
  getAllPayroll,
  getMyPayroll,
  getEmployeePayroll,
  updatePaymentStatus
} = require("../controllers/payrollController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All payroll routes require authentication
router.use(protect);

// Employee: View only their own payroll
router.get("/my", authorize("employee"), getMyPayroll);

// Admin: Create payroll
router.post("/", authorize("admin"), createPayroll);

// Admin: View all payroll records
router.get("/", authorize("admin"), getAllPayroll);

// Admin: View payroll for a specific employee
router.get("/employee/:employeeId", authorize("admin"), getEmployeePayroll);

// Admin: Update payment status
router.patch("/:id/status", authorize("admin"), updatePaymentStatus);

module.exports = router;
