const express = require("express");

const router = express.Router();

const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee
} = require("../controllers/employeeController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All routes require a valid login token
router.use(protect);

// Only Admin can create employees
router.post("/", authorize("admin"), createEmployee);

// Only Admin can view all employees
router.get("/", authorize("admin"), getEmployees);

// Admin can view any employee; employee can view own record
router.get("/:id", async (req, res, next) => {
  if (req.user.role === "admin") {
    return next();
  }

  if (
    req.user.role === "employee" &&
    req.user.employee &&
    req.user.employee.toString() === req.params.id
  ) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "You cannot access another employee's information."
  });
}, getEmployeeById);

// Only Admin can update employee records
router.put("/:id", authorize("admin"), updateEmployee);

// Only Admin can delete employee records
router.delete("/:id", authorize("admin"), deleteEmployee);

module.exports = router;