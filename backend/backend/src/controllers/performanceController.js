
const mongoose = require("mongoose");
const Performance = require("../models/Performance");
const Employee = require("../models/Employee");

// ADMIN: Create employee performance review
exports.createPerformance = async (req, res) => {
  try {
    const {
      employeeId,
      reviewPeriod,
      reviewDate,
      rating,
      goals,
      achievements,
      strengths,
      improvements,
      comments,
      status
    } = req.body;

    if (
      !employeeId ||
      !reviewPeriod?.trim() ||
      !reviewDate ||
      rating === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Employee, review period, review date and rating are required."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID."
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    if (employee.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Cannot review an inactive employee."
      });
    }

    const parsedDate = new Date(reviewDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid review date."
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5."
      });
    }

    if (
      status !== undefined &&
      !["Draft", "Completed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid performance review status."
      });
    }

    const textFields = [
      goals,
      achievements,
      strengths,
      improvements,
      comments
    ];

    if (
      textFields.some(
        value => value !== undefined && typeof value !== "string"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Performance review text fields must contain text."
      });
    }

    if (typeof comments === "string" && comments.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comments cannot exceed 1000 characters."
      });
    }

    const performance = await Performance.create({
      employee: employee._id,
      reviewPeriod: reviewPeriod.trim(),
      reviewDate: parsedDate,
      reviewer: req.user._id,
      rating: numericRating,
      goals,
      achievements,
      strengths,
      improvements,
      comments,
      status: status || "Completed"
    });

    const result = await Performance.findById(performance._id)
      .populate("employee", "employeeId name email department designation")
      .populate("reviewer", "name email");

    return res.status(201).json({
      success: true,
      message: "Performance review created successfully.",
      performance: result
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create performance review.",
      error: error.message
    });
  }
};

// ADMIN: Get all performance reviews
exports.getAllPerformance = async (req, res) => {
  try {
    const performance = await Performance.find()
      .populate("employee", "employeeId name email department designation")
      .populate("reviewer", "name email")
      .sort({ reviewDate: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: performance.length,
      performance
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch performance reviews.",
      error: error.message
    });
  }
};

// EMPLOYEE: Get own performance reviews
exports.getMyPerformance = async (req, res) => {
  try {
    if (!req.user.employee) {
      return res.status(400).json({
        success: false,
        message: "Your account is not linked to an employee profile."
      });
    }

    const performance = await Performance.find({
      employee: req.user.employee
    })
      .populate("reviewer", "name")
      .sort({ reviewDate: -1 });

    return res.status(200).json({
      success: true,
      count: performance.length,
      performance
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your performance reviews.",
      error: error.message
    });
  }
};

// ADMIN: Get reviews for one employee
exports.getEmployeePerformance = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID."
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    const performance = await Performance.find({
      employee: employee._id
    })
      .populate("reviewer", "name email")
      .sort({ reviewDate: -1 });

    return res.status(200).json({
      success: true,
      count: performance.length,
      performance
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch employee performance reviews.",
      error: error.message
    });
  }
};

// ADMIN: Update performance review
exports.updatePerformance = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid performance review ID."
      });
    }

    const allowedFields = [
      "reviewPeriod",
      "reviewDate",
      "rating",
      "goals",
      "achievements",
      "strengths",
      "improvements",
      "comments",
      "status"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided."
      });
    }

    if (
      updates.reviewPeriod !== undefined &&
      (typeof updates.reviewPeriod !== "string" ||
        !updates.reviewPeriod.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Review period must be valid text."
      });
    }

    if (updates.reviewDate !== undefined) {
      const parsedDate = new Date(updates.reviewDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid review date."
        });
      }

      updates.reviewDate = parsedDate;
    }

    if (updates.rating !== undefined) {
      updates.rating = Number(updates.rating);

      if (
        !Number.isInteger(updates.rating) ||
        updates.rating < 1 ||
        updates.rating > 5
      ) {
        return res.status(400).json({
          success: false,
          message: "Rating must be a whole number between 1 and 5."
        });
      }
    }

    const textFields = [
      "goals",
      "achievements",
      "strengths",
      "improvements",
      "comments"
    ];

    for (const field of textFields) {
      if (
        updates[field] !== undefined &&
        typeof updates[field] !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must contain text.`
        });
      }
    }

    if (
      updates.comments !== undefined &&
      updates.comments.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Comments cannot exceed 1000 characters."
      });
    }

    if (
      updates.status !== undefined &&
      !["Draft", "Completed"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid performance review status."
      });
    }

    if (updates.reviewPeriod) {
      updates.reviewPeriod = updates.reviewPeriod.trim();
    }

    const performance = await Performance.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true
      }
    )
      .populate("employee", "employeeId name email department designation")
      .populate("reviewer", "name email");

    if (!performance) {
      return res.status(404).json({
        success: false,
        message: "Performance review not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Performance review updated successfully.",
      performance
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update performance review.",
      error: error.message
    });
  }
};

// ADMIN: Delete performance review
exports.deletePerformance = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid performance review ID."
      });
    }

    const performance = await Performance.findByIdAndDelete(id);

    if (!performance) {
      return res.status(404).json({
        success: false,
        message: "Performance review not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Performance review deleted successfully."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete performance review.",
      error: error.message
    });
  }
};
