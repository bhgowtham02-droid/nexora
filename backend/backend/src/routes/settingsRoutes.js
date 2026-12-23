
const express = require("express");

const router = express.Router();

const {
  getSettings,
  updateCompanySettings,
  updateNotificationSettings,
  updatePreferences,
  updateAdminProfile,
  changePassword
} = require("../controllers/settingsController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All settings routes require admin authentication
router.use(protect);
router.use(authorize("admin"));

// Get all settings
router.get("/", getSettings);

// Update company information
router.put("/company", updateCompanySettings);

// Update administrator profile
router.put("/profile", updateAdminProfile);

// Update notification preferences
router.put("/notifications", updateNotificationSettings);

// Update system preferences
router.put("/preferences", updatePreferences);

// Change administrator password
router.put("/password", changePassword);

module.exports = router;
