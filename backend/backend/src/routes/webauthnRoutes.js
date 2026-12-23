
const express = require("express");
const router = express.Router();

const {
  generateRegistrationOptions,
  verifyRegistration,
  getWebAuthnStatus,
  generateAttendanceOptions,
  verifyAttendance
} = require("../controllers/webauthnController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All WebAuthn operations require normal login
router.use(protect);

// Only employees can register their attendance credential
router.post(
  "/register/options",
  authorize("employee"),
  generateRegistrationOptions
);

router.post(
  "/register/verify",
  authorize("employee"),
  verifyRegistration
);

// Check registered Windows Hello credentials
router.get(
  "/status",
  authorize("employee"),
  getWebAuthnStatus
);

// Generate a challenge for Check In or Check Out
router.post(
  "/attendance/options",
  authorize("employee"),
  generateAttendanceOptions
);

// Verify Windows Hello and record attendance
router.post(
  "/attendance/verify",
  authorize("employee"),
  verifyAttendance
);

module.exports = router;
