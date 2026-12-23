
const express = require("express");

const router = express.Router();

const {
  getEmployeeSettings,
  updateEmployeeProfile,
  updateEmployeePreferences,
  updateEmployeeNotifications,
  changeEmployeePassword
} = require("../controllers/employeeSettingsController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Require valid authentication and employee role
router.use(protect);
router.use(authorize("employee"));

// Load employee settings
router.get("/", getEmployeeSettings);

// Update employee profile
router.put("/profile", updateEmployeeProfile);

// Update employee preferences
router.put("/preferences", updateEmployeePreferences);

// Update employee notifications
router.put("/notifications", updateEmployeeNotifications);

// Change employee password
router.put("/password", changeEmployeePassword);

module.exports = router;
