
const express = require("express");

const router = express.Router();

const {
  createAdmin
} = require("../controllers/adminController");

const {
  getPendingApprovals,
  approveRegistration,
  rejectRegistration
} = require("../controllers/adminApprovalController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// One-time secure admin setup
router.post("/setup", createAdmin);

// Admin-only registration approval routes
router.get(
  "/pending-approvals",
  protect,
  authorize("admin"),
  getPendingApprovals
);

router.patch(
  "/approve/:userId",
  protect,
  authorize("admin"),
  approveRegistration
);

router.patch(
  "/reject/:userId",
  protect,
  authorize("admin"),
  rejectRegistration
);

module.exports = router;
