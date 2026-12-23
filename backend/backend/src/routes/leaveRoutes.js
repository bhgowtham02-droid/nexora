
const express = require("express");

const router = express.Router();

const {
  applyLeave,
  getAllLeaves,
  getMyLeaves,
  updateLeaveStatus
} = require("../controllers/leaveController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All leave routes require authentication
router.use(protect);

// Employee: Submit leave application
router.post("/", authorize("employee"), applyLeave);

// Admin: View all leave applications
router.get("/", authorize("admin"), getAllLeaves);

// Employee: View own leave applications
router.get("/my", authorize("employee"), getMyLeaves);

// Admin: Approve or reject leave application
router.patch("/:id/status", authorize("admin"), updateLeaveStatus);

module.exports = router;
