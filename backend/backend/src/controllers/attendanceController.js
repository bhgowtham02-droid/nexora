
const mongoose = require("mongoose");

const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");

// ==============================
// DATE HELPERS
// ==============================

const getToday = () => {
  const now = new Date();

  return new Date(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )
  );
};

const getManualDate = (dateString) => {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
};

const getManualDateTime = (dateString, timeString) => {
  if (
    typeof timeString !== "string" ||
    !/^([01]\d|2[0-3]):([0-5]\d)$/.test(timeString)
  ) {
    return null;
  }

  const dateTime = new Date(`${dateString}T${timeString}:00`);

  return Number.isNaN(dateTime.getTime()) ? null : dateTime;
};

// ==============================
// ADMIN: GET ALL ATTENDANCE
// ==============================

exports.getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate(
        "employee",
        "employeeId name email department designation"
      )
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      attendance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch attendance.",
      error: error.message
    });
  }
};

// ==============================
// EMPLOYEE: GET OWN ATTENDANCE
// ==============================

exports.getMyAttendance = async (req, res) => {
  try {
    if (!req.user.employee) {
      return res.status(400).json({
        success: false,
        message: "Employee profile is not linked to this account."
      });
    }

    const attendance = await Attendance.find({
      employee: req.user.employee
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      attendance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch your attendance.",
      error: error.message
    });
  }
};

// ==============================
// LEGACY EMPLOYEE CHECK-IN
// DISABLED: WINDOWS HELLO REQUIRED
// ==============================

exports.checkIn = async (req, res) => {
  return res.status(403).json({
    success: false,
    message:
      "Direct check-in is disabled. Complete Windows Hello verification."
  });
};

// ==============================
// LEGACY EMPLOYEE CHECK-OUT
// DISABLED: WINDOWS HELLO REQUIRED
// ==============================

exports.checkOut = async (req, res) => {
  return res.status(403).json({
    success: false,
    message:
      "Direct check-out is disabled. Complete Windows Hello verification."
  });
};

// ==============================
// ADMIN: GET EMPLOYEE ATTENDANCE
// ==============================

exports.getEmployeeAttendance = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID."
      });
    }

    const attendance = await Attendance.find({
      employee: employeeId
    })
      .populate(
        "employee",
        "employeeId name email department"
      )
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      attendance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch employee attendance.",
      error: error.message
    });
  }
};

// ==============================
// ADMIN: MANUAL ATTENDANCE
// CREATE OR CORRECT RECORD
// ==============================

exports.adminManualAttendance = async (req, res) => {
  try {
    const {
      employeeId,
      date,
      checkIn,
      checkOut,
      status,
      remarks
    } = req.body;

    // Validate employee ID
    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid employee."
      });
    }

    // Validate date
    const attendanceDate = getManualDate(date);

    if (!attendanceDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid attendance date."
      });
    }

    // Validate times
    if (!checkIn && !checkOut) {
      return res.status(400).json({
        success: false,
        message: "Enter at least a Check In or Check Out time."
      });
    }

    const checkInDateTime = checkIn
      ? getManualDateTime(date, checkIn)
      : null;

    const checkOutDateTime = checkOut
      ? getManualDateTime(date, checkOut)
      : null;

    if (checkIn && !checkInDateTime) {
      return res.status(400).json({
        success: false,
        message: "Invalid Check In time."
      });
    }

    if (checkOut && !checkOutDateTime) {
      return res.status(400).json({
        success: false,
        message: "Invalid Check Out time."
      });
    }

    if (
      checkInDateTime &&
      checkOutDateTime &&
      checkOutDateTime <= checkInDateTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Check Out must be later than Check In."
      });
    }

    // Validate status
    const allowedStatuses = [
      "Present",
      "Absent",
      "Late",
      "Half Day",
      "On Leave"
    ];

    const finalStatus = status || "Present";

    if (!allowedStatuses.includes(finalStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status."
      });
    }

    // Validate remarks
    if (
      remarks !== undefined &&
      (typeof remarks !== "string" || remarks.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Remarks must be text with a maximum of 500 characters."
      });
    }

    // Find employee
    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    // Find existing record for the selected employee and date
    let attendance = await Attendance.findOne({
      employee: employeeId,
      date: attendanceDate
    });

    const isCorrection = Boolean(attendance);

    if (!attendance) {
      attendance = new Attendance({
        employee: employeeId,
        date: attendanceDate
      });
    }

    // Admin manually controls the supplied values.
    attendance.checkIn = checkInDateTime;
    attendance.checkOut = checkOutDateTime;
    attendance.checkInMethod = checkInDateTime
      ? "admin_manual"
      : null;
    attendance.checkOutMethod = checkOutDateTime
      ? "admin_manual"
      : null;

    attendance.verificationStatus = "manual";
    attendance.status = finalStatus;
    attendance.remarks = remarks?.trim() || "";

    await attendance.save();

    await attendance.populate(
      "employee",
      "employeeId name email department designation"
    );

    return res.status(isCorrection ? 200 : 201).json({
      success: true,
      message: isCorrection
        ? "Attendance record updated successfully."
        : "Manual attendance recorded successfully.",
      attendance
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "An attendance record already exists for this employee and date."
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to save manual attendance.",
      error: error.message
    });
  }
};
