
const Leave = require("../models/Leave");
const Employee = require("../models/Employee");

// Convert YYYY-MM-DD into a consistent UTC date
const parseDate = (value) => {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
};

// EMPLOYEE: Apply for leave
exports.applyLeave = async (req, res) => {
  try {
    if (!req.user.employee) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to an employee profile."
      });
    }

    const {
      leaveType,
      startDate,
      endDate,
      reason
    } = req.body;

    if (!leaveType || !startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "All leave application fields are required."
      });
    }

    const validTypes = [
      "Casual Leave",
      "Sick Leave",
      "Earned Leave",
      "Unpaid Leave"
    ];

    if (!validTypes.includes(leaveType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave type."
      });
    }

    const start = parseDate(startDate);
    const end = parseDate(endDate);

    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid leave dates."
      });
    }

    if (end < start) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date."
      });
    }

    if (reason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Reason cannot exceed 500 characters."
      });
    }

    const employee = await Employee.findById(req.user.employee);

    if (!employee || employee.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your employee account is inactive."
      });
    }

    // Prevent overlapping pending or approved leave applications
    const overlappingLeave = await Leave.findOne({
      employee: req.user.employee,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: end },
      endDate: { $gte: start }
    });

    if (overlappingLeave) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending or approved leave application for these dates."
      });
    }

    const leave = await Leave.create({
      employee: req.user.employee,
      leaveType,
      startDate: start,
      endDate: end,
      reason: reason.trim()
    });

    const populatedLeave = await Leave.findById(leave._id)
      .populate("employee", "employeeId name email department designation");

    return res.status(201).json({
      success: true,
      message: "Leave application submitted successfully.",
      leave: populatedLeave
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to submit leave application.",
      error: error.message
    });
  }
};

// ADMIN: Get all employee leave applications
exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate("employee", "employeeId name email department designation")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: leaves.length,
      leaves
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch leave applications.",
      error: error.message
    });
  }
};

// EMPLOYEE: Get own leave applications
exports.getMyLeaves = async (req, res) => {
  try {
    if (!req.user.employee) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to an employee profile."
      });
    }

    const leaves = await Leave.find({
      employee: req.user.employee
    })
      .populate("employee", "employeeId name department")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: leaves.length,
      leaves
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your leave applications.",
      error: error.message
    });
  }
};

// ADMIN: Approve or reject a leave application
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewComment = "" } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected."
      });
    }

    if (
      typeof reviewComment !== "string" ||
      reviewComment.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Review comment must be a string of up to 500 characters."
      });
    }

    const leave = await Leave.findById(id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found."
      });
    }

    if (leave.status !== "Pending") {
      return res.status(409).json({
        success: false,
        message: "This leave application has already been reviewed."
      });
    }

    // Recheck overlapping approved leave before approval
    if (status === "Approved") {
      const conflictingLeave = await Leave.findOne({
        _id: { $ne: leave._id },
        employee: leave.employee,
        status: "Approved",
        startDate: { $lte: leave.endDate },
        endDate: { $gte: leave.startDate }
      });

      if (conflictingLeave) {
        return res.status(409).json({
          success: false,
          message: "Another approved leave application overlaps these dates."
        });
      }
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    leave.reviewComment = reviewComment.trim();

    await leave.save();

    const updatedLeave = await Leave.findById(leave._id)
      .populate("employee", "employeeId name email department designation")
      .populate("reviewedBy", "name email");

    return res.status(200).json({
      success: true,
      message: `Leave application ${status.toLowerCase()} successfully.`,
      leave: updatedLeave
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update leave application.",
      error: error.message
    });
  }
};
