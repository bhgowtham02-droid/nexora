
const mongoose = require("mongoose");

// Employee-specific settings
const employeeSettingsSchema = new mongoose.Schema(
  {
    preferences: {
      language: {
        type: String,
        enum: ["English", "Hindi", "Telugu"],
        default: "English"
      },
      timezone: {
        type: String,
        default: "Asia/Kolkata"
      }
    },

    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      attendance: {
        type: Boolean,
        default: true
      },
      leave: {
        type: Boolean,
        default: true
      },
      payroll: {
        type: Boolean,
        default: true
      },
      performance: {
        type: Boolean,
        default: true
      },
      announcements: {
        type: Boolean,
        default: false
      }
    }
  },
  {
    _id: false
  }
);

// Main User Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },

    role: {
      type: String,
      enum: ["admin", "employee"],
      default: "employee",
      required: true
    },

    // Admin approval status
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved"
    },

    // Employee registration status
    registrationStatus: {
      type: String,
      enum: ["invited", "pending", "registered"],
      default: "registered"
    },

    // Temporary password protection
    mustChangePassword: {
      type: Boolean,
      default: false
    },

    // Employee reference
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null
    },

    // Employee settings
    employeeSettings: {
      type: employeeSettingsSchema,
      default: () => ({})
    },

    // Account status
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate model registration
module.exports =
  mongoose.models.User ||
  mongoose.model("User", userSchema);
