
const Shift = require("../models/Shift");
const Employee = require("../models/Employee");

// CREATE SHIFT
exports.createShift = async (req, res) => {
  try {
    const {
      name,
      code,
      start,
      end,
      breakTime,
      days,
      status
    } = req.body;

    if (!name || !code || !start || !end) {
      return res.status(400).json({
        success: false,
        message: "Name, code, start time and end time are required."
      });
    }

    const normalizedCode = code.trim().toUpperCase();

    const existingShift = await Shift.findOne({
      code: normalizedCode
    });

    if (existingShift) {
      return res.status(409).json({
        success: false,
        message: "Shift code already exists."
      });
    }

    const shiftId = `SHF${Date.now().toString().slice(-8)}`;

    const shift = await Shift.create({
      shiftId,
      name: name.trim(),
      code: normalizedCode,
      start,
      end,
      breakTime: breakTime === undefined ? 60 : Number(breakTime),
      days: days || "Mon - Fri",
      status: status || "Active"
    });

    return res.status(201).json({
      success: true,
      message: "Shift created successfully.",
      shift
    });

  } catch (error) {
    console.error("Create shift error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create shift."
    });
  }
};


// GET ALL SHIFTS
exports.getShifts = async (req, res) => {
  try {
    const shifts = await Shift.find().sort({ createdAt: -1 });

    const employees = await Employee.find({
      shift: { $in: shifts.map((shift) => shift._id) }
    }).select("shift");

    const employeeCounts = {};

    employees.forEach((employee) => {
      const shiftId = employee.shift?.toString();

      if (shiftId) {
        employeeCounts[shiftId] =
          (employeeCounts[shiftId] || 0) + 1;
      }
    });

    const result = shifts.map((shift) => ({
      ...shift.toObject(),
      employees: employeeCounts[shift._id.toString()] || 0
    }));

    return res.status(200).json({
      success: true,
      count: result.length,
      shifts: result
    });

  } catch (error) {
    console.error("Get shifts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch shifts."
    });
  }
};


// GET SHIFT BY ID
exports.getShiftById = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);

    if (!shift) {
      return res.status(404).json({
        success: false,
        message: "Shift not found."
      });
    }

    const employeeCount = await Employee.countDocuments({
      shift: shift._id
    });

    return res.status(200).json({
      success: true,
      shift: {
        ...shift.toObject(),
        employees: employeeCount
      }
    });

  } catch (error) {
    console.error("Get shift error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch shift."
    });
  }
};


// UPDATE SHIFT
exports.updateShift = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "code",
      "start",
      "end",
      "breakTime",
      "days",
      "status"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === "code"
            ? String(req.body[field]).trim().toUpperCase()
            : req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided."
      });
    }

    const shift = await Shift.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!shift) {
      return res.status(404).json({
        success: false,
        message: "Shift not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Shift updated successfully.",
      shift
    });

  } catch (error) {
    console.error("Update shift error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Shift code already exists."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update shift."
    });
  }
};


// DELETE SHIFT
exports.deleteShift = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);

    if (!shift) {
      return res.status(404).json({
        success: false,
        message: "Shift not found."
      });
    }

    const assignedEmployees = await Employee.countDocuments({
      shift: shift._id
    });

    if (assignedEmployees > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete this shift. ${assignedEmployees} employees are assigned to it.`
      });
    }

    await shift.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Shift deleted successfully."
    });

  } catch (error) {
    console.error("Delete shift error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete shift."
    });
  }
};
