
const User = require("../models/user");
const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");

// =====================================
// GET EMPLOYEE SETTINGS
// =====================================

exports.getEmployeeSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate({
        path: "employee",
        select: "employeeId name email phone department designation status"
      });

    if (!user || user.role !== "employee" || !user.employee) {
      return res.status(404).json({
        success: false,
        message: "Employee account or profile not found."
      });
    }

    res.status(200).json({
      success: true,
      profile: {
        userId: user._id,
        name: user.name,
        email: user.email,
        employeeId: user.employee.employeeId,
        phone: user.employee.phone || "",
        department: user.employee.department || "",
        designation: user.employee.designation || "",
        status: user.employee.status || "Active"
      },
      preferences: user.employeeSettings?.preferences || {
        language: "English",
        timezone: "Asia/Kolkata"
      },
      notifications: user.employeeSettings?.notifications || {
        email: true,
        attendance: true,
        leave: true,
        payroll: true,
        performance: true,
        announcements: false
      }
    });

  } catch (error) {
    console.error("Get employee settings error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to load employee settings."
    });
  }
};

// =====================================
// UPDATE EMPLOYEE PROFILE
// =====================================

exports.updateEmployeeProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user || user.role !== "employee" || !user.employee) {
      return res.status(404).json({
        success: false,
        message: "Employee account not found."
      });
    }

    const employee = await Employee.findById(user.employee);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee profile not found."
      });
    }

    const employeeEmailOwner = await Employee.findOne({
      email: normalizedEmail,
      _id: { $ne: employee._id }
    });

    if (employeeEmailOwner) {
      return res.status(409).json({
        success: false,
        message: "This email address belongs to another employee."
      });
    }

    user.name = name.trim();
    user.email = normalizedEmail;

    employee.name = name.trim();
    employee.email = normalizedEmail;

    if (phone !== undefined) {
      employee.phone = String(phone).trim();
    }

    await Promise.all([
      user.save(),
      employee.save()
    ]);

    res.status(200).json({
      success: true,
      message: "Employee profile updated successfully.",
      profile: {
        userId: user._id,
        name: user.name,
        email: user.email,
        employeeId: employee.employeeId,
        phone: employee.phone || "",
        department: employee.department || "",
        designation: employee.designation || "",
        status: employee.status || "Active"
      }
    });

  } catch (error) {
    console.error("Update employee profile error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update employee profile."
    });
  }
};

// =====================================
// UPDATE EMPLOYEE PREFERENCES
// =====================================

exports.updateEmployeePreferences = async (req, res) => {
  try {
    const { language, timezone } = req.body;

    const allowedLanguages = ["English", "Hindi", "Telugu"];

    const allowedTimezones = [
      "Asia/Kolkata",
      "Europe/London",
      "America/New_York",
      "Asia/Dubai"
    ];

    const updateFields = {};

    if (language !== undefined) {
      if (!allowedLanguages.includes(language)) {
        return res.status(400).json({
          success: false,
          message: "Unsupported language."
        });
      }

      updateFields["employeeSettings.preferences.language"] = language;
    }

    if (timezone !== undefined) {
      if (!allowedTimezones.includes(timezone)) {
        return res.status(400).json({
          success: false,
          message: "Unsupported timezone."
        });
      }

      updateFields["employeeSettings.preferences.timezone"] = timezone;
    }

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid preference fields were provided."
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "employee"
      },
      {
        $set: updateFields
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Employee account not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Preferences updated successfully.",
      preferences: user.employeeSettings?.preferences
    });

  } catch (error) {
    console.error("Update employee preferences error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update preferences."
    });
  }
};

// =====================================
// UPDATE EMPLOYEE NOTIFICATIONS
// =====================================

exports.updateEmployeeNotifications = async (req, res) => {
  try {
    const allowedFields = [
      "email",
      "attendance",
      "leave",
      "payroll",
      "performance",
      "announcements"
    ];

    const updateFields = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "boolean") {
          return res.status(400).json({
            success: false,
            message: `${field} must be true or false.`
          });
        }

        updateFields[`employeeSettings.notifications.${field}`] =
          req.body[field];
      }
    }

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No notification settings were provided."
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "employee"
      },
      {
        $set: updateFields
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Employee account not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification preferences updated successfully.",
      notifications: user.employeeSettings?.notifications
    });

  } catch (error) {
    console.error("Update employee notifications error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update notification preferences."
    });
  }
};

// =====================================
// CHANGE EMPLOYEE PASSWORD
// =====================================

exports.changeEmployeePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required."
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters."
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match."
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password."
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user || user.role !== "employee") {
      return res.status(404).json({
        success: false,
        message: "Employee account not found."
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect."
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });

  } catch (error) {
    console.error("Change employee password error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to change password."
    });
  }
};
