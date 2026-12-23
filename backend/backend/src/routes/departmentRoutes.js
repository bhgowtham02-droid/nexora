const express = require("express");

const router = express.Router();

const {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} = require("../controllers/departmentController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All department APIs require login and admin role
router.use(protect);
router.use(authorize("admin"));

// Create department
router.post("/", createDepartment);

// Get all departments
router.get("/", getDepartments);

// Get department by MongoDB ID
router.get("/:id", getDepartmentById);

// Update department
router.put("/:id", updateDepartment);

// Delete department
router.delete("/:id", deleteDepartment);

module.exports = router;