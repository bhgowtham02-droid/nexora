
const express = require("express");
const router = express.Router();

const {
  createShift,
  getShifts,
  getShiftById,
  updateShift,
  deleteShift
} = require("../controllers/shiftController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All shift management routes require admin authentication.
router.use(protect);
router.use(authorize("admin"));

router.post("/", createShift);
router.get("/", getShifts);
router.get("/:id", getShiftById);
router.put("/:id", updateShift);
router.delete("/:id", deleteShift);

module.exports = router;
