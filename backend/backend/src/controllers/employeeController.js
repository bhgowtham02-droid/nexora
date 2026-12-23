
const bcrypt = require("bcryptjs");

const Employee = require("../models/Employee");
const User = require("../models/user");

// ADD EMPLOYEE AND CREATE LOGIN INVITATION
exports.createEmployee = async (req, res) => {
  let createdEmployee = null;

  try {
    const {
      employeeId,
      name,
      email,
      phone,
      department,
      designation,
      employmentType,
      joiningDate,
      salary,
      status,
      temporaryPassword
    } = req.body;

    if (
      !employeeId ||
      !name ||
      !email ||
      !phone ||
      !department ||
      !designation ||
      !joiningDate ||
      !temporaryPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required employee details and a temporary password."
      });
    }

    if (
      typeof temporaryPassword !== "string" ||
      temporaryPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Temporary password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A user account with this email already exists."
      });
    }

    const existingEmployee = await Employee.findOne({
      email: normalizedEmail
    });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: "An employee with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(
      temporaryPassword,
      12
    );

    // Create employee record
    createdEmployee = await Employee.create({
      employeeId,
      name,
      email: normalizedEmail,
      phone,
      department,
      designation,
      employmentType,
      joiningDate,
      salary,
      status
    });

    try {
      // Create employee login invitation
      await User.create({
        name: createdEmployee.name,
        email: normalizedEmail,
        password: hashedPassword,
        role: "employee",
        employee: createdEmployee._id,
        approvalStatus: "approved",
        registrationStatus: "invited",
        mustChangePassword: true,
        isActive: true
      });
    } catch (userError) {
      // Roll back employee if account creation fails
      await Employee.findByIdAndDelete(createdEmployee._id);
      createdEmployee = null;

      throw userError;
    }

    return res.status(201).json({
      success: true,
      message: "Employee created and login invitation generated successfully.",
      employee: createdEmployee
    });

  } catch (error) {
    console.error("Create employee error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Employee ID, email, or user account already exists."
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create employee."
    });
  }
};

// GET ALL EMPLOYEES
exports.getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: employees.length,
      employees
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET SINGLE EMPLOYEE
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    return res.status(200).json({
      success: true,
      employee
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid employee ID."
    });
  }
};

// UPDATE EMPLOYEE
exports.updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully.",
      employee
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Employee ID or email already exists."
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE EMPLOYEE
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(
      req.params.id
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully."
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid employee ID."
    });
  }
};
