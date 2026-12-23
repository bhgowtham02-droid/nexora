
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const Employee = require("../models/Employee");

// ========================================
// FIRST-TIME EMPLOYEE ACCOUNT ACTIVATION
// ========================================

exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      temporaryPassword,
      password,
      confirmPassword
    } = req.body;

    if (!name || !email || !temporaryPassword || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, temporary password and new password are required."
      });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof temporaryPassword !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters."
      });
    }

    if (
      confirmPassword !== undefined &&
      confirmPassword !== password
    ) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();

    if (!normalizedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid name and email."
      });
    }

    // Find Admin-created invitation
    const user = await User.findOne({
      email: normalizedEmail,
      role: "employee"
    }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No invitation found for this email. Contact your administrator."
      });
    }

    // Only invited accounts can activate
    if (
      user.registrationStatus !== "invited" ||
      !user.mustChangePassword
    ) {
      return res.status(409).json({
        success: false,
        message: "This account has already been activated or cannot be registered."
      });
    }

    // Verify temporary password
    const temporaryPasswordMatch = await bcrypt.compare(
      temporaryPassword,
      user.password
    );

    if (!temporaryPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or temporary password."
      });
    }

    const employee = await Employee.findById(user.employee);

    if (!employee || employee.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Employee record is missing or inactive."
      });
    }

    if (employee.name.trim().toLowerCase() !== normalizedName.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "Name does not match the employee record."
      });
    }

    // Replace temporary password with permanent password
    user.password = await bcrypt.hash(password, 12);

    user.mustChangePassword = false;
    user.registrationStatus = "pending";
    user.approvalStatus = "pending";
    user.isActive = true;

    await user.save();

    return res.status(201).json({
      success: true,
      pendingApproval: true,
      message: "Account activated successfully. Wait for administrator approval.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        approvalStatus: user.approvalStatus,
        registrationStatus: user.registrationStatus
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to activate employee account."
    });
  }
};

// ========================================
// NORMAL EMAIL AND PASSWORD LOGIN
// ========================================

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Temporary passwords cannot be used for normal login
    if (user.mustChangePassword || user.registrationStatus === "invited") {
      return res.status(403).json({
        success: false,
        message: "Please activate your account using your temporary password first."
      });
    }

    // Approval verification
    if (user.approvalStatus === "pending") {
      return res.status(403).json({
        success: false,
        approvalStatus: "pending",
        message: "Your account is waiting for administrator approval."
      });
    }

    if (user.approvalStatus === "rejected") {
      return res.status(403).json({
        success: false,
        approvalStatus: "rejected",
        message: "Your registration was rejected. Contact administrator."
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact administrator."
      });
    }

    if (user.role === "employee") {
      const employee = await Employee.findById(user.employee);

      if (!employee || employee.status !== "Active") {
        return res.status(403).json({
          success: false,
          message: "Employee account is inactive."
        });
      }
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employee: user.employee,
        approvalStatus: user.approvalStatus
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login."
    });
  }
};
