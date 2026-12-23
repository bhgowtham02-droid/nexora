
const express = require("express");

const router = express.Router();

const {
  createPerformance,
  getAllPerformance,
  getMyPerformance,
  getEmployeePerformance,
  updatePerformance,
  deletePerformance
} = require("../controllers/performanceController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All performance routes require authentication
router.use(protect);

// Employee: View only their own performance reviews
router.get("/my", authorize("employee"), getMyPerformance);

// Admin: Create performance review
router.post("/", authorize("admin"), createPerformance);

// Admin: View all performance reviews
router.get("/", authorize("admin"), getAllPerformance);

// Admin: View one employee's performance reviews
router.get("/employee/:employeeId", authorize("admin"), getEmployeePerformance);

// Admin: Update performance review
router.put("/:id", authorize("admin"), updatePerformance);

// Admin: Delete performance review
router.delete("/:id", authorize("admin"), deletePerformance);

module.exports = router;
